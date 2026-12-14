[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/home/cardstack/media](../README.md) / isEagerCard

```ts
function isEagerCard(host, i): boolean
```

Defined in: website/components/home/cardstack/media.ts:24

Whether a card belongs to the currently visible ring neighbourhood.
Raw low indices miss the wrap-around previous card — on a fresh 0-based
deck that is the LAST item — so ring distance prioritizes active
±(EAGER_TILES−1), independent of array position.

## Parameters

### host

[`CardStack`](../../../CardStack/classes/CardStack.md)

The CardStack element.

### i

`number`

Card index inside deckItems.

## Returns

`boolean`

True when the card may start its high-quality media fetch.
