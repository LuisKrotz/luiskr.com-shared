# `core\tests\coverage\utils\gpu\divider-sheen-tails.test.js`

Coverage tail for utils/gpu/divider-sheen.ts — the

|                |                                                                 |
| -------------- | --------------------------------------------------------------- |
| **Source**     | `src/core\tests\coverage\utils\gpu\divider-sheen-tails.test.js` |
| **UX surface** | Shared primitives every surface builds on — no direct UI.       |

## Members

### `mockGpu`

Mutable GPU-mock state — the webgpu-widget mock below reads these per-call.

### `flush`

Short flush — widget mount/event steps settle within ~30ms.

### `waitUntil`

Bounded condition wait — the deferred mount crosses an IO callback, an
async artifact promise, and one rAF, so a fixed sleep is flaky when the
full core suite saturates the runner. Poll instead of stretching every
test with a worst-case timeout.

- `@param` {() => boolean} predicate Condition to wait for.
- `@param` {number} timeout Maximum wait in milliseconds.
- `@returns` {Promise<boolean>} True when the condition was observed.

### `widget`

Records the fake widget's setter calls.

### `makeWidget`

Widget harness — records the calls the binding layer forwards.
