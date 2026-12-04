# `shared\scripts\docs\canonicalize-typedoc-links.mjs`

Rewrites TypeDoc markdown links to the docs portal's canonical

|                |                                                          |
| -------------- | -------------------------------------------------------- |
| **Source**     | `src/shared\scripts\docs\canonicalize-typedoc-links.mjs` |
| **UX surface** | Boot surfaces: what the user sees first on each bundle.  |

## Members

### `canonicalizeMarkdownLink`

Canonicalizes one markdown link target. Directory segments lowercase;
the final `.md` file segment keeps its publishable spelling, matching
scan.mjs's canonicalPublicPath contract.

- `@param` {string} target Raw markdown href target.
- `@returns` {string} Canonical target, or the input when not a markdown document link.

### `canonicalizeMarkdownLinks`

Rewrites every inline markdown document link in one markdown source.

- `@param` {string} source Markdown source.
- `@returns` {string} Source with canonical typedoc links.

### `canonicalizeTypeDocLinks`

Recursively rewrites markdown files under the TypeDoc output directory.

- `@param` {string} outDir Absolute TypeDoc output directory.
- `@returns` {{files: number, rewritten: number}} Scan and mutation counts.
