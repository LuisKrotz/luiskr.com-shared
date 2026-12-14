[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/utils/media/manifest](../README.md) / CoverVariants

Defined in: core/utils/media/manifest.ts:293

Manifest-gated cover URL matrix — see coverVariants().

## Properties

### src

```ts
src: string
```

Defined in: core/utils/media/manifest.ts:295

URL for the LQIP <img src> — kodak blur thumb when proven, else the original.

---

### webp

```ts
webp: string
```

Defined in: core/utils/media/manifest.ts:297

webp matching `src`, '' when not proven.

---

### mobileJpg

```ts
mobileJpg: string
```

Defined in: core/utils/media/manifest.ts:299

≤768px LQIP jpg for a media-scoped <source>, '' when not proven.

---

### mobileWebp

```ts
mobileWebp: string
```

Defined in: core/utils/media/manifest.ts:301

≤768px LQIP webp — preferred over mobileJpg when both exist.

---

### rungs

```ts
rungs: CoverRung[];
```

Defined in: core/utils/media/manifest.ts:305

Ascending display-quality rungs the high layer climbs (coverLadderStep
walks them, highest proven quality last) — empty when no LQIP
exists, since `src` is then already the original.

---

### mobileRungs

```ts
mobileRungs: CoverRung[];
```

Defined in: core/utils/media/manifest.ts:310

Ascending rungs on the 768px `{stem}-mobile` derivative ladder —
the correct climb for boxes ≤768 CSS px (the same stem grammar, so
every rung is a fraction of its full-width twin's bytes). Empty when
the manifest proves no mobile tier.
