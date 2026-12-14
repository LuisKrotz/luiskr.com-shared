[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [shared/src/app/boot](../README.md) / deferIdle

```ts
function deferIdle(cb): Promise<unknown>
```

Defined in: shared/src/app/boot.ts:42

Schedules non-urgent work during idle time; falls back to a short
setTimeout on engines without requestIdleCallback. Evaluated per call
so the probe always reflects the live environment.

## Parameters

### cb

() => `unknown`

Work to run in the idle slice.

## Returns

`Promise`\<`unknown`\>

Promise settling with the callback's completion.
