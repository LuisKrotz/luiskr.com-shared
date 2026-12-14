# `shared\scripts\build\build-locale-pages.mjs`

Emits per-locale, per-route static index.html files into

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\build\build-locale-pages.mjs`       |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `STAR_DATA_BASE`

Mirrors SF_DATA_BASE (core/tokens/starfield/textures.ts — alias chain
makes it non-importable here) — public root of the star-field data
surface: `…/index/` registry shards, `…/deep-field.bin`, `…/<loc>/*.json` dossiers.

### `SP_PARAM_WIRES`

SP_*_PARAMS wire strings keyed by member name — resolves each
SP_CONTROL_GROUPS row `key` to its data-param value.

### `SP_ENGINE_DEFAULTS`

DEFAULT_SP_GUI composition — mirrors core/tokens/playground.ts (its
relative `.js` imports don't resolve under plain-node type stripping,
so the leaf maps are composed here in the same subsystem order).

### `starCatalogManifest`

Star-field deep-catalog manifest — record totals + per-kind shard
lists. Drives the index page's catalog section and the DataCatalog
JSON-LD so the 139,563-object registry is enumerable without WebGL.

### `llmPathsFor`

`/llm/` mirror-tree paths for a canonical page URL — thin wrapper over
route-media.mjs's llmTreePaths so emitted <link rel="alternate"> tags
and generate-llm-pages.mjs always agree on the replica location.

- `@param` {string} pageUrl absolute canonical URL (`https://luiskr.com/…`)
- `@returns` {{md: string, json: string} | null} replica paths, null on bad input

### (module scope)

The match below tolerates a legacy .boot-veil emitted inside #app by an
earlier template revision so re-runs normalize older documents back to
the clean article shape.

### `enc`

Percent-encodes a URL for markup/JSON-LD emission — bucket keys can
carry literal spaces ('brazilian leather/…', '…PARIS FASHION-WEEK…') and
non-ASCII, which break srcset candidate parsing (whitespace-separated
grammar) and RFC-3986-strict contexts (JSON-LD, sitemap locs). Mirrors
core/utils/media.ts encodeMediaUrl — that module uses @core aliases so
this standalone Node path can't import it. decodeURI-first keeps it
idempotent on already-encoded input (encodeURI escapes '%' itself).

### `dec`

Reverses enc() for manifest-key lookups — bucket keys are stored raw,
so a '%XX'-encoded URL must decode before `manifest.has`. Malformed
escapes (a '%' not followed by two hex digits) make decodeURI throw, so
those short-circuit to the raw form.

### `SCRIPTING_ENABLED_MEDIA`

Media condition matching only script-enabled browsers. A leading
`<source>` with this condition lets the crawler/no-JS fallback `<img>`
keep the real asset in the emitted HTML while a JS-enabled browser
selects a dimension-correct transparent SVG and never fetches the
parked reader mirror's media. Media Queries Level 5 defines the
`scripting` feature specifically for this scripting-state split.

### `svgDataUri`

Dimension-correct transparent SVG data URI for the scripting-enabled
`<source>` — mirrors core/utils/dom.ts svgPlaceholder(), which cannot
be imported here because that module's runtime alias graph is not
resolvable by the standalone Node builder.

- `@param` {number} w intrinsic width in px
- `@param` {number} h intrinsic height in px
- `@returns` {string} encoded SVG data URI

### `scriptingSource`

Leading picture source that redirects only script-enabled browsers to
the transparent intrinsic-size SVG. No-JS readers and non-executing
crawlers fall through to the real responsive sources and fallback img.

- `@param` {number} w intrinsic width in px
- `@param` {number} h intrinsic height in px
- `@returns` {string} picture source markup

### `DESCRIPTION_SOURCE_MAX`

Source markup needed to extract a ≤500-character description snippet.

### `toDescription`

Strips markup from a translated rich-text string and compacts it into a
meta-description-sized plain-text snippet (≤160 chars, cut at a word
boundary). Only the leading markup is parsed: descriptions never need more
than a few hundred visible characters, while docs payloads can be multi-
megabyte machine-generated reports whose full DOM would exhaust the heap.
&nbsp; entities decode to regular spaces so the tag can sit in a content
attribute.

### `SEO_TITLE_MAX`

SERP title budget — longer titles truncate in Google and trigger
search-console length warnings.

### `fitSeoMediaLabel`

Middle-ellipsizes an over-budget media label, preserving both its
subject-establishing head and distinguishing tail — documentary captions
commonly share either edge, so single-edge truncation collides titles.

### `SEO_TITLE_PROJECT_MAX`

Project-context budget inside a truncated watch title — long enough
to keep portfolio names recognizable while preserving most of the SERP
budget for the unique asset caption.

### `mediaLabelWithoutProject`

Removes a redundant project-name prefix from a long media caption
before truncation — CMS captions often repeat the project title,
spending the SERP budget twice and hiding distinguishing words.

### `mediaTitleOf`

Media watch-page title — asset first (the query intent), project second,
brand last only when the complete title fits. The previous brand-first
composition spent the SERP budget before the unique asset name and pushed
long captions well past Google's truncation threshold.

### `personEntity`

Person entity — build-time twin of core/utils/schema.ts
generatePersonSchema(); author/publisher/uploader/creator refs across
every emitted entity resolve to this single #person node.

### `PERSON_REF`

Cross-reference to the site's Person entity — author/uploader/creator all resolve to `#person`.

### `ORG_REF`

Cross-reference to the site's Organization entity — Article/WebSite publishers resolve to `#organization` so Google News reads a publisher org.

### `breadcrumbEntity`

Ordered crumbs → BreadcrumbList entity (positions are 1-based per spec).

### `videoEntity`

VideoObject for one media descriptor — mp4 contentUrl + poster thumb
and eligibility flags. `date` carries the project's git-derived
publication stamp as uploadDate — the required field Google's video
enhancement report gates on. Unknown durations and player URLs stay
absent instead of being fabricated from build time or a placeholder.

### (module scope)

Recursively yields every sections node that carries a `src`.

### `COMPRESS_BATCH_SIZE`

Maximum uncompressed page payloads held before a parallel compression
batch drains. The fan-out can emit tens of thousands of documents;
unbounded buffering of every payload exceeds the default V8 heap.

### `COMPRESS_BATCH_BYTES`

Maximum uncompressed bytes held before a compression batch drains.

### `compressedBatchCount`

Compression count completed in batches before the final drain.

### `writesSinceCompressDrain`

Queued writes since the most recent compression batch.

### `bytesSinceCompressDrain`

Approximate uncompressed bytes queued since the most recent batch.

### `drainCompressionBatch`

Drains one bounded compression batch.

- `@returns` {Promise<void>} resolves when the queued siblings are written

### `writeCompressed`

Brotli + gzip siblings next to each emitted index.html (Firebase serves
them). The plain file lands synchronously; compressed siblings go through
the shared queue. Count-and-byte bounded batches keep compression parallel
without retaining either many payloads or a few generated multi-megabyte
documents at once. This helper deliberately stays synchronous: holding the
HTML string across an await would duplicate the queue's buffer retention in
the async continuation.

- `@param` {string} file absolute output path
- `@param` {string} html document body
- `@returns` {boolean} true when the caller should await drainCompressionBatch()

### `LCP_THUMB_MAX`

Largest fetched thumb payload worth inlining as a data URI. The old
16 KB cap assumed the veil image shared the preloaded hero's fetch —
it doesn't (the veil binds the smallest proven variant, a different
object), so on media-heavy routes the thumb queues behind megabytes
of boot-graph media and the simulated LCP lands at ~8 s even though
the request is discoverable and high-priority. Inlining keeps the
candidate at zero network wait; ~96 KB pays ~+0.4 s on the HTML
fetch to buy back ~6 s of LCP under simulated 4G.

### `LCP_THUMB_MIN`

Smallest fetched payload trusted to keep its LCP candidacy at
near-full-viewport coverage. Paint-timing drops viewport-dominating
images with too few bytes behind the painted area (measured live: an
846-byte webp never produced a candidate at 80–99% coverage while an
~8KB payload still reported at 99%), so prefetchLcpThumbs() walks the
variant ladder until a payload clears this floor — only those LQIPs
get the 96%-coverage box that out-sizes every mounted hero media.

### `SCALED_POSTER_MIN_WIDTH`

Minimum intrinsic video width (px) for the `-scaledown-2x` poster to be
the runtime pick on a ≤768px viewport. The runtime rule is
`box × dpr ≤ mediaWidth / 2` (prefersScaledVideo): a 3072px source at
the widest mobile box (768 × 2dpr) exactly halves, so anything wider is
guaranteed scaled on mobile while narrower videos keep the full poster —
emitting the scaled source/preload for them warms a URL the <video>
never requests.

### `LCP_THUMBS`

Resolved media URL → `{ src, url, bytes }` LQIP record for the
injected early-LCP image — `src` is the data URI when the fetched
variant fit the inline cap (else null), `url` is the resolved variant
for the URL fallback, `bytes` drives the 70%-vs-96% coverage tier
(LCP_THUMB_MIN). `null` entries mean every candidate failed or was
oversized. localize() stays synchronous so the map is populated by
prefetchLcpThumbs() ahead of each emit batch; URLs repeat across 15
locales so the cache collapses the network work to one fetch chain
per unique asset.

### `lcpManifest`

Last bucket manifest handed to prefetchLcpThumbs() — localize() runs
after it in every build path, so stashing the set here keeps the
localize signature unchanged while still letting the veil <img> bind
the smallest proven variant via lcpThumbUrlOf.

### `runtimeCoverPreloads`

Resolves the runtime cover preload pair behind one parked best-quality
cover URL. Static crawl markup deliberately points at the uncompressed
original for indexing, but the mounted cardstack paints its manifest-
proven kodak LQIP first — that light layer is the LCP candidate while
the expensive ladder stays hidden behind it. Preloading the crawler URL
or a high-quality rung measured as an unused/unmatched fetch. The
returned URLs mirror coverVariants()/render.tsx against the same bucket
manifest, so the hint warms the bytes the browser really selects for
the visible thumb. Null means the input is not a CDN jpg cover and the
historic static URL should be kept.

- `@param` {string} bestSrc Parked markup's best-quality cover URL (jpg or proven webp).
- `@returns` {{desktop:string,mobile:string}|null} Runtime-selected preload URLs.

### `mediaFigureOf`

First parked <figure> that carries paintable media — link-only
attachment figures (a bare <a> + figcaption) are skipped so LCP
detection binds the figure the browser will actually paint.

### `lcpImageOf`

The painted-under-veil article's early LCP media — first media figure's
<source srcset> (what the browser actually selects), then <img src>,
then a <video> poster — falling back to the route's hero for pages
whose emitter puts no media first. Link-only figures (bare <a> video
attachments with a figcaption) carry no paintable media and are skipped.

### `lcpThumbCandidatesOf`

Streams a resolved CDN media URL's sibling variants smallest-first —
the q3 kodak blur pass for images (mobile derivative first), the
-scaledown-4x poster frame for video. Manifest membership decides;
the generator yields only proven keys so prefetchLcpThumbs() can keep
climbing when the smallest payload is too small to survive Chrome's
viewport-entropy LCP check. Non-CDN URLs yield the URL unchanged.

### `lcpThumbUrlOf`

Maps a resolved CDN media URL to its smallest proven sibling variant —
the generator's first yield; the original URL when nothing is listed.

### (module scope)

Downloads each URL's smallest _entropy-qualified_ variant into
LCP_THUMBS. The ladder yields variants smallest-first; a payload
below LCP_THUMB_MIN can't hold an LCP candidacy at 96% coverage, so
the walk keeps climbing — the first ≥MIN payload wins, otherwise the
largest undersized fetch is kept as a last resort (still eligible at
the 70% box). Payloads over LCP_THUMB_MAX stay URL-bound. Failed
candidates are skipped; all-failed caches `null` so localize() falls
back to the ladder's smallest URL or no LQIP. Mirrors
prefetchStarMediaDims(): build-time fetches, silent failures.

- `@param` {Iterable<string>} urls - resolved media URLs (CDN or not)
- `@param` {Set<string>|null} manifest - bucket listing for variant checks

### `localize`

Rewrites the English shell into a localized document.

- `@param` {string} html - post-loader dist/index.html source
- `@param` {object} o
- `@param` {string} o.bcpLang - BCP-47 tag for <html lang> + og:locale alt
- `@param` {string} o.ogLocale - og:locale value (xx_YY)
- `@param` {string} o.title - document + social title
- `@param` {string} o.description - meta description text
- `@param` {string} o.url - this page's absolute URL
- `@param` {string} [o.canonicalUrl] - canonical/og:url override for alias pages
- `@param` {Array<{bcp:string,url:string}>} o.alternates - hreflang rows
- `@param` {string} [o.image] - route-specific share image (project cover /
- `@param` {Array<string>} [o.extraImages] - additional og:image candidates
- `@param` {{w:number,h:number}} [o.imageDims] - intrinsic dims of `image`;
- `@param` {string} [o.keywords] - localized comma-joined search themes for
- `@param` {string} [o.ogType] - og:type override ('article', 'video.other',
- `@param` {{published?:string,modified?:string,section?:string,tags?:string[]}} [o.articleMeta]
- `@param` {{url:string,type?:string,width?:number|string,height?:number|string}} [o.videoMeta]
- `@param` {{firstName:string,lastName:string,username:string}} [o.profileMeta]
- `@param` {string} [o.feedUrl] - absolute RSS feed URL for this locale —
- `@param` {boolean} [o.noLcp] - the route's media (heavyweight CDN
- `@param` {Array<object>} [o.entities] - extra JSON-LD entities appended to
- `@param` {string} [o.content] - prerendered body markup injected into
- `@param` {{title:string,msg:string}} [o.loader] - per-locale APP.loader copy
- `@param` {string} [o.skip] - per-locale APP.skip text for the light-DOM

### `starMediaDims`

Star-field dossier image dims cache — image URL → ` width="W" height="H"`
attribute fragment, seeded by `prefetchStarMediaDims` (dossier JSONs store
no intrinsic size, so each unique CDN image is probed once via a small
range request and shared across all 15 locales).

### `FETCH_TIMEOUT_MS`

Per-request ceiling for every build-time prefetch (translations, dims
probes, LCP thumbs). Without a signal a stalled CDN connection hangs
the whole locale pass silently — every caller already degrades
gracefully on fetch failure, so a timeout just takes the fallback.

### `TRANSLATIONS_TIMEOUT_MS`

Ceiling for the live `translations` node fetch specifically — unlike
the 64 KB dims probes this is a multi-megabyte bulk download (the
committed database.json snapshot runs ~3.8 MB across 16 locales), so
the shared probe budget is too tight on slow or throttled links and a
single stalled read used to force the stale snapshot for the whole
build. Three attempts with a fixed backoff give a transient stall two
more chances before the fallback is taken.

### `dimsAttr`

` width="W" height="H"` attribute fragment for emitted media — every
lazy <img>/<video> must carry explicit dims or Lighthouse flags the
bare tag and the pre-load box collapses to 0x0 (CLS). Missing source
metadata falls back to the runtime's own GENERIC_DIMENSIONS defaults
(the same 800×450 attr box <media-figure> declares when `size` is absent).

- `@param` {number} [w] - intrinsic width when known
- `@param` {number} [h] - intrinsic height when known

### `liveTranslations`

Live `translations` node pulled from the RTDB by prefetchTranslations().
When set, buildLocalePages emits current per-locale CMS text instead of
the committed database.json snapshot (which lags behind content edits —
the exact gap that made localized pages render English/fallback text).

### (module scope)

Fetches the live `translations` node once per build so every prerendered
page carries the per-locale text authors actually published. The fetch
retries TRANSLATIONS_ATTEMPTS times under TRANSLATIONS_TIMEOUT_MS — a
slow or throttled link gets retries, not an instant snapshot fallback —
and logs verbosely (url, per-attempt elapsed, locale list, payload
size). Total failure → warn once and keep the database.json snapshot.

### (module scope)

Probes every share capture once for its intrinsic dims. Failures are
silent: a missing probe emits attr-less dims, same as before.

- `@param` {string[]} urls - absolute CDN share-image URLs

### (module scope)

Fetches live translations from RTDB before prerendering — retries with
timeout per attempt, since this fetch decides whether pages carry live
CMS copy or the stale snapshot.

### `loadTranslations`

Resolves the translations map for build-time generators — the live
RTDB payload when prefetchTranslations() succeeded this run, else the
committed database.json snapshot, else an empty map (English fallbacks
only). Shared with generate-llm-pages.mjs so replicas and prerendered
pages always render the same per-locale copy.

- `@returns` {object} locale → translations map

### (module scope)

Probes every unique star-field dossier image once (64 KB range request
each) so emitted <img> tags carry real width/height attrs — the
lazy-media CLS budget flagged the bare imgs. Failures are silent:
a missing probe falls back to the GENERIC_DIMENSIONS default box.

### (module scope)

Generates all localized pages under `distDir`. When `template` is omitted
the post-loader dist/index.html is read from disk; when provided (the
build orchestrator's in-memory copy) the localized root document is
returned so the caller can run its own compress/SW-stamp pass.

- `@param` {string} distDir - absolute dist path
- `@param` {string} [template] - shell HTML; defaults to dist/index.html on disk
- `@returns` {{html: string, written: number, locales: number}} localized root html + counts

### `t`

Per-locale lookup with English fallback (mirrors runtime appText).

### `loaderCopyFor`

Per-locale APP.loader copy for the statically-emitted intro-loader
veil — title + first stage line (mirrors runtime loaderCopy).

### `skipCopyFor`

Per-locale APP.skip text for the light-DOM skip link.

### `firstPara`

Recursively flattens paragraph strings inside a nested sections payload —
the meta compactor applies the SERP budget after aggregation, so short
lead paragraphs no longer produce thin descriptions.

### `projectEntities`

Full rich-media graph for one project page — Article + media
ItemList (entries deep-link to the emitted /portfolio/<p>/<media>
URLs; the SPA serves every labelled media slug). Parent project
pages deliberately declare no VideoObject because they are mixed-media
case studies, not watch pages; only media deep links carry video
markup. Mirrors runtime generateProjectSchema.

### `projectImageOf`

Cover share-image for a project — uncompressed jpg or video poster.

### `homeEntities`

Carousel ItemList for locale home pages — portfolio tiles → covers.

### `awardEntities`

Awards/mentions ItemList — mirrors runtime emitHomeJsonLd so the
static graph carries the same carousel semantics as the rendered
<mentions-deck> strip. `url` is the outbound award link (PDF or
press page), `image` the CDN badge thumbnail, `name` the visible
"date: title" text and `description` the hidden longdesc.

### `richParagraphs`

Authored rich-text array → <p> markup (trusted CMS html).

### `LEAF_SKIP`

Every authored leaf string under a CMS node → <p> markup (trusted CMS
html). Experience pages carry their copy as UI labels rather than a
single description field — walking the whole object guarantees none of
the authored text is left JavaScript-only. `skip` drops keys already
rendered as headings. The share-vocabulary keys (searchThemes,
shareGallery, shareCapture) feed the gallery section + keywords
surfaces instead — emitting them as bare paragraphs would read as
keyword stuffing.

### `contactBlock`

Contact block — channel links + legal links from components.contact.

### `mediaFigure`

One media item as crawlable markup — the figure's <img> carries the
best-quality source itself (uncompressed pass preferred) so crawlers
and no-JS viewers index the full-resolution asset, not the thumb;
the caption links to the same source as a first-class crawl target.
`deepHref` wraps the media in the /portfolio/<p>/<media> deep link.

### `mediaWatchFigure`

Watch-page figure for a media deep link — on the asset's own
/portfolio/<p>/<media> URL the media IS the page's main content, so
video items emit a real playable <video controls> (mp4 source +
poster still), not the inert poster <img> the parked project
figures carry. One player per page is exactly the watch-page
contract Google's video indexing requires; stills keep
mediaFigure's <img> markup.

### `cardTile`

One portfolio card as crawlable markup — cover figure, title, and
the description the app reveals on hover/expand. Reader mode and
crawlers cannot trigger the hover, so the desc is emitted inline.

### `relatedContent`

Related-projects footer — the crawlable mirror of the app's
<portfolio-related> strip. Mirrors related/match.ts: the related
node's {link,page,featured} rows join home.portfoliolist (the
image/description join table) via normalized link/image/label
matching. Card descriptions ride along even though the app only
reveals them on hover — reader mode can't hover, so the content
must already be in the emitted markup.

- `@param` {string} loc - locale code

### `homeContent`

Home page content — about bio + mentions + portfolio mosaic + contact.

### `legalContent`

Legal page content — title + every authored section.

### `projectContent`

Project interna — title, hero cover, all section text + every figure.

### `mediaContent`

Media-modal deep link — the asset's own watch page: its label as
the <h1>, the playable/paintable figure as the page's main content,
then the back-link into the parent project for context. The media
leads so the rendered page reads as single-asset-first — Google's
video watch-page contract — not as a project page with a modal.

### `earthContent`

Earth Playground page — title + authored copy + the full control
surface as structured markup. The panel is a WebGL canvas at
runtime, so this static mirror (every control group's localized
label, resolved data-param, input kind, range geometry and
effective default, expanded from SP_CONTROL_GROUPS — the same
schema the runtime panel consumes) is what crawlers/agents read;
the engine's DEFAULT_SP_GUI start state follows as a nested
definition list so the whole tunable scene is in the DOM.

### `nextShareImage`

Next shuffled share pick — wraps so every capture gets card turns.

### `nextStarShareImage`

Next shuffled star share pick — wraps so every capture gets card turns.

### `shareDimsAttr`

` width="W" height="H"` for a share URL — probed dims or the generic box.

### `epThemesOf`

Localized search-theme list for one locale's playground page —
live RTDB wins; the committed snapshot covers nodes RTDB has not
been re-uploaded for yet (mirrors pageThemesOf's fallback so
keywords/captions never silently drop on live builds).

### `sfThemesOf`

Localized search-theme list for one locale's star-field page —
same live-then-snapshot contract as epThemesOf.

### `sfBodyShareFields`

Search-theme keywords for a star body page — the body's own
name/kind lead the locale's star-field theme list so each dossier
ranks for its object, not only the experiment's generic terms.
`image` binds the dossier's first gallery asset as og:image +
primaryImageOfPage so each body card-crawls with its own media,
not the generic share tile.

### `starBodyMediaEntities`

ImageObject + VideoObject entities for one body dossier's
credited gallery — the same assets the parked article renders,
declared so image/video searches bind the dossier page itself as
the watch/image host (credits ride creditText; NASA/ESA assets
never claim the portfolio's license). The dossier's first image
doubles as the video thumbnail when no explicit poster is supplied.
Unknown upload dates and durations are intentionally omitted.

### `pageThemesOf`

Localized search-theme list for one CMS page node — every page
carries `searchThemes` (patch-all-pages-search-themes.js), the
array form the <meta name="keywords"> tag, the WebPage JSON-LD
`keywords` property and sitemap image captions all read. Live
translations win; the committed snapshot covers nodes RTDB has
not been re-uploaded for yet.

### `pageKeywords`

Comma-joined page keywords — undefined when the node has no list.

### `projectKeywords`

Comma-joined project keywords — the locale's project searchThemes
with the snapshot/English lists as fallback when the locale has
none.

### `shareGallerySection`

Parked-article gallery — every share capture as crawlable markup so
image search indexes the whole set off the page itself (the sitemap
image tags + JSON-LD ItemList mirror it). Anchored + captioned like
mediaFigure so each capture is also a first-class crawl target.

### `starShareGallerySection`

Star-field parked-article gallery — every star share capture as
crawlable markup so image search indexes the whole set off the index
page itself (the sitemap image tags + JSON-LD ItemList mirror it).
Anchored + captioned like mediaFigure so each capture is also a
first-class crawl target.

### `earthShareEntities`

ImageObject ItemList for the whole share set — every capture becomes
a named, captioned, language-tagged entity carrying the locale's
earth-image search themes, so image search in every language links
the renders to the portfolio. The deck pick is marked
representativeOfPage.

### `starShareEntities`

ImageObject ItemList for the whole star share set — every capture
becomes a named, captioned, language-tagged entity carrying the
locale's star-image search themes, so star/space image searches in
every language link the renders to the portfolio. The deck pick is
marked representativeOfPage.

### `licenseUrlOf`

Localized license-page URL — ImageObject/VideoObject
license + acquireLicensePage target so Google Images flags the
share captures as licensable and lands the click on the locale's
own legal page (mirrors schema.ts's licenseUrlFor).

### `mediaProvenanceOf`

Provenance field bag for one media entity — mirrors
core/utils/schema.ts mediaProvenanceFor: site-owned assets point
license/acquireLicensePage at the locale's legal page under the
owner copyright notice; credited third-party assets (star-field
dossier media) point at the SOURCE's terms page with the raw
credit as the notice, so the site's MPL grant never covers
NASA/ESA imagery.

### `searchContent`

Search page — a crawlable link surface: the static routes plus every
portfolio project, ending at the machine-readable search index so
agents can reach the full ~1.4k-entry catalog per locale.

### `sitemapContent`

Sitemap page — the full cross-locale link index (every page in
every language) as the prerendered DOM mirror of the runtime
<view-sitemap> tree: crawlers + reader mode read the same links
without running JavaScript.

### `animationsContent`

Animations-reference hub — title + intro + every animation record's
alt/longdesc as a definition list. The static mirror of the runtime
<view-animations> listing: crawlers, AI agents and reader mode read the
same components.animations records without running JavaScript.

### `readStarBody`

Star-field body dossier JSON — locale file with English fallback.

### `starBodyContent`

Star-field body page — dossier text, facts table, credited media.

### `STAR_KIND_ORDER`

Star-field body kinds in index order — voyage-from-home ordering;
any kind absent here still emits, appended after the ordered ones.

### `starIndexContent`

Star-field index — description plus the full localized body catalog
grouped by kind: every object is a real <h3> heading with a link to
its dossier page and its localized tagline, so the whole chart is
heading-navigable and indexable without JS.

### `pageNameFromTitle`

/** Strips the `Luis Krötz | ` prefix / ` | Luis Krötz` suffix for crumb names.

### `routesFor`

Route table: relative path → title, localized description,
canonical-equivalent alternates path, optional canonical override.
`path` is the emitted file path relative to its base (en → dist/,
others → dist/langs/); en home yields '' — dist/index.html is
already written by the root pass.

### `syncFirebaseRewrites`

Regenerates the `hosting.rewrites` + `hosting.redirects` blocks in
firebase.json. Rewrites keep the public locale URLs (`/br`, `/br/sobre`,
…) serving the pages emitted under `dist/langs/<loc>/…` — destinations
are single files (no glob capture), so the table enumerates every route
the same way `routesFor` does. Redirects 301 every noncanonical alias the
router accepts — legacy project slugs (PROJECT_ALIASES incl. media deep
links), English-segment routes under a locale prefix, `/space-playground`
and `/<loc>/docs` — onto their canonical paths so crawlers consolidate
onto the sitemap surface instead of indexing alias URLs. Preserves every
non-rewrite/non-redirect hosting key and the meta/CMS/SPA-catch-all
entries declared in `STATIC_REWRITES`/`SPA_REWRITES`.

### `META_FILE_REWRITES`

`, `/portfolio/${canonical}/:splat`)

    for (const loc of VALID_LANGS) {
      if (loc === 'en') continue

      addRedirect(`/${loc}/portfolio/${alias}`, `/${loc}/portfolio/${canonical}`)
      addRedirect(`/${loc}/portfolio/${alias}/**`, `/${loc}/portfolio/${canonical}/:splat`)
    }

}

// English legacy legal segments → canonical English slugs.
addRedirect('/privacy', `/${enSlugs.privacy}`)
addRedirect('/terms', `/${enSlugs.terms}`)

// `/space-playground` → the locale's earthPlayground slug (en included).
addRedirect('/space-playground', `/${enSlugs.earthPlayground}`)

for (const loc of VALID_LANGS) {
if (loc === 'en') continue

    const slugs = LANG_SLUGS[loc] || {}

    // English-segment + legacy legal aliases under the locale prefix.
    for (const [aliases, key] of [
      [['privacy', 'privacy-policy'], 'privacy'],
      [['gdpr'], 'gdpr'],
      [['terms', 'terms-of-use'], 'terms'],
      [['license'], 'license'],
      [['about'], 'about'],
      [['contact'], 'contact'],
    ]) {
      for (const alias of aliases) {
        addRedirect(`/${loc}/${alias}`, `/${loc}/${slugs[key] || enSlugs[key]}`)
      }
    }

    // English-segment experience aliases → localized canonical slugs.
    for (const alias of ['earth-playground', 'space-playground']) {
      addRedirect(`/${loc}/${alias}`, `/${loc}/${slugs.earthPlayground || enSlugs.earthPlayground}`)
    }

    const sfTarget = `/${loc}/${slugs.starField || enSlugs.starField}`

    addRedirect(`/${loc}/star-field-experiment`, sfTarget)
    addRedirect(`/${loc}/star-field-experiment/**`, `${sfTarget}/:splat`)

    // English-segment animations + sitemap aliases → localized
    // canonical slugs.
    addRedirect(
      `/${loc}/${enSlugs.animations}`,
      `/${loc}/${slugs.animations || enSlugs.animations}`
    )

    addRedirect(`/${loc}/${enSlugs.sitemap}`, `/${loc}/${slugs.sitemap || enSlugs.sitemap}`)

    // Docs are English-only — a locale-prefixed docs URL canonicalizes to
    // the unprefixed route, so it redirects rather than rendering.
    addRedirect(`/${loc}/docs`, '/docs')
    addRedirect(`/${loc}/docs/**`, '/docs/:splat')

}

cfg.hosting.redirects = redirects

withFsRetry(() => fs.writeFileSync(firebasePath, `${JSON.stringify(cfg, null, 2)}\n`))
}

/** Rewrites that sit before the locale table — meta files moved into
public/meta/ keep their root URLs through these entries. Per-locale
sitemap files and localized agent-readable files (robots/urllist/llms/
ai-catalog under /meta/<loc>/) keep their `/<loc>/<file>` URLs.

### `SPA_REWRITES`

CMS + SPA catch-all — always last.
