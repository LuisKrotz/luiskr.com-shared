[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/tokens/media/credits](../README.md) / creditCreatorFor

```ts
function creditCreatorFor(credit): Record<string, unknown>
```

Defined in: core/tokens/media/credits.ts:114

Resolves the structured creator for a credited third-party asset — the
originating agency/collection as an Organization entity. Unmapped credits
still become an Organization under their raw credit label so a new source
never loses authorship while its licence mapping is being added.

## Parameters

### credit

`string`

Raw registry credit string (e.g. 'NASA').

## Returns

`Record`\<`string`, `unknown`\>

Schema.org Organization reference for the asset creator.
