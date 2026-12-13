[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/media/manifest](../README.md) / onCoverManifest

```ts
function onCoverManifest(cb): () => void
```

Defined in: core/utils/media/manifest.ts:218

Fires `cb` when cover derivative knowledge lands. Full-inventory
knowledge counts as already arrived because it contains every cover
key; otherwise the covers-only probe is the signal. The returned
disposer detaches the listener during component teardown.

## Parameters

### cb

() => `void`

Re-render callback.

## Returns

Unsubscribe disposer.

() => `void`
