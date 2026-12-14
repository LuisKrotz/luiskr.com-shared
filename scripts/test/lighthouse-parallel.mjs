#!/usr/bin/env node
/**
 * @file lighthouse-parallel.mjs
 * @description Parallel replacement for `lhci autorun`'s collect phase.
 *
 * The configured matrix (lighthouserc.cjs collect.url × numberOfRuns) is
 * flattened into independent Lighthouse jobs and drained by a worker pool
 * instead of running serially — the 15-route × 3-run gate wall-times like
 * ~1/8 of the sequential run on a wide machine.
 *
 * Worker count is RAM/CPU-derived rather than "all cores": every job owns a
 * full Chrome instance (~0.5–1.5 GB) and shares the host's CPU, so uncapped
 * parallelism both OOMs the box AND inflates the observed main-thread times
 * Lantern simulates from. The default pool stays at two workers because wider
 * parallel Chrome launches intermittently lose the navstart trace even when
 * the host has spare RAM; LK_LH_WORKERS overrides for hosts that tolerate it.
 *
 * Each job writes the same plain `lhr-<ts>-<idx>.json` shape `lhci collect`
 * emits; `lhci assert` (invoked right after by build.mjs) reads them
 * unchanged — assertions stay declared only in lighthouserc.cjs.
 */

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import puppeteer from 'puppeteer'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

// Windows development hosts do not register a system Chrome that
// chrome-launcher can discover; Puppeteer's browser is already the
// repository's headless-Chrome dependency, so expose it through
// chrome-launcher's standard CHROME_PATH override when that managed browser
// is actually installed. CI is deliberately excluded: the runner image
// provides a system Chrome whose sandbox helper is provisioned by its
// package, while Puppeteer's zip-extracted browser can fail sandbox setup on
// restricted Ubuntu hosts.
if (!process.env.CHROME_PATH && !process.env.CI) {
  const executablePath = await puppeteer.executablePath()

  if (fs.existsSync(executablePath)) process.env.CHROME_PATH = executablePath
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const OUT_DIR = path.join(ROOT, '.lighthouseci')
const LH_BIN = path.join(ROOT, 'node_modules', 'lighthouse', 'cli', 'index.js')

const config = require(path.join(ROOT, 'lighthouserc.cjs'))
const collect = config.ci?.collect ?? {}

/** URL list + run count straight from lighthouserc.cjs — single source of truth. */
const urls = collect.url ?? []
const runsPerUrl = collect.numberOfRuns ?? 1

/** Chrome flags the preview cert needs, plus the flags collect itself declares. */
const chromeFlags = ['--headless', collect.settings?.chromeFlags].filter(Boolean).join(' ')

/**
 * Preview-server lifecycle: reuse a server already on :4173 (a dev session
 * may own it), otherwise spawn startServerCommand and wait for readiness.
 * @returns {Promise<{child: import('node:child_process').ChildProcess|null}>}
 */
const ensureServer = async () => {
  const previewUrl = new URL(urls[0])

  // Readiness only means the preview listener accepts TCP connections; the
  // self-signed TLS handshake is intentionally left to Chrome, which already
  // receives the narrowly scoped ignore-certificate-errors flag.
  const probe = () =>
    new Promise((resolve) => {
      const socket = net.connect({
        host: previewUrl.hostname,
        port: Number(previewUrl.port) || 443,
        timeout: 2000,
      })

      socket.once('connect', () => {
        socket.destroy()
        resolve(true)
      })
      socket.once('timeout', () => {
        socket.destroy()
        resolve(false)
      })
      socket.once('error', () => {
        socket.destroy()
        resolve(false)
      })
    })

  if (await probe()) return { child: null }

  const [cmd, ...args] = (collect.startServerCommand ?? '').split(' ')

  if (!cmd) throw new Error('lighthouserc collect.startServerCommand missing')

  const child = spawn(cmd, args, { cwd: ROOT, stdio: 'ignore', shell: false })

  const deadline = Date.now() + 30_000

  while (Date.now() < deadline) {
    if (await probe()) return { child }

    await new Promise((r) => setTimeout(r, 250))
  }

  child.kill()

  throw new Error('preview server failed to become ready')
}

/**
 * One Lighthouse run as a subprocess — isolated Chrome per job, JSON
 * report straight into .lighthouseci/ in lhci's lhr-* naming.
 * @param {string} url route to measure
 * @param {string} outPath report destination
 * @returns {Promise<void>} resolves on exit 0
 */
const runJob = (url, outPath) =>
  new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [
        LH_BIN,
        url,
        '--quiet',
        '--output=json',
        `--output-path=${outPath}`,
        `--chrome-flags=${chromeFlags}`,
      ],
      { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], shell: false }
    )

    let stdout = ''
    let stderr = ''

    const capture = (current, chunk) => `${current}${chunk}`.slice(-4096)

    child.stdout.on('data', (chunk) => {
      stdout = capture(stdout, chunk)
    })
    child.stderr.on('data', (chunk) => {
      stderr = capture(stderr, chunk)
    })

    child.on('error', reject)
    child.on('close', (code) => {
      if (code === 0) {
        resolve()

        return
      }

      const detail = (stderr || stdout).trim().split('\n').slice(-12).join('\n')

      reject(new Error(`lighthouse ${url} exited ${code}${detail ? `\n${detail}` : ''}`))
    })
  })

