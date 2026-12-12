[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/media/figure/load](../README.md) / handleThumbError

```ts
function handleThumbError(fig, event): void
```

Defined in: website/components/media/figure/load.ts:138

Recovers a failed thumb paint without ever leaving the browser's broken
image glyph visible: an unproven optimistic thumb first falls back to the
compressed full image, and a dead full image falls back to the figure's
intrinsic SVG placeholder. One-shot stage flags make the handler
idempotent — a placeholder failure cannot re-enter the error loop.

## Parameters

### fig

[`MediaFigure`](../../../MediaFigure/classes/MediaFigure.md)

Media figure owning the failed thumb.

### event

`Event`

Error event from the thumb image.

## Returns

`void`
