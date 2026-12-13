[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/data/db](../README.md) / warmBootstrapProjects

```ts
function warmBootstrapProjects(locale): void
```

Defined in: core/utils/data/db.ts:138

Starts downloading the projects snapshot chunk for a locale right away.
Project data is part of the critical render path on project routes;
warming it beside the route chunk removes the serialized dynamic-import
hop that otherwise leaves the skeleton mounted for another network round
trip and reintroduces the content as a layout shift. Home paper copy
deliberately warms the same chunk only after window load.

## Parameters

### locale

`string`

Locale whose projects snapshot chunk should load.

## Returns

`void`
