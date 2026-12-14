/**
 * @file shared/scripts/serve/preview-h2.mjs
 * @description HTTP/2 + brotli static preview for the production build —
 * the serving contract `vite preview` cannot express.
 *
 * Why this exists: `vite preview` is HTTP/1.1-only and always writes raw
 * bytes. Firebase Hosting — the real target — negotiates h2/h3 and serves
 * the build-emitted `.br`/`.gz` siblings directly. Under Lighthouse's
 * Lantern model the difference is not cosmetic: h1 requests serialize over
 * a 6-connection origin pool (each wave pays a full slow-4G RTT) while h2
 * streams multiplex on one connection, so the local gate measured a wire
 * profile no production visitor ever sees. This server mirrors the
 * hosting contract — h2, precompressed siblings, clean-URL 301s, and the
 * shared security headers — so `yarn lhci autorun` audits the same
 * delivery shape Firebase produces.
 *
 * TLS uses the self-signed localhost pair the CMS-auth dev flow already
 * generates (cms/dev/https); Lighthouse runs pass
 * `--ignore-certificate-errors` via lighthouserc settings.chromeFlags.
 *
 * After listen the server probes `localhost` and exits non-zero when the
 * socket that answers is not this process — see selfCheckLocalhost.
 */

import { createSecureServer } from 'node:http2'
import { get as httpsGet } from 'node:https'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { brotliCompress, gzip } from 'node:zlib'
import { promisify } from 'node:util'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CMS_PATH_RE, CMS_SECURITY_HEADERS, SITE_SECURITY_HEADERS } from './security-headers.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = fileURLToPath(new URL('../../../dist', import.meta.url))
const DIST_ROOT = path.resolve(DIST_DIR)
const CERT_DIR = fileURLToPath(new URL('../../../cms/dev/https', import.meta.url))
const KEY_FILE = path.join(CERT_DIR, 'localhost-key.pem')
const CERT_FILE = path.join(CERT_DIR, 'localhost.pem')

const PORT = Number(process.env.PORT || process.argv.find((a) => /^\d{4,5}$/.test(a)) || 4173)

/**
 * Marker response header used by the post-listen localhost probe to prove
 * the socket that answered belongs to this process — see
 * selfCheckLocalhost for why that proof is needed.
 */
const PROBE_HEADER = 'x-preview-instance'

/** Threadpool-bound compressors keep large dynamic encodes off the h2 event loop. */
const brotliCompressAsync = promisify(brotliCompress)

/** Threadpool-bound gzip compressor used when br is not accepted. */
const gzipAsync = promisify(gzip)

/** Per-process marker value; the probe compares it against PROBE_HEADER. */
const INSTANCE_TOKEN = String(process.pid)

/**
 * Builds the clean-URL redirect table from the emitted dist tree itself.
 * Keys are extensionless directory paths (`/portfolio/melissa`), values
 * the canonical trailing-slash forms. Keeping the values server-generated
 * — never string-manipulated request input — both constrains redirects to
 * real prerendered routes and prevents a request path from becoming a
 * Location header value.
 * @param {string} root Absolute dist root.
 * @returns {Map<string, string>} Slashless path → trailing-slash path.
 */
const scanCleanUrlRedirects = (root) => {
  const redirects = new Map()

  if (!existsSync(root)) return redirects

  const walk = (dir, urlPath) => {
    if (urlPath && existsSync(path.join(dir, 'index.html'))) {
      redirects.set(urlPath, `${urlPath}/`)
    }

    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue

      walk(path.join(dir, entry.name), `${urlPath}/${entry.name}`)
    }
  }

  walk(root, '')

  return redirects
}

/** Server-generated redirect table; request input selects a key only. */
const CLEAN_URL_REDIRECTS = scanCleanUrlRedirects(DIST_ROOT)

/**
 * Content-Types for every artifact class under dist/. Kept local to this
 * script (the same map lives in vite.config.js for the h1 preview plugin);
 * a shared table would couple a server script to the bundler config.
 */
const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.webm': 'video/webm',
  '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
}

/** Generate the self-signed localhost pair on first use (same recipe vite.config uses). */
const ensureCert = () => {
  if (existsSync(CERT_FILE)) return

  mkdirSync(CERT_DIR, { recursive: true })

  execSync(
    'openssl req -x509 -newkey rsa:2048 -nodes ' +
      `-keyout "${KEY_FILE}" -out "${CERT_FILE}" -days 3650 ` +
      '-subj /CN=localhost -addext subjectAltName=DNS:localhost,IP:127.0.0.1',
    { stdio: 'ignore' }
  )
}

/**
 * Normalizes an origin-form URL path before it is allowed near the
 * filesystem. Backslashes are rejected because Windows treats them as
 * separators even though they are ordinary URL characters elsewhere.
 * @param {string} reqPath Decoded pathname.
 * @returns {string | null} Normalized absolute URL path, or null.
 */
