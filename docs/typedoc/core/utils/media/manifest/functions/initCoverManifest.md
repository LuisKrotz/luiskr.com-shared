[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/media/manifest](../README.md) / initCoverManifest

```ts
function initCoverManifest(): Promise<void>
```

Defined in: core/utils/media/manifest.ts:113

Fetches the covers-only key manifest once. This probe is deliberately
tiny enough to sit on the cardstack critical path: the full bucket
inventory is multi-MB and stays idle-deferred, but without derivative
knowledge the first visible cover either waits for that inventory or
falls back to a multi-MB original. Once the full inventory exists this
becomes a no-op because it already contains every cover key.

## Returns

`Promise`\<`void`\>
