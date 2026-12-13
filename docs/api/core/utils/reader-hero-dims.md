# `core\utils\reader-hero-dims.ts`

Reader-to-runtime hero dimension handoff — prerendered

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\utils\reader-hero-dims.ts`                      |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### (module scope)

Intrinsic media dimensions as `[width, height]` CSS pixels.

### `positiveAttrDimension`

Parses one positive intrinsic dimension attribute. Zero marks an
absent, malformed, or unusable value without throwing on static markup
variants.

- `@param` value Raw HTML width/height attribute.
- `@returns` Positive integer dimension, or zero when absent/invalid.

### `positiveDimension`

Validates one number as a usable positive intrinsic dimension.

- `@param` value Candidate dimension.
- `@returns` True when the value is finite and greater than zero.

### `handoffWindow`

Reads the mutable window surface used for the prerender handoff. The
key lives in `READER_STRINGS` so writer and reader share one literal.

- `@returns` Window as a key/value record.

### `stampReaderHeroDims`

Captures the first paintable media figure dimensions from the parked
static article. Project pages emit their cover first; pages without
media simply leave no handoff value. Running outside a browser is a
no-op so tests and build-time evaluation can import the module safely.

- `@param` article Parked reader article before it is hoisted offscreen.
- `@param` routeSegments Locale-stripped pathname segments. Only a project

### `readerHeroDims`

Reads the captured hero dimensions, validating the tuple because the
window surface is mutable. Absent or malformed values read as no
handoff rather than poisoning layout math.

- `@returns` Positive `[width, height]` pair, or null when unavailable.

### `readerHeroDimsOr`

Reads the captured hero dimensions with a deterministic fallback. The
branch lives here so media renderers can stay declarative and tests
only need to cover the handoff contract once.

- `@param` fallbackWidth Width used when no prerendered media was captured.
- `@param` fallbackHeight Height used when no prerendered media was captured.
- `@returns` Captured dimensions or the provided fallback pair.
