[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/home/cardstack/media](../README.md) / primeRingMedia

```ts
function primeRingMedia(host): void
```

Defined in: website/components/home/cardstack/media.ts:63

Arms the high-quality media of every card in the active circular ring.
Initial render already arms the first ring; navigation calls this before
the pose transition so incoming covers stream while the fan slides.
Deep cards keep their data attributes and remain network-free.

## Parameters

### host

[`CardStack`](../../../CardStack/classes/CardStack.md)

The CardStack element.

## Returns

`void`
