[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/home/cardstack/autoplay](../README.md) / applyAutoChrome

```ts
function applyAutoChrome(host): void
```

Defined in: website/components/home/cardstack/autoplay.ts:33

Publishes the countdown state to the DOM: the section's --auto /
--auto-paused / --auto-lap modifiers drive the SVG border light's
visibility, freeze, and lap-rollover restart, --card-stack-timer-delay
syncs the CSS stroke animation with the banked clock on arm/resume/lap
edges (zero per-frame JS writes), and the transport button's --armed
class + aria-label swap the pause-bars/play-triangle glyph.

## Parameters

### host

[`CardStack`](../../../CardStack/classes/CardStack.md)

The CardStack element.

## Returns

`void`
