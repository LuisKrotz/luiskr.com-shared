[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/data/db](../README.md) / warmBootstrapProjects

```ts
function warmBootstrapProjects(locale): void
```

Defined in: core/utils/data/db.ts:136

Starts downloading the projects snapshot chunk for a locale right away.
Project data is part of the critical render path on home/project routes;
warming it beside the route chunk removes the serialized dynamic-import
hop that otherwise leaves the skeleton mounted for another network round
trip and reintroduces the content as a layout shift.

## Parameters

### locale

`string`

Locale whose projects snapshot chunk should load.

## Returns

`void`
