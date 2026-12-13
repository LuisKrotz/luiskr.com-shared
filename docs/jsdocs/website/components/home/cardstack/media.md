# `website\components\home\cardstack\media.ts`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/website\components\home\cardstack\media.ts`        |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `isEagerCard`

Whether a card belongs to the currently visible ring neighbourhood.
Raw low indices miss the wrap-around previous card — on a fresh 0-based
deck that is the LAST item — so ring distance prioritizes active
±(EAGER_TILES−1), independent of array position.

- `@param` host The CardStack element.
- `@param` i Card index inside deckItems.
- `@returns` True when the card may start its high-quality media fetch.

### `copyDeferred`

Copies one deferred attribute family into its real media attribute.
Promotion also switches the image to eager/high priority: by the time
goTo arms it the card is entering the visible ring, so it is no longer
the below-fold speculative work the initial lazy/low attrs describe.

- `@param` root Card subtree to scan.
- `@param` dataName Deferred data attribute name.
- `@param` attrName Real media attribute name.

### `primeRingMedia`

Arms the high-quality media of every card in the active circular ring.
Initial render already arms the first ring; navigation calls this before
the pose transition so incoming covers stream while the fan slides.
Deep cards keep their data attributes and remain network-free.

- `@param` host The CardStack element.

### `primeIndexMedia`

Arms the all-projects index thumbnails when the panel opens. The closed
panel is inert/offscreen but native lazy loading can still geometrically
fetch every rail image at mount, so render carries only SVG placeholders
plus deferred URLs until applyIndexState() exposes the panel. A missing
panel (empty/unrendered deck) is a no-op.

- `@param` host The CardStack element.
