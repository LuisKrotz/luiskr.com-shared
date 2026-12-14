[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/reader-hero-dims](../README.md) / readerHeroDimsOr

```ts
function readerHeroDimsOr(fallbackWidth, fallbackHeight): ReaderHeroDims
```

Defined in: core/utils/reader-hero-dims.ts:107

Reads the captured hero dimensions with a deterministic fallback. The
branch lives here so media renderers can stay declarative and tests
only need to cover the handoff contract once.

## Parameters

### fallbackWidth

`number`

Width used when no prerendered media was captured.

### fallbackHeight

`number`

Height used when no prerendered media was captured.

## Returns

[`ReaderHeroDims`](../type-aliases/ReaderHeroDims.md)

Captured dimensions or the provided fallback pair.