const normalizeRequestPath = (reqPath) => {
  if (!reqPath.startsWith('/') || reqPath.includes('\\') || reqPath.includes('\0')) return null
  if (reqPath.split('/').includes('..')) return null

  const normalized = path.posix.normalize(reqPath)

  return /^\/[^/]/.test(normalized) || normalized === '/' ? normalized : null
}

/**
 * Resolves a request path to a dist file the way Firebase Hosting does:
 * `/dir/` → `/dir/index.html`. Returns null when nothing matches or the
 * normalized path escapes the dist root.
 * @param {string} reqPath Decoded pathname.
 * @returns {string | null} Absolute file path, or null.
 */
const resolveFile = (reqPath) => {
  const normalized = normalizeRequestPath(reqPath)

  if (!normalized) return null

  const withIndex = normalized.endsWith('/') ? `${normalized}index.html` : normalized
  const relative = withIndex.replace(/^\/+/, '')
  const candidate = path.resolve(DIST_ROOT, relative)

  if (candidate !== DIST_ROOT && !candidate.startsWith(`${DIST_ROOT}${path.sep}`)) return null

  return existsSync(candidate) && statSync(candidate).isFile() ? candidate : null
}

/**
 * Mirrors Firebase Hosting's clean-URL handling — the same rule the
 * `preview-clean-urls` vite plugin encodes for `vite preview`: an
 * extensionless non-trailing-slash path 301s to `<path>/` when that
 * directory index exists on disk.
 * @param {string} reqPath Decoded pathname.
 * @returns {string | null} Normalized path to redirect to, or null.
 */
const redirectPath = (reqPath) => {
  const normalized = normalizeRequestPath(reqPath)

  if (!normalized || normalized.length <= 1 || normalized.endsWith('/')) return null
  if ((normalized.split('/').pop() || '').includes('.')) return null

  return CLEAN_URL_REDIRECTS.get(normalized) || null
}

/**
 * MIME classes worth a dynamic encode — Firebase Hosting gzips every
 * text-shaped response that lacks a precompressed sibling (public/-copied
 * JSON like media-manifest.json, service-worker.js), so the preview
 * mirrors that for the same MIME set instead of serving raw bytes the
 * wire would never carry.
 */
const COMPRESSIBLE = /^text\/|^application\/(json|javascript|xml|manifest|wasm)/

/**
 * `${filePath}|${encoding}` → compressed Buffer for sibling-less text
 * assets — Lighthouse hits each URL several times, so the one-shot
 * encode result is memoized rather than re-deflated per request.
 */
const DYNAMIC_COMPRESSION = new Map()

/**
 * Cache-Control contract mirrored from firebase.json — Firebase applies
 * every matching header block and the LAST match wins, so cacheControlOf
 * scans the whole table instead of first-matching. Order mirrors the
 * hosting config: path-prefixed rules first, extension rules after.
 */
