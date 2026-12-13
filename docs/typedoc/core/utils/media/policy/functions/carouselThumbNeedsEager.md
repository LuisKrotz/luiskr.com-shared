[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/media/policy](../README.md) / carouselThumbNeedsEager

```ts
function carouselThumbNeedsEager(): boolean
```

Defined in: core/utils/media/policy.ts:80

Whether carousel thumbs need the legacy eager-load workaround. WebKit
on iOS/iPadOS can leave lazy images inside transformed horizontal
strips permanently unscheduled; Chromium/Firefox honor native lazy
loading there, so they keep the network and decode work bounded to
the strip's visible neighbourhood. iPadOS desktop mode uses a
Macintosh UA, detected by the multi-touch signal already tokenized
beside the browser patterns.

## Returns

`boolean`

True only for WebKit-family iOS form factors.
