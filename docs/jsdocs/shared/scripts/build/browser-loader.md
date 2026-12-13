# `shared\scripts\build\browser-loader.js`

Runtime bundle dispatcher, inlined into dist/index.html by

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\build\browser-loader.js`            |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `probe`

Evaluates a feature probe; a thrown parse/runtime error = unsupported.

### `supportsModule`

Native ES module support (IE/EdgeHTML and pre-Chrome-61 lack it).

### `supportsImport`

Dynamic import() — Safari ≤11.0 / Edge ≤18 have modules but no import().
Compile-only probe: executing the import could hit CSP script-src, so we
only check that the syntax parses.

### `detectBrowser`

UA identification — the manifest's `browsers` list is ordered
most-specific-first (Samsung Internet / Edge / Opera all claim Chrome;
every modern UA claims Safari). Result is exposed to the app as
`window.__LK_BROWSER` and to stylesheets as `data-browser` /
`data-browser-major` on <html> so engine quirks never get re-sniffed.

### `applyBrowserHints`

Applies the detected engine's quirks: datasets for CSS hooks plus the
`__LK_BROWSER` hint bag the runtime consults (webgpu:false skips a
doomed WebGPU init, lowGpu lets renderers start at reduced scale).

### `pickTier`

Picks the newest tier whose probes all pass.

### `neededPolyfills`

Collects polyfills whose guard APIs are missing, in declared order.

### `loadScript`

Injects a classic script; calls back when it has executed.

### `loadPolyfills`

Chains polyfill scripts so each executes before the next is fetched.

### `injectCss`

Appends the tier stylesheet to <head>; returns the node for upgrades.
The optional ready callback is attached BEFORE insertion — cached or
synchronous test doubles may complete immediately, and a handler added
after insertion could miss that event.

### `injectPrintCss`

Appends the extracted print sheet — `media="print"` makes it inert to
the screen cascade, so browsers fetch it at the lowest priority and it
never joins render-blocking CSSOM construction. It is positioned after
the screen sheet, matching the source order where print rules sat last.

### `CSS_GATES`

Width-class gates, evaluated widest → narrowest against
`matchMedia('(min-width:Npx)')`. The manifest's tier.css map is
cumulative — `tablet` contains base + mobile + tablet blocks — so the
FIRST matching gate names the only sheet the viewport needs; a
viewport too narrow for every gate still gets `mobile` (the minimal
file carrying base).
Gates mirror shared/build/css-classes.mjs WIDTH_CLASSES.gate.

### `pickCssName`

Picks the cumulative sheet name for the current viewport class.

### `watchCssGrowth`

Watches the gates ABOVE the served class: on an upward cross the
cumulative superset sheet is appended (cumulative files are nested
supersets, so relative order between them never matters) and, once it
is live, every still-present NARROWER link drops — no unstyled gap.
Wider links are never removed: a shrink leaves their now-inert media
blocks in place, so a re-grow needs no refetch.

### `bootCss`

Injects the viewport's cumulative sheet and arms its grow watchers.
Returns whether a screen sheet is in flight; `ready` fires once that
sheet applies or fails. The print sheet is deliberately excluded — its
media inertness must not delay the interactive boot.

### `showFallback`

Graceful notice — reached by engines that fail every tier probe
(below the es2022 floor: pre-iOS 16, legacy Edge, IE).

### `boot`

Boots the selected tier after its polyfills have executed.
