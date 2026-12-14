[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/string](../README.md) / fitSeoText

```ts
function fitSeoText(text, max): string
```

Defined in: core/utils/string.ts:117

Cuts plain text at a word boundary inside `max`, adding an ellipsis only
when characters were dropped.

## Parameters

### text

`string`

Text to fit.

### max

`number`

Character budget.

## Returns

`string`

Text no longer than `max`.
