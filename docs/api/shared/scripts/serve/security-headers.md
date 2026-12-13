# `shared\scripts\serve\security-headers.mjs`

Cross-origin isolation headers shared by every site-facing

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\serve\security-headers.mjs`         |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `COEP`

Header name for the embedder policy — mirrors COOP above.

### `SITE_COOP_VALUE`

COOP for all site routes — isolates the browsing context group.

### `SITE_COEP_VALUE`

COEP for site routes — enables crossOriginIsolated (SAB/threaded WASM).

### `CMS_COOP_VALUE`

COOP for /cms — allow-popups keeps the Firebase auth popup flow working.

### `CMS_COEP_VALUE`

COEP for /cms — CMS iframes third-party auth UIs it cannot declare.

### `CMS_PATH_RE`

Routes that must stay non-isolated (CMS auth iframes + popups).

### `SITE_SECURITY_HEADERS`

Security headers applied to site routes — the isolation pair.

### `CMS_SECURITY_HEADERS`

Headers applied to CMS routes — keeps popup auth + iframes working.

### `siteSecurityHeadersMiddleware`

Connect-style middleware: stamps the isolation pair on site routes and
the popup-preserving opt-out pair on /cms so the two contexts never
share a policy.

- `@param` req — the incoming request (url is inspected for the /cms prefix)
- `@param` res — the outgoing response (headers are set before body write)
- `@param` next — calls the next middleware in the stack

### `indexDistFiles`

Builds an exact URL-path → artifact-path allowlist for a generated dist
tree. Verification servers use the map instead of resolving request input
into a filesystem path, so traversal sequences have no route to a file:
a request can only select a path the build already emitted.

The traversal is recursive because dist is itself a nested directory tree;
depth is bounded by the static route/layout hierarchy. Symlinks are not
followed — verification serves the emitted artifact files themselves.

- `@param` {string} distDir absolute generated-artifact root
- `@returns` {Map<string, string>} leading-slash URL path to absolute file path

### `lookupDistFile`

Looks up one decoded URL pathname in the dist allowlist. Exact asset paths
win, then directory indexes, then the build's extensionless-page fallback.
No user-controlled segment is concatenated into a filesystem path here —
the input only chooses among keys already present in the allowlist.

- `@param` {Map<string, string>} files map returned by indexDistFiles
- `@param` {string} pathname decoded request pathname beginning with `/`
- `@returns` {string | null} allowlisted absolute artifact path, if present
