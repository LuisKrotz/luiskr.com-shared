# `shared\scripts\verify\print-check.mjs`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\verify\print-check.mjs`             |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `resolveChrome`

Chrome binary — same discovery the scroll-fps gate uses.

### `HAS_PDFTOPPM`

pdftoppm/magick come from the poppler+imagemagick installs the
media-convert pipeline already requires.

### `serveDist`

Starts the loopback static server for dist. Request paths select entries
from the prebuilt artifact allowlist; they are never concatenated into
filesystem paths, so traversal input has no file-system effect.

- `@returns` {Promise<{server: import('node:http').Server, port: number}>} listening server and port
