[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/components/dialogs/preferences/webgl](../README.md) / mountWebGLControls

```ts
function mountWebGLControls(host, staggered?): void
```

Defined in: website/components/dialogs/preferences/webgl.ts:210

Mounts WebGL widgets onto the freshly rendered canvases. Pass
`staggered = true` on interactive opens so contexts compile across rAF
frames after the genie entrance kicks off.

## Parameters

### host

[`PreferencesModal`](../../../PreferencesModal/classes/PreferencesModal.md)

### staggered?

`boolean` = `false`

## Returns

`void`
