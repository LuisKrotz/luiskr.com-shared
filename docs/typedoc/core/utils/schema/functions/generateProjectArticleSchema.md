[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/schema](../README.md) / generateProjectArticleSchema

```ts
function generateProjectArticleSchema(
  project,
  slug,
  locale?,
  omitCoverVideo?
): Record<string, unknown>[]
```

Defined in: core/utils/schema.ts:374

Generates a NewsArticle and cover VideoObject graph for a project
detail page. The NewsArticle `image` carries the real CDN asset — the
full uncompressed mozjpg for image covers, the video poster for video
covers — since the hypothetical aspect-ratio variants (-16x9/-4x3/
-1x1) never existed on the bucket and 404'd for crawlers. The
NewsArticle type plus the git-derived `date`/`modified` stamps on the
project node are what Google News and Discover index off; legacy
nodes without stamps stay undated rather than inventing one.

## Parameters

### project

`ProjectSchemaSource` \| `null`

Project translation data

### slug

`string`

Project URL slug

### locale?

`string` = `LOCALES.EN`

Page locale (defaults to LOCALES.EN)

### omitCoverVideo?

`boolean` = `false`

Skip the cover VideoObject (deep-link watch
pages declare only their own media entity)

## Returns

`Record`\<`string`, `unknown`\>[]

Array of Schema.org entities
