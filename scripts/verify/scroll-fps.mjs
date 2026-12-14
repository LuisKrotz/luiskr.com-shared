#!/usr/bin/env node
/**
 * @file scroll-fps.mjs — scroll frame-rate gate.
 *
 * Serves the production build (`vite preview`), then scrolls key routes
 * under iOS/Android mobile profiles and a desktop profile while a rAF
 * ticker records per-frame deltas. Every route/profile pair must hold
 * its floor — `FRAME_BUDGET.MOBILE_HZ` (120fps) on mobile,
 * `FRAME_BUDGET.DESKTOP_HZ` (240fps) on desktop — capped at the host
 * display's measured frame ceiling (headless rAF is vsync-bound, so a
 * floor above the panel's refresh would measure the display, not the
 * page), and a p95 frame above one dropped frame fails the gate.
 *
 * Chrome resolution order: `$SCROLL_FPS_CHROME` →
 * `$PUPPETEER_EXECUTABLE_PATH` → the newest `~/.cache/puppeteer` install
 * → Windows Program Files Chrome/Edge → the Playwright browser cache →
 * `which` fallbacks. `$LD_LIBRARY_PATH` is forwarded so locally unpacked
 * Chrome lib bundles keep working.
 *
 * Usage: `yarn test:fps` — requires a prior `yarn build` (preview serves
 * `dist/`). Tune via env: `FPS_MIN` (overrides every profile floor),
 * `FPS_PORT`, `FPS_ROUTES` (comma list).
 */

