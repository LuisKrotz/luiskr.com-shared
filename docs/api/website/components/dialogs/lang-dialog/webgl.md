# `website\components\dialogs\lang-dialog\webgl.ts`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/website\components\dialogs\lang-dialog\webgl.ts`   |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `mountCloseButton`

Mounts the header close button on its live canvas (rebuilds on swap).

### `mountFlag`

Mounts one FlagWebGL for a `data-flag` canvas.

### `mountFlags`

Mounts one FlagWebGL per `data-flag` canvas.

### `cancelWebGLMount`

Cancels any in-flight staggered WebGL mount queue.

### `scheduleWebGLMount`

Spreads CloseButtonWebGL + shared FlagRenderer setup + FlagWebGL mounts
across rAF ticks so <lang-dialog> paints and starts its genie entrance
without blocking on synchronous WebGL/image initialization.

### `mountWebGLControls`

Mounts WebGL widgets onto the freshly rendered canvases. Pass
`staggered = true` on interactive opens so contexts compile across rAF
frames after the genie entrance kicks off.

### `destroyWebGLControls`

Tears down the mounted flag/close GL widgets and cancels any pending mount queue.
