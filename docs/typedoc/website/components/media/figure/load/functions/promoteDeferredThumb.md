[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/media/figure/load](../README.md) / promoteDeferredThumb

```ts
function promoteDeferredThumb(fig): void
```

Defined in: website/components/media/figure/load.ts:302

Promotes a viewport-gated thumb from its transparent intrinsic SVG to the
real CDN URL carried in `data-src`. The observer owns the timing; once
promoted, the attribute leaves so repeated print/load paths can't restart
or downgrade the same request.

## Parameters

### fig

[`MediaFigure`](../../../MediaFigure/classes/MediaFigure.md)

Media figure whose thumb layer may be deferred.

## Returns

`void`