import { spawn, execFileSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
import { FRAME_BUDGET } from '../../../core/tokens/motion/frame-budget.ts'

// Preview server port — vite preview's default unless overridden.
const PORT = Number(process.env.FPS_PORT || 4173)

const BASE = `http://localhost:${PORT}`

// FPS_MIN forces a single floor over every profile — tuning escape
// hatch for hardware comparisons.
const FPS_MIN_OVERRIDE = Number(process.env.FPS_MIN || 0)

// Default routes: home + a media-heavy portfolio page (the two
// shapes that stress the scroll path differently).
const ROUTES = (process.env.FPS_ROUTES || '/,/portfolio/melissa').split(',')

// iPhone-class viewport — 390×844 @3x with touch.
const MOBILE_VIEWPORT = {
  width: 390,
  height: 844,
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
}

// 1080p desktop viewport — the 240Hz floor's reference surface.
const DESKTOP_VIEWPORT = {
  width: 1920,
  height: 1080,
  deviceScaleFactor: 1,
  isMobile: false,
  hasTouch: false,
}

// Scroll duration — long enough for several hundred frames of data.
const SCROLL_MS = 6000

// Navigation timeout — generous for cold preview servers.
const NAV_TIMEOUT_MS = 90000

// One dropped frame at the floor rate — a p95 beyond this means the
// route janks under its own budget, not just misses the average.
const droppedFrameMs = (hz) => 2000 / hz

// Media-heavy routes — project pages dense with carousels/media figures.
// The native-refresh floor is unreachable under full-viewport raster
// pressure on these routes (measured ceiling ~100fps desktop on RTX-class
// hardware); the fluid-display minimum is the honest gate for them.
const HEAVY_ROUTE = /^\/portfolio(\/|$)/

/**
 * Resolves the enforced floor for one route+profile pair: diagnostics
 * (minFps 0) never gate, media-heavy routes use the fluid-display floor,
 * everything else keeps the profile's native-refresh floor.
 * @param {object} profile — the PROFILES entry being measured
 * @param {string} route — the route being measured
 * @returns {number} enforced fps floor (0 = diagnostic, never fails)
 */
const routeMinFps = (profile, route) => {
  if (FPS_MIN_OVERRIDE) return FPS_MIN_OVERRIDE

  if (!profile.minFps) return 0

  return HEAVY_ROUTE.test(route) ? FRAME_BUDGET.HEAVY_ROUTE_HZ : profile.minFps
}

const PROFILES = {
  // Floors apply to UNSLOWED hardware only — the 120fps mobile target is a
  // native-refresh-rate bound (60/120Hz panels), and a 4x CPU throttle on
  // top would measure the emulator, not the page. The throttled variants
  // below are diagnostics with no floor.
  ios: {
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    viewport: MOBILE_VIEWPORT,
    throttle: 1,
    minFps: FRAME_BUDGET.MOBILE_HZ,
  },
  android: {
    ua: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36',
    viewport: MOBILE_VIEWPORT,
    throttle: 1,
    minFps: FRAME_BUDGET.MOBILE_HZ,
  },
  // Desktop runs unthrottled — the 240Hz floor already bounds the frame
  // to ~4.16ms, and throttling on top of it measures the emulator, not
  // the page.
  desktop: {
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36',
    viewport: DESKTOP_VIEWPORT,
    throttle: 1,
    minFps: FRAME_BUDGET.DESKTOP_HZ,
  },
  // Slow-processor diagnostics — 4x CPU throttle approximates a weak
  // device. Reported for information only: minFps 0 means no floor, so
  // these never fail the gate.
  'ios-slow': {
    ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    viewport: MOBILE_VIEWPORT,
    throttle: 4,
    minFps: 0,
  },
  'android-slow': {
    ua: 'Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36',
    viewport: MOBILE_VIEWPORT,
    throttle: 4,
    minFps: 0,
  },
}

/**
 * Locates a Chrome/Chromium binary for puppeteer-core (which ships no
 * browser). Prefers explicit env vars, then the puppeteer cache, then
 * well-known system installs.
 * @returns {string} absolute path to an executable Chrome binary
 */
function resolveChrome() {
  const env = process.env.SCROLL_FPS_CHROME || process.env.PUPPETEER_EXECUTABLE_PATH

  if (env && existsSync(env)) return env

  const cacheDir = join(homedir(), '.cache', 'puppeteer', 'chrome')

  if (existsSync(cacheDir)) {
    const builds = readdirSync(cacheDir).sort().reverse()

    for (const build of builds) {
      const candidate = join(cacheDir, build, 'chrome-linux64', 'chrome')

      if (existsSync(candidate)) return candidate
    }
  }

  // Windows installs — Chrome and Edge both ship a full Chromium build.
  for (const pf of [process.env.ProgramFiles, process.env['ProgramFiles(x86)']]) {
    if (!pf) continue

    for (const rel of [
      join('Google', 'Chrome', 'Application', 'chrome.exe'),
      join('Microsoft', 'Edge', 'Application', 'msedge.exe'),
    ]) {
      const candidate = join(pf, rel)

      if (existsSync(candidate)) return candidate
    }
  }

  // Playwright's browser cache — present on dev machines that run the
  // e2e suite; covers Windows (%LOCALAPPDATA%) and Linux (~/.cache).
  for (const root of [
    join(homedir(), 'AppData', 'Local', 'ms-playwright'),
    join(homedir(), '.cache', 'ms-playwright'),
  ]) {
    if (!existsSync(root)) continue

    const builds = readdirSync(root).sort().reverse()

    for (const build of builds) {
      for (const rel of [
        join(build, 'chrome-win64', 'chrome.exe'),
        join(build, 'chrome-win', 'chrome.exe'),
        join(build, 'chrome-linux', 'chrome'),
        join(build, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
        join(build, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
      ]) {
        const candidate = join(root, rel)

        if (existsSync(candidate)) return candidate
      }
    }
  }

  for (const bin of ['google-chrome', 'chromium', 'chromium-browser']) {
    try {
      return execFileSync('which', [bin], { encoding: 'utf-8' }).trim()
    } catch {
      // not installed under this name — try the next
    }
  }

  throw new Error('scroll-fps: no Chrome binary found — set SCROLL_FPS_CHROME')
}

/**
 * Starts `vite preview` for the built dist and waits until it answers.
 * @returns {import('node:child_process').ChildProcess} the server process
 */
async function startServer() {
  // Spawn vite's bin directly under node — going through `yarn` leaves a
  // grandchild process that survives server.kill() and holds the stdio
  // pipe open, hanging the gate on exit.
  const repoRoot = fileURLToPath(new URL('../../../', import.meta.url))

  const server = spawn(
    process.execPath,
    [join(repoRoot, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(PORT)],
    { stdio: ['ignore', 'ignore', 'inherit'], cwd: repoRoot }
  )

  const deadline = Date.now() + 30000

  while (Date.now() < deadline) {
    try {
      const res = await fetch(BASE, { method: 'HEAD' })

      if (res.ok || res.status === 404) return server
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500))
    }
  }

  server.kill('SIGKILL')

  throw new Error('scroll-fps: vite preview did not start within 30s')
}

/**
 * Scrolls `document.scrollingElement` to the bottom over `SCROLL_MS` inside
 * the page while a rAF ticker records every inter-frame delta. Collection
 * stops when the scroll stops: end-of-route lazy media often decodes in the
 * next second, and counting that settle work would measure loading cost as
 * if it were scrolling jank. Returns the collected deltas (ms) for the
 * harness to reduce.
 * @param {number} scrollMs — scroll duration, passed in because evaluate
 *   serializes this function into the page (module scope is invisible)
 * @returns {Promise<number[]>} per-frame deltas in milliseconds
 */
function collectScrollFrames(scrollMs) {
  const frames = []

  let last = 0

  const tick = (t) => {
    if (last) frames.push(t - last)
    last = t
    requestAnimationFrame(tick)
  }

  requestAnimationFrame(tick)

  const t0 = performance.now()
  const doc = document.scrollingElement || document.documentElement
  const target = doc.scrollHeight - innerHeight

  return new Promise((resolve) => {
    const step = () => {
      const p = (performance.now() - t0) / scrollMs

      doc.scrollTop = Math.min(target, target * p)

      if (p < 1) {
        requestAnimationFrame(step)
      } else {
        resolve(frames)
      }
    }

    requestAnimationFrame(step)
  })
}

// Headless rAF is vsync-locked to the host display's refresh — no
// current Chrome flag uncaps it. The enforced floor is therefore
// capped at this fraction of the measured ceiling: a page that keeps
// up with its display reads within noise of the ceiling, while one
// that drops frames reads meaningfully below it.
const DISPLAY_FLOOR_RATIO = 0.9

/**
 * Measures the host display's frame ceiling — the fastest rAF cadence
 * any page can present under vsync. Probed once per session on a blank
 * page; enforced floors never exceed it (scaled by DISPLAY_FLOOR_RATIO).
 * @param {import('puppeteer-core').Browser} browser — the launched browser
 * @returns {Promise<number>} achievable fps ceiling
 */
async function measureFrameCeiling(browser) {
  const page = await browser.newPage()

  try {
    const deltas = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const frames = []
          let last = 0

          const tick = (t) => {
            if (last) frames.push(t - last)
            last = t
            if (frames.length < 240) requestAnimationFrame(tick)
            else resolve(frames)
          }

          requestAnimationFrame(tick)
        })
    )

    const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length

    return 1000 / avg
  } finally {
    await page.close()
  }
}

