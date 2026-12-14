/**
 * @file shared/scripts/serve/security-headers.mjs
 * @description Cross-origin isolation headers shared by every site-facing
 * server (vite dev/preview, the a11y checker's dist server, and — mirrored
 * in firebase.json + desktop/main.mjs — production and the packaged app).
 *
 * `COOP: same-origin` + `COEP: credentialless` qualify the page for
 * `crossOriginIsolated`, which unlocks SharedArrayBuffer → ORT's threaded
 * WASM build (the multi-core inference path). `credentialless` lets the
 * no-cors CDN media (GCS, gravatar, flagcdn) keep loading without CORP
 * headers; `same-origin-allow-popups` does NOT qualify for isolation, so
 * the site uses strict `same-origin` (the site never window.open()s).
 *
 * The CMS is deliberately excluded: its Google-auth popup keeps
 * `same-origin-allow-opener` semantics via `allow-popups` and its
 * third-party auth iframes cannot declare COEP, so /cms keeps the
 * default `unsafe-none` context — behavior identical to before.
 *
 * The module also carries the dist-file allowlist used by loopback
 * verification servers. Keeping path containment lookup-based — rather
 * than concatenating request paths into filesystem paths — prevents path
 * traversal by construction instead of relying on fragile prefix checks.
 */

import fs from 'node:fs'
import path from 'node:path'

export const COOP = 'Cross-Origin-Opener-Policy'

/** Header name for the embedder policy — mirrors COOP above. */
export const COEP = 'Cross-Origin-Embedder-Policy'

/** COOP for all site routes — isolates the browsing context group. */
export const SITE_COOP_VALUE = 'same-origin'

/** COEP for site routes — enables crossOriginIsolated (SAB/threaded WASM). */
export const SITE_COEP_VALUE = 'credentialless'

/** COOP for /cms — allow-popups keeps the Firebase auth popup flow working. */
export const CMS_COOP_VALUE = 'same-origin-allow-popups'

/** COEP for /cms — CMS iframes third-party auth UIs it cannot declare. */
export const CMS_COEP_VALUE = 'unsafe-none'

/** Routes that must stay non-isolated (CMS auth iframes + popups). */
export const CMS_PATH_RE = /^\/cms(?:\/|$)/

/** Security headers applied to site routes — the isolation pair. */
export const SITE_SECURITY_HEADERS = {
  [COOP]: SITE_COOP_VALUE,
  [COEP]: SITE_COEP_VALUE,
}

/** Headers applied to CMS routes — keeps popup auth + iframes working. */
export const CMS_SECURITY_HEADERS = {
  [COOP]: CMS_COOP_VALUE,
  [COEP]: CMS_COEP_VALUE,
}

/**
 * Connect-style middleware: stamps the isolation pair on site routes and
 * the popup-preserving opt-out pair on /cms so the two contexts never
 * share a policy.
 * @param req — the incoming request (url is inspected for the /cms prefix)
 * @param res — the outgoing response (headers are set before body write)
 * @param next — calls the next middleware in the stack
 */
export const siteSecurityHeadersMiddleware = (req, res, next) => {
  const pathname = (req.url || '/').split('?')[0]

  const headers = CMS_PATH_RE.test(pathname) ? CMS_SECURITY_HEADERS : SITE_SECURITY_HEADERS

  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)

  next()
}

/**
 * Builds an exact URL-path → artifact-path allowlist for a generated dist
 * tree. Verification servers use the map instead of resolving request input
 * into a filesystem path, so traversal sequences have no route to a file:
 * a request can only select a path the build already emitted.
 *
 * The traversal is recursive because dist is itself a nested directory tree;
 * depth is bounded by the static route/layout hierarchy. Symlinks are not
 * followed — verification serves the emitted artifact files themselves.
 * @param {string} distDir absolute generated-artifact root
 * @returns {Map<string, string>} leading-slash URL path to absolute file path
 */
export const indexDistFiles = (distDir) => {
  const root = path.resolve(distDir)
  const files = new Map()

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)

      if (entry.isDirectory()) {
        walk(full)
      } else if (entry.isFile()) {
        const urlPath = `/${path.relative(root, full).split(path.sep).join('/')}`

        files.set(urlPath, full)
      }
    }
  }

  walk(root)

  return files
}

/**
 * Looks up one decoded URL pathname in the dist allowlist. Exact asset paths
 * win, then directory indexes, then the build's extensionless-page fallback.
 * No user-controlled segment is concatenated into a filesystem path here —
 * the input only chooses among keys already present in the allowlist.
 * @param {Map<string, string>} files map returned by indexDistFiles
 * @param {string} pathname decoded request pathname beginning with `/`
 * @returns {string | null} allowlisted absolute artifact path, if present
 */
export const lookupDistFile = (files, pathname) => {
  const direct = files.get(pathname)

  if (direct) return direct

  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const directoryPrefix = trimmed === '/' ? '' : trimmed
  const directoryIndex = files.get(`${directoryPrefix}/index.html`)

  if (directoryIndex) return directoryIndex

  if (trimmed === '/') return null

  return files.get(`${trimmed}.html`) || null
}