const CACHE_RULES = [
  [/^\/(?:assets|v|fonts|scripts\/wasm)\//, 'public, max-age=31536000, immutable'],
  [/^\/scripts\/workers\//, 'public, max-age=86400'],
  [/^\/docs-content\//, 'public, max-age=0, must-revalidate'],
  [/^\/(?:service-worker|registerSW)\.js$/, 'no-cache'],
  [/\.(?:png|jpe?g|gif|svg|webp|avif|ico)$/, 'public, max-age=31536000, immutable'],
  [/\.html$/, 'public, max-age=0, must-revalidate'],
  [/^\/(?:|(?:[^/]+\/)*[^/.]+)$/, 'public, max-age=0, must-revalidate'],
  [/\/\.well-known\/|\/ai-catalog\.json$|\/llms\.txt$|\/auth\.md$/, 'public, max-age=3600'],
]

/**
 * Resolves the Cache-Control value Firebase would emit for `reqPath`,
 * or null when no hosting rule covers it (meta JSON, sitemaps, txt).
 * @param {string} reqPath Decoded pathname.
 * @returns {string | null} Header value.
 */
const cacheControlOf = (reqPath) => {
  let value = null

  for (const [re, cc] of CACHE_RULES) if (re.test(reqPath)) value = cc

  return value
}

/**
 * Exits non-zero with an actionable message when `localhost` is answered
 * by a foreign process — the OS does not surface this as EADDRINUSE
 * because the squatter typically owns only the `[::1]` alias while this
 * server binds `::`.
 * @param {string} detail What the probe observed.
 * @returns {never}
 */
const reportPortConflict = (detail) => {
  console.error(
    `preview-h2: ${detail}. Another process already answers https://localhost:${PORT} ` +
      '(often a stale `vite preview` or an older preview-h2) — stop it and retry.'
  )

  process.exit(1)
}

/**
 * Probes `localhost` after listen so a port squatter fails the gate fast
 * with a clear message. `localhost` resolves to ::1 first on Windows; a
 * foreign listener there (e.g. a plaintext `vite preview`) otherwise turns
 * Lighthouse's TLS handshake into CHROME_INTERSTITIAL_ERROR on every run,
 * far removed from the actual cause. The marker header distinguishes this
 * instance even from another preview-h2 bound on a different alias.
 */
const selfCheckLocalhost = () => {
  const request = httpsGet(
    {
      hostname: 'localhost',
      port: PORT,
      path: '/',
      ca: readFileSync(CERT_FILE),
      servername: 'localhost',
      timeout: 5000,
    },
    (res) => {
      res.resume()

      if (res.headers[PROBE_HEADER] !== INSTANCE_TOKEN) {
        reportPortConflict(`localhost:${PORT} is served by a different process`)
      }
    }
  )

  request.on('timeout', () => request.destroy(new Error(`localhost:${PORT} probe timed out`)))
  request.on('error', (err) => reportPortConflict(err.message))
}

/**
 * Boots the h2 secure server: certs, security headers, clean-URL 301s,
 * precompressed-sibling serving, dynamic compress for sibling-less text,
 * and the SPA fallback — the Firebase Hosting shape, locally.
 */
const server = () => {
  ensureCert()

  const srv = createSecureServer(
    {
      key: readFileSync(KEY_FILE),
      cert: readFileSync(CERT_FILE),
      allowHTTP1: true,
    },
    async (req, res) => {
      const rawUrl = req.url || '/'

      let reqPath

      try {
        reqPath = decodeURIComponent(rawUrl.split('?')[0])
      } catch {
        // Malformed percent-encoding is a client error, not a reason to
        // take down the preview process mid-run.
        res.writeHead(400)
        res.end()
        return
      }

      const headers = CMS_PATH_RE.test(reqPath) ? CMS_SECURITY_HEADERS : SITE_SECURITY_HEADERS

      for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)

      res.setHeader(PROBE_HEADER, INSTANCE_TOKEN)

      const cacheControl = cacheControlOf(reqPath)

      if (cacheControl) res.setHeader('Cache-Control', cacheControl)

      const redirect = redirectPath(reqPath)

      if (redirect) {
        const query = rawUrl.split('?')[1]

        res.writeHead(301, { Location: `${redirect}${query ? `?${query}` : ''}` })
        res.end()
        return
      }

      let filePath = resolveFile(reqPath)

      // SPA fallback — same as vite preview / Firebase rewrites: paths
      // without an on-disk file serve the app shell.
      if (!filePath) filePath = resolveFile('/index.html')
      if (!filePath) {
        res.writeHead(404)
        res.end()
        return
      }

      const mime = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
      const accept = req.headers['accept-encoding'] || ''
      const canEncode = !req.headers.range
      const encoding = canEncode
        ? accept.includes('br')
          ? 'br'
          : accept.includes('gzip')
            ? 'gz'
            : null
        : null
      const encodedPath =
        encoding && existsSync(`${filePath}.${encoding}`) ? `${filePath}.${encoding}` : null

      // Dynamic pass for sibling-less text payloads — the same response
      // Firebase would emit, so Lantern's transfer sizes match production.
      let payload = encodedPath || filePath

      let contentEncoding = encodedPath ? (encoding === 'gz' ? 'gzip' : 'br') : null

      if (!encodedPath && encoding && COMPRESSIBLE.test(mime)) {
        const key = `${filePath}|${encoding}`

        let compressed = DYNAMIC_COMPRESSION.get(key)

        if (!compressed) {
          const body = readFileSync(filePath)

          compressed = await (encoding === 'br' ? brotliCompressAsync(body) : gzipAsync(body))

          DYNAMIC_COMPRESSION.set(key, compressed)
        }

        payload = compressed

        contentEncoding = encoding === 'gz' ? 'gzip' : 'br'
      }

      res.setHeader('Content-Type', mime)
      res.setHeader('Vary', 'Accept-Encoding')
      res.setHeader(
        'Content-Length',
        typeof payload === 'string' ? statSync(payload).size : payload.length
      )

      if (contentEncoding) res.setHeader('Content-Encoding', contentEncoding)

      res.writeHead(200)

      if (req.method === 'HEAD') {
        res.end()
        return
      }

      res.end(typeof payload === 'string' ? readFileSync(payload) : payload)
    }
  )

  srv.on('error', (err) => reportPortConflict(err.message))

  srv.listen(PORT, () => {
    // The word "listening" is the contract — lhci's startServerReadyPattern
    // matches on stdout, not on a TCP probe.
    console.log(`preview-h2 listening on https://localhost:${PORT}`)

    selfCheckLocalhost()
  })
}

server()
