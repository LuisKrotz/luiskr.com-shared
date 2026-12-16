[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/wasm/nav-glyph](../README.md) / loadNavGlyphGlue

```ts
function loadNavGlyphGlue(): Promise<GlyphModule>
```

Defined in: core/utils/wasm/nav-glyph.ts:57

Default glue loader — probes the wasm-pack URL with HEAD first so an
absent artifact (SPA HTML fallback) rejects cleanly instead of triggering
a browser strict-MIME console error on dynamic `import()`.

## Returns

`Promise`\<`GlyphModule`\>

loaded wasm-bindgen glue module
