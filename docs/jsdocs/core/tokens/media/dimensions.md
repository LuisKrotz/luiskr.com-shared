# `core\tokens\media\dimensions.ts`

Canonical pixel dimensions + media timing tokens split per

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\tokens\media\dimensions.ts`                     |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### `GENERIC_DIMENSIONS`

Frozen generic dimension map — sole declaration site for these tokens; consumers read
members and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes
the token contract immutable at runtime.

### `AWARD_ICON_SIZE`

Fallback intrinsic px for award-icon images when the CMS row omits width/height — declares a stable box so lazy loads don't shift layout.

### `ITEM_FALLBACK_HEIGHT`

Fallback intrinsic height for media items missing `size` — portrait-leaning so the aspect projection stays conservative

### `MAX_NATURAL_HEIGHT`

Natural-height ceiling for packed-card layout — full-page
screenshots (4-6k px tall) would otherwise pack into multi-wall
slivers; the pack treats taller sources as this height so the tile
shows a top-anchored cover crop instead.

### `MAX_NATURAL_WIDTH`

Natural-width ceiling for packed-card layout — ultrawide captures
(multi-monitor playground screenshots, 5-7k px wide) would
otherwise clamp to a full-wall banner strip; the pack treats
wider sources as this width so the tile packs inside the wall
rhythm and cover-crops the sides.

### `IMAGE_DIMENSIONS`

Image decode budgets shared by progressive media pipelines.

### `MAX_DECODE_PIXELS`

4096² pixels: preserves the former memory ceiling without rejecting tall, narrow screenshots.

### `SMALL_BOX_PX`

CSS-pixel media-box edge at/below which a ladder climb skips the
heaviest rungs (original + uncompressed). Matches the 768px
`-mobile` cover tier: a box this small can never resolve the extra
resolution a top rung carries, so the bytes are pure waste.

### `DOWNSCALE_QUALITY_SKIP`

Downscale factor at which the already-painted q3 thumb is visually
indistinguishable in its box: the CDN quality rungs keep the source's
full pixel dimensions, so once the source is at least 2× the rendered
device box on both axes, climbing compression quality buys no visible
detail after browser downsampling and only multiplies transfer/decode.

### `VIDEO_DIMENSIONS`

Frozen video dimension map — sole declaration site for these tokens; consumers read
members and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes
the token contract immutable at runtime.

### `MEDIA_OBSERVER_THRESHOLDS`

Frozen IntersectionObserver visibility fractions for media figures —
`VIDEO_OBSERVER_THRESHOLD` (0.15) is the share of the video box that
must be on-screen before its poster/stream attach is even scheduled;
`IMAGE_OBSERVER_THRESHOLD` (0.01) is the hair-trigger for the lazy
high-res climb and the wider CDN warm band, whose generous rootMargins
do the real prefetch shaping.

### `FLAG_DIMENSIONS`

Frozen flag-icon geometry map — flag images are drawn at small pixel
sizes where every px counts: NAV (18×13) for the locale picker, DIALOG
(60×44) for the language dialog, SPLIT widths for the half-flag
divider, and `FLAG_DEFAULT_ASPECT` 1.5 (3:2, the most common national
flag ratio) as the fallback when a flag lacks intrinsic dims.

### `NAV_DIMENSIONS`

Frozen nav dimension map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `MOSAIC_DIMENSIONS`

Frozen mosaic dimension map — sole declaration site for these tokens; consumers read
members and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes
the token contract immutable at runtime.

### `GRAVATAR_SIZES`

Frozen gravatar map — sole declaration site for these tokens; consumers read members and
never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the token
contract immutable at runtime.

### `GRAVATAR_COVER`

Cover-star rung — the printed issue's portrait plate re-requests the
about photo at Gravatar's service ceiling (2048px) so the full-width
plate holds print density on an A4 sheet.

### `SCROLL_TIMINGS`

Frozen scroll-timing map (ms) — `SCROLL_DURATION_FULL` paces animated
page scrolls, `SCROLL_DURATION_REDUCED` is the slower ramp under
prefers-reduced-motion (longer, gentler rather than instant so the jump
stays perceivable), `SCROLL_INIT_DELAY` defers scroll restoration until
after first paint settles.

### `DRAW_TIMINGS`

Frozen draw-text timing map (ms + observer fraction) — caps and defaults
for the per-character staggered reveal: `EXTRA_MS` is the slack after the
last char's scheduled start before spans collapse (no upper clamp — an
ordered document legitimately schedules items seconds out), `WORD_MAX_DELAY`/
`DEFAULT_DELAY` shape the per-word stagger, `OBSERVER_THRESHOLD` (0.05)
is the IntersectionObserver visibility fraction that triggers a draw,
and the `MENU_LABEL_*` triple paces nav-item labels so each item's
underline lands right after its last character.
