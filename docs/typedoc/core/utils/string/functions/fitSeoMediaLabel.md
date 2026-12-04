[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/string](../README.md) / fitSeoMediaLabel

```ts
function fitSeoMediaLabel(text, max): string
```

Defined in: core/utils/string.ts:139

Middle-ellipsizes an over-budget media label, preserving both its
subject-establishing head and its distinguishing tail. Long documentary
captions commonly share either edge, so single-edge truncation made
distinct watch pages collide in search.

## Parameters

### text

`string`

Media caption to fit.

### max

`number`

Character budget.

## Returns

`string`

Caption no longer than `max`.
