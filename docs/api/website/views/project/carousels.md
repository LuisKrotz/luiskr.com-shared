# `website\views\project\carousels.ts`

Carousel binding for ViewProject — configures each &lt;custom-carousel&gt; from the section data, eagerly for the first few and in idle batches for the rest.

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/website\views\project\carousels.ts`                |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `scaleCarouselItem`

Desktop downscale for one carousel item — the division calc is for
WIDTH, not height: ÷2 always applies (the retina-density cap), then
each further ladder step (÷3 → ÷4 → ÷5) compounds on the running
width ONLY while the slide is still at least viewport-wide — "if
needed" in the spec: once it fits inside the window it already is
the max-area render with neighbour peeks, so the ladder stops.
The DESKTOP_SCALE_MIN_W floor is the backstop — the next step never
drops the media under it; the accumulated divisor then applies to
height — aspect preserved. A 3840px item lands ~640px wide at
1920px viewport (1920 → 640), a 1920px item ~960px; small items
below the first step stay natural.
`naturalSize` keeps the untouched CMS dims — the expand modal stamps
those (the modal never reduces) while `size` stays the display
contract for the carousel's dense-pixel render.

- `@param` item The media item (mutates a shallow copy's `size` only).
- `@returns` A copy with the scaled `size` + recorded `naturalSize`, or the item unchanged.

### `scaledItemsCache`

Scaled-array cache keyed by the CMS row — render-time preconfiguration
and the binder must pass the SAME array reference into configure() or the
component treats the second call as new data and renders twice.

### `carouselItemsForViewport`

Resolves the exact item array one media element should receive at the
current viewport. Desktop carousel rows downscale through the display
ladder once per source row; mosaic rows and narrow viewports keep the
CMS array untouched.

- `@param` view Project view owning the viewport-dependent grouping rules.
- `@param` items CMS media rows for one carousel/mosaic.
- `@returns` The original row array or its cached scaled counterpart.

### `configureProjectCarousel`

Pushes one section row into a carousel/mosaic element. Shared by the
render-time eager preconfiguration and the post-mount binder so both use
identical scaling, folder, and forceActive semantics.

- `@param` view Project view owning translations and grouping rules.
- `@param` c Target media element.
- `@param` items CMS media rows for the element.

### `bindProjectCarousels`

Binds project carousels.

- `@param` view — the view
