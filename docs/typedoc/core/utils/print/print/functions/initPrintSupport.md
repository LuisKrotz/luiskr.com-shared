[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/print/print](../README.md) / initPrintSupport

```ts
function initPrintSupport(): void
```

Defined in: core/utils/print/print.ts:3154

Installs the print hooks once: the native before/afterprint pair plus the
matchMedia('print') change channel — some engines skip the events but
always flip the media query, so both paths feed the same enter/exit.
Installing hooks must not fetch the multi-MB media inventory: the boot
schedules that inventory after window load and the gated print path
awaits it explicitly before upgrading sources.

## Returns

`void`
