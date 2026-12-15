# `core\utils\canvas\widgets\flag\draw.ts`

Per-frame draw for the shared FlagRenderer: binds the wave

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\utils\canvas\widgets\flag\draw.ts`              |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### `resolveFlagTexture`

Resolves a cached texture or performs a budgeted cold upload for `cc`.
Returns null if the image isn't decoded yet or this frame's upload
budget is exhausted (so the SVG fallback stays visible until next frame).

### `drawFlag`

Renders one wave-shader frame for a flag (or its split pair for dual
flags like en-GB/en-US hybrids) onto the shared canvas, then blits
the result to the flag's own 2D canvas at time t.
