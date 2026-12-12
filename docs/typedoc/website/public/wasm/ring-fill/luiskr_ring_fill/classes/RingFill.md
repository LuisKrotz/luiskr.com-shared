[**luiskr.com**](../../../../../../README.md)

---

[luiskr.com](../../../../../../README.md) / [website/public/wasm/ring-fill/luiskr\_ring\_fill](../README.md) / RingFill

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:7

Public wasm surface — one ring-fill canvas per results list.

## Constructors

### Constructor

```ts
new RingFill(): RingFill;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:28

`RingFill::new` — un-initialized widget; `init` must follow.

#### Returns

`RingFill`

## Methods

### free()

```ts
free(): void;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:8

#### Returns

`void`

---

### \[dispose\]()

```ts
dispose: void;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:9

#### Returns

`void`

---

### frame()

```ts
frame(delta_seconds): boolean;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:16

`frame` — advance the clock, repack, draw all tiles.

#### Parameters

##### delta\_seconds

`number`

Frame delta in seconds.

#### Returns

`boolean`

false once the surface is stale/lost.

---

### init()

```ts
init(canvas, device): void;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:24

`init` — device + pipeline + the initial bind group.

#### Parameters

##### canvas

`HTMLCanvasElement`

The overlay canvas (positioned over the list).

##### device

`GPUDevice`

The shared GPUDevice (one per page, from the JS bridge).

#### Returns

`void`

Ok on a live surface, Err(JsValue) on failure.

---

### resize()

```ts
resize(width, height): void;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:34

`resize` — device px — the `resolution_dev` uniform.

#### Parameters

##### width

`number`

##### height

`number`

Backing size in device pixels.

#### Returns

`void`

---

### set\_colors()

```ts
set_colors(
   track_red,
   track_green,
   track_blue,
   track_alpha,
   fill_red,
   fill_green,
   fill_blue,
   fill_alpha,
   head_red,
   head_green,
   head_blue,
   head_alpha,
   hairline_half
): void;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:47

`set_colors` — push the live theme colors (computed style read
once per theme flip — the shader never sees CSS vars).

#### Parameters

##### track\_red

`number`

##### track\_green

`number`

##### track\_blue

`number`

##### track\_alpha

`number`

Track ring rgba 0-1.

##### fill\_red

`number`

##### fill\_green

`number`

##### fill\_blue

`number`

##### fill\_alpha

`number`

Progress arc rgba 0-1.

##### head\_red

`number`

##### head\_green

`number`

##### head\_blue

`number`

##### head\_alpha

`number`

Arc-tip dot rgba 0-1.

##### hairline\_half

`number`

Hairline half-width in device px.

#### Returns

`void`

---

### set\_size()

```ts
set_size(_width, _height): void;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:67

`set_size` — CSS px (contract parity; unused — device px only).

#### Parameters

##### \_width

`number`

##### \_height

`number`

CSS size — unused.

#### Returns

`void`

---

### set\_tiles()

```ts
set_tiles(values): number;
```

Defined in: website/public/wasm/ring-fill/luiskr\_ring\_fill.d.ts:75

`set_tiles` — upload the per-button sheet (8 f32s per tile — see
module doc). Recreates the storage buffer on growth, rebinds.

#### Parameters

##### values

`Float32Array`

The flat f32 sheet (len = tiles·8).

#### Returns

`number`

The tile count adopted (0 on malformed input).
