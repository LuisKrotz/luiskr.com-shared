# `shared\scripts\serve\preview-h2.mjs`

HTTP/2 + brotli static preview for the production build —

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\serve\preview-h2.mjs`               |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `PROBE_HEADER`

Marker response header used by the post-listen localhost probe to prove
the socket that answered belongs to this process — see
selfCheckLocalhost for why that proof is needed.

### `INSTANCE_TOKEN`

Per-process marker value; the probe compares it against PROBE_HEADER.

### `scanCleanUrlRedirects`

Builds the clean-URL redirect table from the emitted dist tree itself.
Keys are extensionless directory paths (`/portfolio/melissa`), values
the canonical trailing-slash forms. Keeping the values server-generated
— never string-manipulated request input — both constrains redirects to
real prerendered routes and prevents a request path from becoming a
Location header value.

- `@param` {string} root Absolute dist root.
- `@returns` {Map<string, string>} Slashless path → trailing-slash path.

### `CLEAN_URL_REDIRECTS`

Server-generated redirect table; request input selects a key only.

### `MIME`

Content-Types for every artifact class under dist/. Kept local to this
script (the same map lives in vite.config.js for the h1 preview plugin);
a shared table would couple a server script to the bundler config.

### `ensureCert`

Generate the self-signed localhost pair on first use (same recipe vite.config uses).

### `normalizeRequestPath`

Normalizes an origin-form URL path before it is allowed near the
filesystem. Backslashes are rejected because Windows treats them as
separators even though they are ordinary URL characters elsewhere.

- `@param` {string} reqPath Decoded pathname.
- `@returns` {string | null} Normalized absolute URL path, or null.

### `resolveFile`

Resolves a request path to a dist file the way Firebase Hosting does:
`/dir/` → `/dir/index.html`. Returns null when nothing matches or the
normalized path escapes the dist root.

- `@param` {string} reqPath Decoded pathname.
- `@returns` {string | null} Absolute file path, or null.

### `redirectPath`

Mirrors Firebase Hosting's clean-URL handling — the same rule the
`preview-clean-urls` vite plugin encodes for `vite preview`: an
extensionless non-trailing-slash path 301s to `<path>/` when that
directory index exists on disk.

- `@param` {string} reqPath Decoded pathname.
- `@returns` {string | null} Normalized path to redirect to, or null.

### `COMPRESSIBLE`

MIME classes worth a dynamic encode — Firebase Hosting gzips every
text-shaped response that lacks a precompressed sibling (public/-copied
JSON like media-manifest.json, service-worker.js), so the preview
mirrors that for the same MIME set instead of serving raw bytes the
wire would never carry.

### `DYNAMIC_COMPRESSION`

`${filePath}|${encoding}` → compressed Buffer for sibling-less text
assets — Lighthouse hits each URL several times, so the one-shot
encode result is memoized rather than re-deflated per request.

### `CACHE_RULES`

Cache-Control contract mirrored from firebase.json — Firebase applies
every matching header block and the LAST match wins, so cacheControlOf
scans the whole table instead of first-matching. Order mirrors the
hosting config: path-prefixed rules first, extension rules after.

### `cacheControlOf`

Resolves the Cache-Control value Firebase would emit for `reqPath`,
or null when no hosting rule covers it (meta JSON, sitemaps, txt).

- `@param` {string} reqPath Decoded pathname.
- `@returns` {string | null} Header value.

### `reportPortConflict`

Exits non-zero with an actionable message when `localhost` is answered
by a foreign process — the OS does not surface this as EADDRINUSE
because the squatter typically owns only the `[::1]` alias while this
server binds `::`.

- `@param` {string} detail What the probe observed.
- `@returns` {never}

### `selfCheckLocalhost`

Probes `localhost` after listen so a port squatter fails the gate fast
with a clear message. `localhost` resolves to ::1 first on Windows; a
foreign listener there (e.g. a plaintext `vite preview`) otherwise turns
Lighthouse's TLS handshake into CHROME_INTERSTITIAL_ERROR on every run,
far removed from the actual cause. The marker header distinguishes this
instance even from another preview-h2 bound on a different alias.

### `server`

Boots the h2 secure server: certs, security headers, clean-URL 301s,
precompressed-sibling serving, dynamic compress for sibling-less text,
and the SPA fallback — the Firebase Hosting shape, locally.
