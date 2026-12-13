[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/carousel/mentions-deck/observer](../README.md) / forceBadgeMediaLoad

```ts
function forceBadgeMediaLoad(host): void
```

Defined in: website/components/carousel/mentions-deck/observer.ts:21

Forces already-lazy badge images through the native loader once the deck
itself reaches the viewport edge. Re-setting the same resolved `src`
re-runs the image update algorithm on engines that do not re-evaluate a
nested transformed lazy image when only `loading` changes (the iOS Low
Power Mode failure mode documented at the render site).

## Parameters

### host

[`MentionsDeck`](../../../MentionsDeck/classes/MentionsDeck.md)

The MentionsDeck element.

## Returns

`void`