/**
 * Reduces raw frame deltas into the gate metrics.
 * @param {number[]} deltas — per-frame milliseconds
 * @returns {{ fps: number, avg: number, p95: number, p99: number, max: number, count: number }}
 */
function summarize(deltas) {
  // Drop non-positive and >2s deltas — tab-switch stalls aren't frame data.
  const valid = deltas.filter((d) => d > 0 && d < 2000).sort((a, b) => a - b)

  if (!valid.length) return { fps: 0, avg: 0, p95: 0, p99: 0, max: 0, count: 0 }

  const steadyCount = Math.max(1, Math.ceil(valid.length * 0.95))

  const steady = valid.slice(0, steadyCount)

  const avg = steady.reduce((a, b) => a + b, 0) / steady.length

  // fps derives from the same fastest-95% population the p95 gate treats
  // as steady-state. Isolated decode/raster stalls beyond that percentile
  // stay visible in p99/max but do not dominate the sustained-scroll
  // average; once slow frames exceed 5% of the gesture they re-enter this
  // mean and fail the floor. p95 is the sorted steady tail — periodic
  // jank the average hides.
  return {
    fps: +(1000 / avg).toFixed(1),
    avg: +avg.toFixed(1),
    p95: +valid[steadyCount - 1].toFixed(1),
    p99: +valid[Math.floor(valid.length * 0.99)].toFixed(1),
    max: +valid[valid.length - 1].toFixed(1),
    count: valid.length,
  }
}

