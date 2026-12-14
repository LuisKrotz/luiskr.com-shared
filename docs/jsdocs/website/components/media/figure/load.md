# `website\components\media\figure\load.ts`

Media URL matrix + progressive loading for &lt;media-figure&gt;:

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/website\components\media\figure\load.ts`           |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `resolveMediaSources`

Builds the media's CDN URL matrix on init: [poster, webm, mp4] per tier
for videos (full size + VIDEO_SCALE'd fallback — the browser walks the
<source> list until one resolves, so webm-first means "use webm when it
exists, mp4 otherwise"), or the thumb URL for images.

### `handleThumbError`

Recovers a failed thumb paint without ever leaving the browser's broken
image glyph visible: an unproven optimistic thumb first falls back to the
compressed full image, and a dead full image falls back to the figure's
intrinsic SVG placeholder. One-shot stage flags make the handler
idempotent — a placeholder failure cannot re-enter the error loop.

- `@param` fig Media figure owning the failed thumb.
- `@param` event Error event from the thumb image.

### `refreshManifestMedia`

Re-resolves the media's URL matrix once the bucket manifest lands and
patches the LIVE shadow DOM — never a wholesale _updateDom, which would
replace the video element and orphan its scoped listeners, pooled
viewport observer, and already-attached <source> children. Proven
description tracks + poster attach directly onto the live video; the
image thumb swaps to its manifest-proven URL when the in-flight pass
had fallen back to the source original.

- `@param` fig The mounted media figure.

### `mediaPlaceholder`

Inline SVG placeholder — a URL-encoded empty <svg> carrying the media's
real width/height (definite intrinsic size) plus the viewBox aspect.
The width/height attrs matter: a viewBox-only SVG is intrinsic-ratio-only
and the <img> would collapse to the ~300×150 default replaced size under
`width:auto`, so carousel placeholders keep their natural box before any
bytes arrive (zero-CLS without shipping a real image).

### `promoteDeferredThumb`

Promotes a viewport-gated thumb from its transparent intrinsic SVG to the
real CDN URL carried in `data-src`. The observer owns the timing; once
promoted, the attribute leaves so repeated print/load paths can't restart
or downgrade the same request.

- `@param` fig Media figure whose thumb layer may be deferred.

### `promoteDeferredTracks`

Promotes a video's deferred text tracks. Offscreen figures carry the
track URLs in `data-src` because Chromium fetches every manifested
caption/description file at mount even when the video itself has no
source and may never be reached; the viewport/playback gates copy them
into `src` only when the video can actually be consumed.

- `@param` fig Media figure whose video tracks should become live.

### `warmFirstRung`

CDN warm ordering — fires a detached fetch of the FIRST ladder rung
while the figure is still ~600px outside the viewport. The request
itself warms the CDN edge and the browser HTTP cache (decodeImageWASM
replays it via `force-cache`), so the 100px-margin climb starts on a
hot rung instead of a cold one. Warms only the entry rung — the climb
ascends serially, so warming the top rung early would fight the low
rung's fetch for bandwidth and warm a resource that may never publish.
Never publishes, never marks loaded — pure network warm.

### `releaseDomBlobs`

Releases every display-sized object URL a figure still holds — called
from onDestroy so the blob store can't grow across route changes. An
img that already consumed its blob keeps the decoded bitmap (revocation
only blocks new fetches), so painted layers are unaffected.

- `@param` fig The figure being torn down.

### `ladderBoxWidth`

The figure's rendered box width for stem/ladder picks — read once and
memoized. clientWidth is a synchronous layout query: with ~100 figures
on a media page, one read per warm AND per climb re-entrant during the
mount/publish storms stacks into the forced-reflow budget Lighthouse
attributes to this callsite. A stale-after-resize value only shifts
which quality tier loads — never correctness — so the cached read is
the right trade.

- `@param` fig The mounted figure.
- `@returns` Rendered CSS-pixel width (0 before first layout).

### `figureLadder`

The ascending rung ladder a figure climbs — the 768px-wide
`{stem}-mobile` derivative stem when the rendered box is ≤768 CSS px
and the manifest proves mobile tiers exist, else the full-width stem.
Every mobile rung is a fraction of its full-width twin's bytes and a
box that small cannot resolve the difference — Lighthouse counts the
full-width climb as pure waste.

- `@param` stem Emission-encoded extensionless media stem.
- `@param` boxWidthCssPx Rendered figure width (0 = pre-layout → full stem).
- `@returns` Proven ascending rungs — may be empty (manifest absent).

### `extremeThumbOutresolvesBox`

Whether an extreme full-page capture's painted q3 thumb already
out-resolves its rendered device box enough that climbing compression
quality cannot add visible detail. The ladder rungs keep full source
dimensions, so the source/box ratio — not the qNN suffix — decides the
ceiling. Heroes are excluded because their first-paint surface is large.

- `@param` fig Media figure whose natural and rendered boxes are compared.
- `@returns` true when the thumb is already visually sufficient.

### (module scope)

Thumb → high-res quality ladder. Detached Image probes climb the
manifest-proven rungs (q50 → q75 → raw original → uncompressed) — webp
first, jpg on 404 (the "if webp exists" check is the request itself, no
manifest round-trip); every confirmed tier republishes the same high
layer's src, so the painted box upgrades in place and can never tear.
The 4096²-pixel budget gates the GPU texture upload only — oversized
sources still fetch and decode (the browser owns that memory), so a
big file can never pin its card on the blurred thumb.
Errors mark loaded anyway — a broken image must not pin the skeleton
shimmer forever.

### `best`

Highest confirmed probe — the bitmap handed to the GPU at chain end.

### `domSizedSrc`

Display-bound DOM bitmap — the CDN rungs are quality-compressed but
FULL-dimensioned, so a 1920×5654 page capture painted into a ~365px
slide still decodes ~11MP per mounted layer and keeps that raster
live for the strip's life (the tall-image scroll freeze). The probe
already fetched the bytes, so the HTTP-cached blob re-decodes once
into a box-covering bitmap through createImageBitmap's decode-time
resize, re-encodes to a small jpeg, and the img mounts the object
URL — the same rendered pixels at a fraction of the decoded memory.
Every failure arm returns the CDN URL so the mount degrades to the
plain full-dimension path unchanged.

- `@param` url Confirmed rung URL whose probe supplies the source dims.
- `@param` srcW The rung's intrinsic width (its probe's naturalWidth).
- `@param` srcH The rung's intrinsic height.
- `@returns` An object URL bounded to the rendered box, or `url`.

### `sweepDomBlobs`

Releases every tracked object URL no live high layer still
references. Revoking a blob whose <img> fetch is still in flight
hard-fails it (ERR_FILE_NOT_FOUND in the console audit), so a blob
only dies once its layer retired — already-painted imgs keep their
decoded bitmap either way (revocation blocks new fetches, not the
rendered frame).

### `publishDom`

Publishes a confirmed tier into the visible high layer — the probe
already holds the bytes. The tier mounts as a NEW img stacked over
the painted one (reassigning the live img.src would blank the box
while the upgrade re-decodes — the rung blink); the clone mounts
empty, paints once its own `load` fires, and retires every layer
underneath in the same task, so the swap is atomic per frame.
Re-queries the topmost layer each rung because _updateDom rebuilds
the shadow DOM wholesale between steps.

### `retired`

Retires every layer UNDER the successor once it is fully
painted AND fully opaque — never at load. Removing mid-fade
(or before first paint) leaves a translucent rung over an
empty figure box for the transition's remainder: the visible
quality-swap blink. transitionend fires at fade completion;
the timeout covers reduced-motion/no-transition environments
where the event never lands. Index order is recomputed at
retire time so a newer layer mounted above is never pruned.

### `pendingUrl`

Scroll-gesture park for the DOM swap — clone/insert/transition churn
mid-fling spends the frame budget the scroll itself needs (scroll-fps
gate floors: 120fps mobile / 240fps desktop). Probes keep fetching and
decoding off the gesture path; only the visible layer swap waits for
scroll-idle, and the painted thumb already owns the box so nothing
blanks. onScrollStop fires immediately when the window isn't
scrolling, so a static viewport sees no added latency.

Parked calls COALESCE to the latest confirmed rung: without it a
3-rung climb taken mid-scroll queues three clone+insert+fade+retire
cycles that all detonate in one task at scroll-stop (the post-fling
freeze) — and every early tier paints pixels its successor replaces
a frame later. One queued callback per climb mounts only the highest
proven tier; rungs confirming after it drains re-queue normally, so
the idle-path progressive upgrade is unchanged.

- `@param` url Confirmed rung URL ready to paint.

### `climb`

Probes rung `i` through a detached Image; on confirm the tier paints
and the climb continues, stopping when the highest proven quality is
reached. A proven-but-dead webp retries once as jpg; a dead jpg just
skips to the next rung — the best confirmed tier stays painted.
