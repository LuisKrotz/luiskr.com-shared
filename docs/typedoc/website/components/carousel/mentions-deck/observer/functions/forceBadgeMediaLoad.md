[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/carousel/mentions-deck/observer](../README.md) / forceBadgeMediaLoad

```ts
function forceBadgeMediaLoad(host, visibleOnly?): void
```

Defined in: website/components/carousel/mentions-deck/observer.ts:28

Forces already-lazy badge images through the native loader once their
cards are actually needed. Re-setting the same resolved `src` re-runs
the image update algorithm on engines that do not re-evaluate a nested
transformed lazy image when only `loading` changes (the iOS Low Power
Mode failure mode documented at the render site). The viewport path
passes `visibleOnly` so horizontally hidden strip cards stay lazy —
forcing the whole archive at the first deck intersection made every
multi-MB award bitmap compete with the initial route.

## Parameters

### host

[`MentionsDeck`](../../../MentionsDeck/classes/MentionsDeck.md)

The MentionsDeck element.

### visibleOnly?

`boolean` = `false`

Whether only horizontally visible cards may upgrade.

## Returns

`void`
