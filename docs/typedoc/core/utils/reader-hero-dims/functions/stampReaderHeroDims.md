[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [core/utils/reader-hero-dims](../README.md) / stampReaderHeroDims

```ts
function stampReaderHeroDims(article, routeSegments): void
```

Defined in: core/utils/reader-hero-dims.ts:59

Captures the first paintable media figure dimensions from the parked
static article. Project pages emit their cover first; pages without
media simply leave no handoff value. Running outside a browser is a
no-op so tests and build-time evaluation can import the module safely.

## Parameters

### article

`HTMLElement`

Parked reader article before it is hoisted offscreen.

### routeSegments

`string`[]

Locale-stripped pathname segments. Only a project
index route qualifies: media watch pages lead with the deep-linked
asset, not the project cover, so their first figure must not seed the
hero skeleton.

## Returns

`void`