/** Lighthouse explanation emitted only when the robots resource cannot be fetched. */
const ROBOTS_FETCH_EXPLANATION = 'Lighthouse was unable to download a robots.txt file'

/** Base delay before a retry; multiplied by the attempt number. */
const RETRY_BASE_DELAY_MS = 800

/** Random retry spread so simultaneous worker failures do not relaunch in lockstep. */
const RETRY_JITTER_MS = 700

/**
 * Detects a robots.txt probe failure in a completed Lighthouse report. The
 * probe uses Chrome's `Network.loadNetworkResource` with a two-second cap;
 * during the first cold parallel runs the preview can be compressing large
 * sibling-less JSON payloads, so this is a retryable local-infrastructure
 * flake rather than a page defect. A genuinely invalid robots file is not
 * retried here: it reaches the configured assertion matrix unchanged.
 * @param {string} outPath report destination
 * @returns {boolean} true when the robots audit could not fetch the file
 */
const robotsFetchFailed = (outPath) => {
  try {
    const report = JSON.parse(fs.readFileSync(outPath, 'utf8'))
    const audit = report.audits?.['robots-txt']

    return audit?.score === 0 && audit?.explanation === ROBOTS_FETCH_EXPLANATION
  } catch {
    return false
  }
}

/**
 * Parallel Chrome launches flake intermittently (NO_NAVSTART trace
 * failures, renderer OOM) — retry a couple times before surfacing so one
 * flake can't drop a URL's median sample.
 * @param {string} url route to measure
 * @param {string} outPath report destination
 * @param {number} attempts total attempts allowed
 * @returns {Promise<void>} resolves on the first successful attempt
 */
const runJobWithRetry = async (url, outPath, attempts = 4) => {
  for (let i = 1; i <= attempts; i++) {
    try {
      await runJob(url, outPath)

      if (robotsFetchFailed(outPath)) {
        throw new Error(`lighthouse ${url} could not fetch robots.txt`)
      }

      return
    } catch (err) {
      if (i === attempts) throw err

      // Immediate relaunches reproduce the same cold-start contention that
      // caused NO_NAVSTART/renderer flakes. Back off per attempt and jitter
      // the workers so retries do not stampede the preview/CPU together.
      const delay = RETRY_BASE_DELAY_MS * i + Math.floor(Math.random() * RETRY_JITTER_MS)

      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
}

const { child: server } = await ensureServer()

try {
  fs.mkdirSync(OUT_DIR, { recursive: true })

  // Stale LHRs from previous runs would skew lhci's median math — clear
  // the report directory the same way `lhci collect` resets it.
  for (const f of fs.readdirSync(OUT_DIR))
    if (f.startsWith('lhr-')) fs.rmSync(path.join(OUT_DIR, f))

  const tasks = []

  for (const url of urls) for (let i = 0; i < runsPerUrl; i++) tasks.push(url)

  const workers = Math.max(
    2,
    Math.min(
      tasks.length,
      Math.floor(os.cpus().length / 2),
      Math.floor(os.freemem() / (2 * 1024 ** 3)),
      Number.parseInt(process.env.LK_LH_WORKERS ?? '', 10) || 2
    )
  )

  console.log(`lighthouse-parallel: ${tasks.length} runs over ${workers} workers`)

  let cursor = 0
  let stamp = Date.now()

  const t0 = Date.now()

  await Promise.all(
    Array.from({ length: workers }, async () => {
      while (cursor < tasks.length) {
        const url = tasks[cursor]

        cursor++

        const done = cursor
        const outPath = path.join(OUT_DIR, `lhr-${stamp++}.json`)

        await runJobWithRetry(url, outPath)
        console.log(`  ${done}/${tasks.length} ${url}`)
      }
    })
  )

  console.log(
    `lighthouse-parallel: ${tasks.length} runs in ${((Date.now() - t0) / 1000).toFixed(0)}s`
  )
} finally {
  server?.kill()
}
