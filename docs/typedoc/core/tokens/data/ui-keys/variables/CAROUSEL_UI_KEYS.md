[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/tokens/data/ui-keys](../README.md) / CAROUSEL\_UI\_KEYS

```ts
const CAROUSEL_UI_KEYS: Readonly<{
  CAROUSEL_PREV: 'carousel.prev'
  CAROUSEL_NEXT: 'carousel.next'
  CAROUSEL_OF: 'carousel.ofLabel'
}>
```

Defined in: core/tokens/data/ui-keys.ts:78

Frozen carousel ui key map — sole declaration site for these tokens; consumers read
members and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes
the token contract immutable at runtime.
