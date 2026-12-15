# `core\tokens\css\card-stack.ts`

Card-stack CSS custom-property names — grouped subset

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\tokens\css\card-stack.ts`                       |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### `CARD_STACK_TIMER_DELAY`

Negative animation-delay (in ms) written on arm/resume/lap
transitions so the CSS SVG border/rim countdown syncs with the
banked JS clock without per-frame style invalidations.
