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
 */
import { readFileSync } from 'node:fs'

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

/**
 * Reads the production edge header set out of firebase.json's `**` block so
 * the dev/preview servers mirror the deployed policy exactly — one source
 * of truth, no drift when the edge headers change. Only header keys the
 * edge stamps on every route are mirrored; path-scoped blocks (/cms,
 * /docs-content) stay firebase-only because the dev servers don't serve
 * those surfaces with distinct policies.
 * @returns Record of header name → value from the hosting catch-all block.
 */
const edgeHeaders = () => {
  const firebaseJson = JSON.parse(
    readFileSync(new URL('../../../firebase.json', import.meta.url), 'utf8')
  )

  const catchAll = (firebaseJson.hosting?.headers || []).find((block) => block.source === '**')

  const headers = Object.fromEntries((catchAll?.headers || []).map((h) => [h.key, h.value]))

  // Vite's HMR socket is a ws://localhost-connecting client — the edge CSP's
  // connect-src has no websocket sources because production never opens one.
  // Appending loopback ws entries mirrors dev reality without weakening the
  // deployed policy (this object never leaves the dev/preview servers).
  if (headers['Content-Security-Policy']) {
    headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace(
      /connect-src/,
      'connect-src ws://localhost:* ws://127.0.0.1:*'
    )
  }

  return headers
}

/**
 * Security headers applied to site routes — the full production edge set
 * (CSP, HSTS, frame/transport/policy headers) with the isolation pair.
 * HSTS is inert here: browsers only honor it over HTTPS, and the dev/preview
 * servers are plain HTTP.
 */
export const SITE_SECURITY_HEADERS = {
  ...edgeHeaders(),
  [COOP]: SITE_COOP_VALUE,
  [COEP]: SITE_COEP_VALUE,
}

/** Headers applied to CMS routes — keeps popup auth + iframes working. */
export const CMS_SECURITY_HEADERS = {
  ...edgeHeaders(),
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
