# `website\components\dialogs\preferences\webgl.ts`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/website\components\dialogs\preferences\webgl.ts`   |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `commitSwitch`

Commits the pref mutation matching a switch type.

### `switchActive`

Current toggle state for a switch type.

### `mountThemeSlider`

Mounts the theme slider on its live canvas (rebuilding on canvas swap).

### `mountSwitch`

Mounts one SwitchWebGL for a `data-switch` canvas.

### `mountSwitches`

Mounts one SwitchWebGL per `data-switch` canvas.

### `mountCloseButton`

Mounts the header close button on its live canvas.

### `mountDoneBrackets`

Mounts the corner-brackets WebGPU widget on the done button. The
overlay canvas is a button child — re-renders remove it with the
button, so a stored teardown whose button left the DOM is dropped and
a fresh mount attempted (mountCornerBrackets no-ops without WebGPU).

### `cancelWebGLMount`

Cancels any in-flight staggered WebGL mount queue.

### `scheduleWebGLMount`

Staggers WebGL widget creation (1 context compile per animation frame)
so opening <preferences-modal> starts its genie entrance without a
~100–290ms synchronous shader-compilation stall.

### `mountWebGLControls`

Mounts WebGL widgets onto the freshly rendered canvases. Pass
`staggered = true` on interactive opens so contexts compile across rAF
frames after the genie entrance kicks off.

### `destroyWebGLControls`

Tears down the mounted GL widgets and cancels any pending mount queue.
