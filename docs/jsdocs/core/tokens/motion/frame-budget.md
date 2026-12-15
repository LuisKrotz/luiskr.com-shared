# `core\tokens\motion\frame-budget.ts`

Animation frame-budget constants — the per-frame work

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\tokens\motion\frame-budget.ts`                  |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### `MOBILE_MS`

Mobile floor — 120Hz ⇒ ~8.33ms per frame.

### `DESKTOP_MS`

Desktop floor — 240Hz ⇒ ~4.17ms per frame.

### `MOBILE_HZ`

Mobile refresh floor the animation gate enforces, in Hz.

### `DESKTOP_HZ`

Desktop refresh floor the animation gate enforces, in Hz.

### `HEAVY_ROUTE_HZ`

Media-heavy route floor — project pages dense with carousels and
media figures cannot sustain the native-refresh bound under
full-viewport raster pressure; the fluid-display minimum (60Hz) is
the honest gate there — anything below it is a real regression.

### `AMBIENT_CANVAS_MS`

Ambient-canvas paint cap in milliseconds — idle decorative loops
(the language-dialog flag wave and its kin) repaint at ~30Hz instead
of native refresh. The wave is a slow cloth motion: 30Hz reads as
fluid, while painting at 120–240Hz multiplies GL draws, 2D blits
and compositor texture uploads several-fold for zero perceptual
gain. Interactive transitions (hover ease-in/out) bypass the cap
and render at native refresh.

### `HOVER_SETTLE_EPSILON`

Hover-level residue below which a flag counts as settled — the
ease-out tail under this threshold is visually indistinguishable,
so the ambient cap resumes.

### `FLAG_UPLOADS_PER_FRAME`

Maximum cold SVG→GL texture uploads per frame inside FlagRenderer so
opening <lang-dialog> spreads its 16 flag uploads across ~8 frames
instead of causing a 300ms+ synchronous upload stall on frame 1.

### `FLAG_STAGGER_SLOTS`

Phase slots across AMBIENT_CANVAS_MS so idle flags stagger repaints
(~2 per frame) instead of all 16 slamming one frame tick.

### `FLAG_MOUNT_BATCH`

Number of FlagWebGL instances mounted per rAF frame when opening
<lang-dialog> so first paint and genie entrance stay non-blocking.
