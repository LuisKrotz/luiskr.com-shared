[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/reader-hero-dims](../README.md) / readerHeroDims

```ts
function readerHeroDims(): ReaderHeroDims | null
```

Defined in: core/utils/reader-hero-dims.ts:87

Reads the captured hero dimensions, validating the tuple because the
window surface is mutable. Absent or malformed values read as no
handoff rather than poisoning layout math.

## Returns

[`ReaderHeroDims`](../type-aliases/ReaderHeroDims.md) \| `null`

Positive `[width, height]` pair, or null when unavailable.
