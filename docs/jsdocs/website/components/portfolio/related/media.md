# `website\components\portfolio\related\media.ts`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/website\components\portfolio\related\media.ts`     |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `promoteRelatedCardMedia`

Copies a folded row's deferred cover URLs into their live `src`/`srcset`
slots. Closed rows render dimension-correct transparent SVGs instead of
real URLs because the browser's lazy-load margin otherwise fetches the
whole invisible accordion tail during the project route's first load.

- `@param` root Related row whose deferred media should start loading.
