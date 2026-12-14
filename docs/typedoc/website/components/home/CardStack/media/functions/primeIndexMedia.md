[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/home/cardstack/media](../README.md) / primeIndexMedia

```ts
function primeIndexMedia(host): void
```

Defined in: website/components/home/cardstack/media.ts:83

Arms the all-projects index thumbnails when the panel opens. The closed
panel is inert/offscreen but native lazy loading can still geometrically
fetch every rail image at mount, so render carries only SVG placeholders
plus deferred URLs until applyIndexState() exposes the panel. A missing
panel (empty/unrendered deck) is a no-op.

## Parameters

### host

[`CardStack`](../../../CardStack/classes/CardStack.md)

The CardStack element.

## Returns

`void`
