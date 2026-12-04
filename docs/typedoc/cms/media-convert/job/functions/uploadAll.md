[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [cms/media-convert/job](../README.md) / uploadAll

```ts
function uploadAll(host): Promise<void>
```

Defined in: cms/media-convert/job.ts:49

PUTs every queued file sequentially — the dev server is single-purpose
and serial uploads keep progress (`host.uploaded`) truthful. Re-renders
after each file so the progress counter animates live.

## Parameters

### host

[`CmsMediaConverter`](../../cmsmediaconverter/classes/CmsMediaConverter.md)

The CmsMediaConverter element.

## Returns

`Promise`\<`void`\>

## Throws

Error naming the failed file when a PUT is rejected.
