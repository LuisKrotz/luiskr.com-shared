# `core\utils\data\db.ts`

SWR-style data layer over Firebase RTDB.

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\utils\data\db.ts`                               |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### (module scope)

Minimal Firebase-style snapshot shape callers consume.

### (module scope)

Lazy chunk loaders per locale emitted by the i18n-boot-index plugin.

### `_snapshot`

Wraps a raw node value in the snapshot shape ({exists, val}) callers expect.

### `_fromBootstrap`

Resolves a translations path against the build-time snapshot of
database.json (per-locale lazy chunks). Returns undefined when the path is
not covered (non-translation paths, unknown locale) so the caller falls
back to the network.

### `warmBootstrapPart`

Starts downloading one snapshot chunk for a locale right away so the first
render does not wait for an extra network hop after the route chunk.

- `@param` locale Locale whose snapshot chunk should load.
- `@param` part Snapshot partition to warm (`core` or `projects`).

### `warmBootstrap`

Starts downloading the core snapshot chunk for a locale right away so the
first render does not wait for an extra network hop after the route chunk.

- `@param` locale Locale whose core snapshot chunk should load.

### `warmBootstrapProjects`

Starts downloading the projects snapshot chunk for a locale right away.
Project data is part of the critical render path on project routes;
warming it beside the route chunk removes the serialized dynamic-import
hop that otherwise leaves the skeleton mounted for another network round
trip and reintroduces the content as a layout shift. Home paper copy
deliberately warms the same chunk only after window load.

- `@param` locale Locale whose projects snapshot chunk should load.

### `_readLocalCache`

Reads the localStorage mirror of a node (offline fallback); null-safe.

### `_sortedStringify`

Key-order-insensitive stringify: Firebase may return object keys in a
different order than the build snapshot even when content is identical.
Array order is preserved (it is meaningful).

### `_writeLocalCache`

Persists a node to localStorage; swallows quota/security errors.

### `_fetchNetwork`

Fetches a node via the RTDB REST endpoint and mirrors it to localStorage.
Snapshot revalidation is background work: once the boot chunk has already
painted content, its live-check requests must not compete with the hero,
fonts, or route chunks for the constrained first-load queue.

- `@param` cleanPath Normalized RTDB node path.
- `@param` background Whether this is a low-priority stale-while-revalidate refresh.

### `fetchFirebaseDb`

Reads a database node.

Static first: translation paths resolve instantly from the build-time
snapshot of database.json, then revalidate against Firebase in the
background. When the live value differs, the cache is updated and every
registered `onUpdate` fires — each caller that passed one gets the
callback, including callers that hit an already-cached promise, so a
remounted reader still re-renders with CMS edits made after the last
deploy. Non-translation paths go straight to the network with the
localStorage copy as offline fallback.
