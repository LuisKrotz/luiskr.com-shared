[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [website/views/project/carousels](../README.md) / configureProjectCarousel

```ts
function configureProjectCarousel(view, c, items): void
```

Defined in: website/views/project/carousels.ts:105

Pushes one section row into a carousel/mosaic element. Shared by the
render-time eager preconfiguration and the post-mount binder so both use
identical scaling, folder, and forceActive semantics.

## Parameters

### view

[`ViewProject`](../../Project/classes/ViewProject.md)

Project view owning translations and grouping rules.

### c

[`CustomCarouselElement`](../../types/interfaces/CustomCarouselElement.md)

Target media element.

### items

[`ProjectMediaItem`](../../types/interfaces/ProjectMediaItem.md)[]

CMS media rows for the element.

## Returns

`void`
