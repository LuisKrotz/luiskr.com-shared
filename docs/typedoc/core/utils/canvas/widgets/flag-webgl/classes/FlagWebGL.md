[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [core/utils/canvas/widgets/flag-webgl](../README.md) / FlagWebGL

Defined in: core/utils/canvas/widgets/flag-webgl.ts:51

WebGL Flag Animator for Language Selection Buttons
Each flag has a completely unique animated kinetic effect and wave physics:

- EN (0): Star-spangled waving ripple with specular stars sparkle
- PT (1): Solar burst pulse radiating from rhombus with Southern Cross constellation twinkle
- ES (2): Warm flamenco silk wave with golden crest glow
- DE (3): Swiss cross kinetic pulse transitioning into German horizontal ribbon wave
- HRK (4): Harmonic dual-wave blending German tricolor and Brazilian tropical pulse
- CAS (5): Sol de Mayo radiant solar rays pulsing across Argentine & Uruguayan sky-blue stripes
- RIV (6): Border river ripple reflecting the Uruguayan sun into Brazilian green-gold canopy
- GN (7): Tricolor horizontal fluid wave with national seal star glow
- IT (8): Mediterranean silk flutter with delicate cloth folds
- RU (9): Northern lights aurora borealis shimmer waving across the stripes
- FR (10): Revolutionary vertical tricolor ripple with satin sheen
- TLN (11): Venetian gondola water reflection merging Italian and Brazilian tones

## Constructors

### Constructor

```ts
new FlagWebGL(canvas, langOption): FlagWebGL;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:85

#### Parameters

##### canvas

`HTMLCanvasElement`

##### langOption

\| \{
`code`: `"en"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"br"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"es"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"de"`;
`label`: `string`;
`cc`: `string`;
`cc2`: `string`;
`flag`: `string`;
\}
\| \{
`code`: `"hrk"`;
`label`: `string`;
`cc`: `string`;
`cc2`: `string`;
`flag`: `string`;
\}
\| \{
`code`: `"cas"`;
`label`: `string`;
`cc`: `string`;
`cc2`: `string`;
`flag`: `string`;
\}
\| \{
`code`: `"riv"`;
`label`: `string`;
`cc`: `string`;
`cc2`: `string`;
`flag`: `string`;
\}
\| \{
`code`: `"gn"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"it"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"ru"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"fr"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
`cc2?`: `undefined`;
\}
\| \{
`code`: `"tln"`;
`label`: `string`;
`cc`: `string`;
`cc2`: `string`;
`flag`: `string`;
\}
\| \{
`cc2?`: `undefined`;
`code`: `"gl"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
\}
\| \{
`cc2?`: `undefined`;
`code`: `"ca"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
\}
\| \{
`cc2?`: `undefined`;
`code`: `"nl"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
\}
\| \{
`cc2?`: `undefined`;
`code`: `"ga"`;
`label`: `string`;
`cc`: `string`;
`flag`: `string`;
\}

#### Returns

`FlagWebGL`

## Properties

### canvas

```ts
canvas: HTMLCanvasElement
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:52

---

### lang

```ts
lang:
  | {
  code: "en";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "br";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "es";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "de";
  label: string;
  cc: string;
  cc2: string;
  flag: string;
}
  | {
  code: "hrk";
  label: string;
  cc: string;
  cc2: string;
  flag: string;
}
  | {
  code: "cas";
  label: string;
  cc: string;
  cc2: string;
  flag: string;
}
  | {
  code: "riv";
  label: string;
  cc: string;
  cc2: string;
  flag: string;
}
  | {
  code: "gn";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "it";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "ru";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "fr";
  label: string;
  cc: string;
  flag: string;
  cc2?: undefined;
}
  | {
  code: "tln";
  label: string;
  cc: string;
  cc2: string;
  flag: string;
}
  | {
  cc2?: undefined;
  code: "gl";
  label: string;
  cc: string;
  flag: string;
}
  | {
  cc2?: undefined;
  code: "ca";
  label: string;
  cc: string;
  flag: string;
}
  | {
  cc2?: undefined;
  code: "nl";
  label: string;
  cc: string;
  flag: string;
}
  | {
  cc2?: undefined;
  code: "ga";
  label: string;
  cc: string;
  flag: string;
};
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:53

---

### height

```ts
height: number
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:54

---

### aspect1

```ts
aspect1: number
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:55

---

### aspect2

```ts
aspect2: number
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:56

---

### width

```ts
width: number
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:57

---

### isHovered

```ts
isHovered: boolean = false
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:58

---

### hoverLevel

```ts
hoverLevel: number = 0
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:59

---

### useWebGL

```ts
useWebGL: boolean = false
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:60

---

### \_paused

```ts
_paused: boolean = false
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:61

---

### animId

```ts
animId: number | null = null;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:62

---

### startTime

```ts
startTime: number
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:65

---

### ctx

```ts
ctx: CanvasRenderingContext2D | null = null;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:66

---

### renderer

```ts
renderer: FlagRenderer | null = null;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:67

---

### isLoaded

```ts
isLoaded: boolean = false
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:68

---

### onMouseEnter

```ts
onMouseEnter: (() => void) | undefined;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:69

---

### onMouseLeave

```ts
onMouseLeave: (() => void) | undefined;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:70

---

### boundTarget

```ts
boundTarget: HTMLElement | undefined
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:71

---

### \_wasm

```ts
_wasm:
  | WidgetHandle
  | null = null;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:73

Live WebGPU wasm handle — the preferred backend when it mounts.

---

### \_wasmFailed

```ts
_wasmFailed: boolean = false
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:75

Latch — a failed wasm mount never retries on this instance.

---

### \_wasmPending

```ts
_wasmPending: boolean = false
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:77

In-flight mount — restore() must not double-mount on re-entry.

---

### \_wasmT

```ts
_wasmT: number = 0
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:79

Last wasm-painted t — frame(dt) consumes deltas, not absolutes.

---

### \_lastPaint

```ts
_lastPaint: number = 0
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:81

Last painted frame timestamp — drives the ambient repaint cap.

---

### \_staggerSlot

```ts
_staggerSlot: number
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:83

Stagger slot within FLAG_STAGGER_SLOTS — spreads idle repaints across frames.

## Methods

### \_frameTick()

```ts
_frameTick(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:64

Bound per-frame tick — allocated once so the pooled re-arm never allocs.

#### Returns

`void`

---

### \_displayAspect()

```ts
_displayAspect(): number;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:131

Natural aspect ratio the flag should display at (from its source SVG).

#### Returns

`number`

---

### \_splitPoint()

```ts
_splitPoint(): number;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:141

Normalized 0–1 x where a hybrid flag's two halves meet: the first
flag's share of the combined aspect widths (aspect1/(aspect1+aspect2))
so each half keeps its natural proportions instead of stretching 50/50.

#### Returns

`number`

---

### \_resizeToNaturalAspect()

```ts
_resizeToNaturalAspect(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:147

Sizes the canvas to the flag's natural aspect ratio.

#### Returns

`void`

---

### \_getAnimType()

```ts
_getAnimType(): number;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:153

Picks the shader's animation mode (wave / gentle ripple / static).

#### Returns

`number`

---

### init()

```ts
init(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:159

Boot sequence: wasm mount → GL init → event binding → render start; fully degrades to the fallback path.

#### Returns

`void`

---

### \_tryWasm()

```ts
_tryWasm(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:188

Attempts the WebGPU wasm flag (~52KB artifact, own GPUDevice).
MANUAL drive: this class keeps its own loop + hover easing, so the
bridge only initializes the surface. On failure the shared-
renderer 2D path runs exactly as before.

#### Returns

`void`

---

### loadWasmImages()

```ts
loadWasmImages(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:236

Decodes the locale's flag SVG(s) through the wasm image-decoder
worker and uploads them as textures — the GPU→GPU bitmap path
never round-trips pixels through the main thread. Unsplit locales
bind the same bitmap twice (the shader's cheapest no-op).

#### Returns

`void`

---

### init2d()

```ts
init2d(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:289

The shared-renderer 2D boot — ran directly on no-WebGPU browsers
and after a wasm mount failure.

#### Returns

`void`

---

### purge()

```ts
purge(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:326

webglPool hook — offscreen: stops the loop and releases the shared
renderer reference so the pooled GL context can be disposed once
every flag is out of view (or destroyed).

#### Returns

`void`

---

### restore()

```ts
restore(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:349

Re-acquires the shared renderer and resumes the wave loop after a purge.

#### Returns

`void`

---

### \_triggerFallback()

```ts
_triggerFallback(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:379

Switches to the non-WebGL path (CSS class on the host / Canvas2D) — used on context loss or init failure.

#### Returns

`void`

---

### loadImages()

```ts
loadImages(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:385

Loads the flag's SVG source(s) into the texture cache.

#### Returns

`void`

---

### bindEvents()

```ts
bindEvents(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:421

Wires pointer/hover listeners that drive the widget's interactive state.

#### Returns

`void`

---

### setHover()

```ts
setHover(hovered): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:445

Updates hover state — the shader renders the hover accent when true.

#### Parameters

##### hovered

`boolean`

#### Returns

`void`

---

### setReducedMotion()

```ts
setReducedMotion(isReduced): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:455

Applies prefers-reduced-motion: swaps the animation loop for one static frame render.

#### Parameters

##### isReduced

`boolean`

#### Returns

`void`

---

### \_renderStatic()

```ts
_renderStatic(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:468

Draws a single settled frame — used under reduced motion or when the loop is stopped.

#### Returns

`void`

---

### animate()

```ts
animate(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:474

Starts the requestAnimationFrame render loop (skipped under reduced motion).

#### Returns

`void`

---

### \_renderWebGL()

```ts
_renderWebGL(now): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:480

Per-frame WebGL render: updates time/hover uniforms and draws the quad.

#### Parameters

##### now

`number`

#### Returns

`void`

---

### destroy()

```ts
destroy(): void;
```

Defined in: core/utils/canvas/widgets/flag-webgl.ts:486

Releases the context, buffers, listeners and rAF handle so the canvas can be GC'd.

#### Returns

`void`
