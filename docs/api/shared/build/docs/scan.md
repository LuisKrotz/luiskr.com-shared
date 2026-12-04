# `shared\build\docs\scan.mjs`

Filesystem → manifest tree for the docs portal.

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\build\docs\scan.mjs`                        |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `DOC_ROOTS`

Publishable roots — `root` is the manifest namespace (also the docs URL
prefix), `dir` the on-disk folder, `label` the display heading shown in
the portal grid, `kind` the behavior class. `skip` is an optional
top-level-only dir-name list excluded from that root's scan — used to
keep already-published subtrees and heavy asset payloads out of a
sibling root.

### `FORMAT_BY_EXT`

Extension → portal format tag.

### `SKIP_DIRS`

Directory entries never published, whatever the format. `tests` and
per-module `reports`/`coverage` trees are reached through their own
dedicated roots instead of leaking into a source bucket. `test` is
the vendored/tooling singular (`local-modules/<pkg>/test`,
`shared/scripts/test`) — CI-only material that belongs to the CMS
surface, never to a public docs route or its `.md` replica.
`coverage-run` is the transient raw-map staging dir jest writes
before merge-coverage promotes it — publishable output lives under
`coverage/` only.

### `ILLEGAL_NAME`

Entry names that can never be published: characters illegal in Windows
filenames (`* ? " < > | :`) break `git checkout` on win32 clones, and
`?`/`*` inside a URL path segment corrupt query/glob semantics for
crawlers. Typedoc renders ambient `declare module '*.scss'` shims as
directories named after the glob pattern — those must be skipped.

### `MEDIA_INLINE_LIMIT`

Largest media payload inlined as a data-URL (bytes on disk).

### `formatOf`

Resolves a file extension to its format tag; unknown/binary shapes fall
back to 'text' so every listed file still renders as readable HTML.

### `byDirThenName`

Manifest ordering — dirs before files, then alphabetically by name. The
same convention scanDir produces via its dirs/files split; used to
re-order the concatenated children of merged case-collision dirs.

### `mergeCaseCollisions`

Merges sibling nodes whose names collide case-insensitively — required
because Windows checkouts live on case-insensitive NTFS, where `App/` and
`app/` (typedoc emits both shapes for a module next to a folder) map to
the same directory and each emitted `index.html` would overwrite the
other. Colliding dirs keep the first-seen node and absorb the later
dirs' children; colliding files keep the first and drop the rest.
Recursion handles collisions introduced inside the merged children.

- `@param` {Array<object>} nodes Sibling manifest nodes in scan order.
- `@returns` {Array<object>} Deduped nodes, scan order preserved.

### `canonicalPublicPath`

Canonical public form of one manifest-relative path. Directory segments
lowercase so case-collided generated trees (`App/` vs `app/`) produce the
same route on case-sensitive Linux checkouts and case-folding Windows
checkouts; the file segment keeps its publishable spelling. The file `id`
uses the same canonical public path as the payload URL, while
resolveFileId maps that canonical id back to the physical source file.

- `@param` {string} rel Manifest-root-relative filesystem path.
- `@param` {boolean} isFile Whether the final segment names a file.
- `@returns` {string} Canonical public manifest path.

### `scanDir`

Recursively scans one directory into manifest nodes. Hidden entries and
SKIP_DIRS are dropped before descent; files are sorted dirs-first, then
alphabetically, matching the site-wide recursive-traversal convention.
A root's optional `skip` list applies at the top level only — a module
folder can exclude its own already-published subtrees (shared/docs,
shared/local-modules) or asset payloads (star-field/public) without
filtering same-named folders deeper in the tree (shared/scripts/docs).

- `@param` {string} absDir Absolute directory being walked.
- `@param` {string} baseDir Absolute root dir (for relative ids).
- `@param` {string} root Manifest namespace ('docs'|'reports'|…).
- `@param` {Array<string>} [topSkip] Top-level-only dir names to exclude.
- `@returns` {Array<object>} Child nodes (dirs and files, stable order).

### `scanManifest`

Builds the complete docs-portal manifest.

- `@param` {string} repoRoot Absolute repository root.
- `@returns` {{generated: string, roots: Array<object>}} Manifest object.

### `resolveCaseFoldedPath`

Resolves a root-relative path case-insensitively, preferring exact casing
at every segment but backtracking into case variants when a merged public
route names children unique to another casing (`App/classes` beneath the
canonical `app` route). Recursion keeps the search confined to directory
children already inside the validated publishable root.

- `@param` {string} baseDir Absolute publishable root directory.
- `@param` {string} rel Root-relative canonical path.
- `@returns` {string|null} Physical absolute path, or null when absent.

### `resolveFileId`

Resolves a manifest `id` ('<root>:<relpath>') back to an absolute path,
with the exclusion rules re-applied so a guessed id cannot escape the
published tree (defense-in-depth next to route sanitization).

- `@param` {string} repoRoot Absolute repository root.
- `@param` {string} id Manifest file id.
- `@returns` {string|null} Absolute path, or null when not publishable.
