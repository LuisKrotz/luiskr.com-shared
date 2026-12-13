[**luiskr.com**](../../../../README.md)

---

[luiskr.com](../../../../README.md) / [shared/src/main](../README.md) / bootPromise

```ts
const bootPromise: Promise<void>
```

Defined in: shared/src/main.ts:315

Boot promise — resolves once the full start sequence (Safari lazy chunk,
router init, mount/retry arming) has run. `allSettled` keeps a warm-chain
rejection from settling the boot early while the mount path still owns a
pending idle import; the first rejection is then rethrown so failure
semantics stay unchanged. Tests await this so async boot work never
continues past a test boundary into a torn-down registry.
