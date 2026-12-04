[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/string](../README.md) / mediaTitleFor

```ts
function mediaTitleFor(projectName, label, brand): string
```

Defined in: core/utils/string.ts:197

Builds a media watch-page title inside the SERP budget — asset first,
project second, brand last. The brand is a luxury afford only when
the complete title fits; long captions keep the project because it is
the distinguishing context. Kept in lockstep with build-time mediaTitleOf.

## Parameters

### projectName

`string`

Project display name.

### label

`string`

Media asset caption.

### brand

`string`

Site brand suffix.

## Returns

`string`

Fitted document title.
