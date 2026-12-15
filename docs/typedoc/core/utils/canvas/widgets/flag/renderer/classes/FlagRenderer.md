[**luiskr.com**](../../../../../../../README.md)

---

[luiskr.com](../../../../../../../README.md) / [core/utils/canvas/widgets/flag/renderer](../README.md) / FlagRenderer

Defined in: core/utils/canvas/widgets/flag/renderer.ts:24

One WebGL context for every flag on the page. Each FlagWebGL owns only a
2D canvas; frames are rendered on the shared GL canvas and blitted over.
Textures are decoded once per country code and shared by all instances.
The context and every texture are released when the last flag is
destroyed and recreated on demand when a flag is mounted again.

## Constructors

### Constructor

```ts
new FlagRenderer(): FlagRenderer;
```

#### Returns

`FlagRenderer`

## Properties

### gl

```ts
gl: WebGLRenderingContext | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:25

---

### canvas

```ts
canvas: HTMLCanvasElement | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:26

---

### program

```ts
program: WebGLProgram | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:27

---

### quadBuffer

```ts
quadBuffer: WebGLBuffer | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:28

---

### textures

```ts
textures: Map<string, WebGLTexture>
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:29

---

### images

```ts
images: Map<string, HTMLImageElement>
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:30

---

### bitmaps

```ts
bitmaps: Map<string, ImageBitmap>
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:32

Worker-decoded flag bitmaps (WASM pool) — preferred texImage2D source.

---

### \_bitmapPending

```ts
_bitmapPending: Set<string>
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:34

Country codes with an in-flight worker decode — dedupes kickWasmDecode.

---

### \_uploadTick

```ts
_uploadTick: number = -1
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:36

Coarse frame-bucket id for throttling cold SVG→GL uploads per frame.

---

### \_uploadsInTick

```ts
_uploadsInTick: number = 0
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:38

Number of cold texture uploads performed in `_uploadTick`.

---

### refs

```ts
refs: number = 0
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:39

---

### lost

```ts
lost: boolean = false
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:40

---

### aPos

```ts
aPos: number = 0
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:41

---

### uResolution

```ts
uResolution: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:42

---

### uTime

```ts
uTime: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:43

---

### uHover

```ts
uHover: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:44

---

### uAnimType

```ts
uAnimType: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:45

---

### uIsSplit

```ts
uIsSplit: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:46

---

### uSplitX

```ts
uSplitX: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:47

---

### uTex1

```ts
uTex1: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:48

---

### uTex2

```ts
uTex2: WebGLUniformLocation | null = null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:49

## Methods

### acquire()

```ts
acquire(): FlagRenderer | null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:53

Borrows (and lazily creates) the shared GL context.

#### Returns

`FlagRenderer` \| `null`

---

### release()

```ts
release(): void;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:71

Returns the shared context to the pool, disposing when refcount hits zero.

#### Returns

`void`

---

### \_init()

```ts
_init(): void;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:79

Creates the GL context, flag shaders and textures.

#### Returns

`void`

---

### \_dispose()

```ts
_dispose(): void;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:85

Frees GL program, textures and buffers.

#### Returns

`void`

---

### image()

```ts
image(cc): HTMLImageElement;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:96

Builds (once) and caches the flag's composited <img> for country code
cc — composite means the base flag plus any overlays (e.g. the EU
circle for split-locale flags) baked into one source image.

#### Parameters

##### cc

`string`

#### Returns

`HTMLImageElement`

---

### texture()

```ts
texture(cc): WebGLTexture | null;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:102

Builds/caches the GL texture for the flag image.

#### Parameters

##### cc

`string`

#### Returns

`WebGLTexture` \| `null`

---

### draw()

```ts
draw(flag, time): boolean;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:111

Renders one wave-shader frame for a flag (or its split pair for dual
flags like en-GB/en-US hybrids) onto the shared canvas, then blits
the result to the flag's own 2D canvas at time t.

#### Parameters

##### flag

[`FlagWebGL`](../../../flag-webgl/classes/FlagWebGL.md)

##### time

`number`

#### Returns

`boolean`

---

### \_initProgram()

```ts
_initProgram(gl): boolean;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:117

Compiles the wave vertex/fragment shaders and resolves uniform locations.

#### Parameters

##### gl

`WebGLRenderingContext`

#### Returns

`boolean`

---

### canUpload()

```ts
canUpload(tick): boolean;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:127

Returns true if a cold SVG→GL texture upload is within the current
frame's `FLAG_UPLOADS_PER_FRAME` budget, resetting the counter when
`tick` advances.

#### Parameters

##### tick

`number`

Coarse frame bucket id.

#### Returns

`boolean`

---

### noteUpload()

```ts
noteUpload(): void;
```

Defined in: core/utils/canvas/widgets/flag/renderer.ts:138

Records one cold texture upload in the active frame bucket.

#### Returns

`void`
