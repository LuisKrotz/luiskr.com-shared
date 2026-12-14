[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/portfolio/related/media](../README.md) / promoteRelatedCardMedia

```ts
function promoteRelatedCardMedia(root): void
```

Defined in: website/components/portfolio/related/media.ts:17

Copies a folded row's deferred cover URLs into their live `src`/`srcset`
slots. Closed rows render dimension-correct transparent SVGs instead of
real URLs because the browser's lazy-load margin otherwise fetches the
whole invisible accordion tail during the project route's first load.

## Parameters

### root

`Element`

Related row whose deferred media should start loading.

## Returns

`void`
