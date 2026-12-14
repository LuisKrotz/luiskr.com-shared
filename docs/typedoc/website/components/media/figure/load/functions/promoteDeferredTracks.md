[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/media/figure/load](../README.md) / promoteDeferredTracks

```ts
function promoteDeferredTracks(fig): void
```

Defined in: website/components/media/figure/load.ts:324

Promotes a video's deferred text tracks. Offscreen figures carry the
track URLs in `data-src` because Chromium fetches every manifested
caption/description file at mount even when the video itself has no
source and may never be reached; the viewport/playback gates copy them
into `src` only when the video can actually be consumed.

## Parameters

### fig

[`MediaFigure`](../../../MediaFigure/classes/MediaFigure.md)

Media figure whose video tracks should become live.

## Returns

`void`