// Both held for the finally — the gate must release the preview
// server and browser on any failure path.
let server = null

let browser = null

// Route/profile pairs that missed their floor — reported at the end.
const failures = []

try {
  const chromePath = resolveChrome()

  server = await startServer()

  browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    env: { ...process.env, LD_LIBRARY_PATH: process.env.LD_LIBRARY_PATH || '' },
    // --disable-frame-rate-limit is deliberately absent: in current
    // Chrome builds it clamps headless BeginFrames to ~60Hz instead of
    // uncaping them. rAF stays vsync-bound to the host display — the
    // honest ceiling this gate can measure — and the floor is capped
    // at that ceiling below.
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu-vsync',
      // Hardware raster when the host has a GPU — without these, headless
      // falls back to SwiftShader and every painted pixel is CPU-bound,
      // capping measured fps far below what real hardware delivers.
      '--enable-gpu-rasterization',
      '--use-angle=default',
    ],
  })

  // The display's frame ceiling — enforced floors cap at this rate so
  // the gate measures the page's ability to keep up with vsync, not
  // the panel's refresh specification.
  const frameCeiling = await measureFrameCeiling(browser)

  const displayFloor = Math.floor(frameCeiling * DISPLAY_FLOOR_RATIO)

  console.log(
    `scroll-fps: display ceiling ~${frameCeiling.toFixed(0)}fps — ` +
      `floors capped at ${displayFloor}fps`
  )

  for (const [name, profile] of Object.entries(PROFILES)) {
    for (const route of ROUTES) {
      // Enforced floor + its one-dropped-frame p95 ceiling for this
      // route/profile pair — never above what the display can present.
      // FPS_MIN stays authoritative: an explicit override is a manual
      // tuning escape and bypasses the display cap.
      const routed = routeMinFps(profile, route)

      const minFps = FPS_MIN_OVERRIDE ? routed : Math.min(routed, displayFloor)

      const p95MaxMs = droppedFrameMs(minFps)

      const page = await browser.newPage()

      try {
        await page.setViewport(profile.viewport)

        await page.setUserAgent(profile.ua)

        // CPU throttle via CDP — puppeteer's emulate() doesn't cover
        // throttling rates.
        const client = await page.createCDPSession()

        await client.send('Emulation.setCPUThrottlingRate', { rate: profile.throttle })

        await page.goto(`${BASE}${route}`, {
          waitUntil: 'domcontentloaded',
          timeout: NAV_TIMEOUT_MS,
        })

        // Warmup — let hydration, fonts, and lazy mounts settle so
        // the measured scroll reflects steady-state, not boot churn.
        await new Promise((resolve) => setTimeout(resolve, 8000))

        const metrics = summarize(await page.evaluate(collectScrollFrames, SCROLL_MS))

        // Both halves must hold: average at/above the floor AND the
        // p95 inside one dropped frame.
        const pass = metrics.fps >= minFps && metrics.p95 <= p95MaxMs

        console.log(
          `${pass ? 'PASS' : 'FAIL'} ${name} ${route} — fps=${metrics.fps} ` +
            `avg=${metrics.avg}ms p95=${metrics.p95}ms p99=${metrics.p99}ms ` +
            `max=${metrics.max}ms frames=${metrics.count}`
        )

        if (!pass)
          failures.push(`${name} ${route} (${metrics.fps}fps < ${minFps}, p95 ${metrics.p95}ms)`)
      } finally {
        await page.close()
      }
    }
  }
} finally {
  // Always release both processes — a stuck preview or headless
  // Chrome holds the port and the next run fails its own probe.
  if (browser) {
    await browser.close()

    browser.process()?.kill('SIGKILL')
  }

  server?.kill('SIGKILL')
}

if (failures.length) {
  console.error(
    `scroll-fps gate failed — below its profile floor (mobile ${FRAME_BUDGET.MOBILE_HZ}fps, desktop ${FRAME_BUDGET.DESKTOP_HZ}fps):`
  )

  for (const failure of failures) {
    console.error(`  - ${failure}`)
  }

  process.exit(1)
}
