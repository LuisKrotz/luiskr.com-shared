[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [website/views/project/carousels](../README.md) / carouselItemsForViewport

```ts
function carouselItemsForViewport(view, items): ProjectMediaItem[]
```

Defined in: website/views/project/carousels.ts:78

Resolves the exact item array one media element should receive at the
current viewport. Desktop carousel rows downscale through the display
ladder once per source row; mosaic rows and narrow viewports keep the
CMS array untouched.

## Parameters

### view

[`ViewProject`](../../Project/classes/ViewProject.md)

Project view owning the viewport-dependent grouping rules.

### items

[`ProjectMediaItem`](../../types/interfaces/ProjectMediaItem.md)[]

CMS media rows for one carousel/mosaic.

## Returns

[`ProjectMediaItem`](../../types/interfaces/ProjectMediaItem.md)[]

The original row array or its cached scaled counterpart.
