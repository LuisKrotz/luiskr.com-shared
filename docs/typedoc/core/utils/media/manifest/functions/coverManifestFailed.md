[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/media/manifest](../README.md) / coverManifestFailed

```ts
function coverManifestFailed(): boolean
```

Defined in: core/utils/media/manifest.ts:181

Whether cover probing settled into failure. Paired with
`coverManifestReady()` it lets media surfaces distinguish "still
unknown" from "no manifest can arrive, so the original is the only
renderable asset".

## Returns

`boolean`

true once the covers-only or full-inventory request rejected.
