[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/home/cardstack/autoplay](../README.md) / syncAutoHold

```ts
function syncAutoHold(host): void
```

Defined in: website/components/home/cardstack/autoplay.ts:71

Combines the three independent hold causes (offscreen IO, hidden tab,
open page overlay) so releasing one cause never unfreezes autoplay or
card burns while another hold cause is still active.

## Parameters

### host

[`CardStack`](../../../CardStack/classes/CardStack.md)

The CardStack element.

## Returns

`void`
