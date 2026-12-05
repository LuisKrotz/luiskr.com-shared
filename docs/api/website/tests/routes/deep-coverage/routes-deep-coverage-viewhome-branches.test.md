# `website\tests\routes\deep-coverage\routes-deep-coverage-viewhome-branches.test.js`

Split from routes-deep-coverage.test.js — covers the "ViewHome branches" describe.

|                |                                                                                         |
| -------------- | --------------------------------------------------------------------------------------- |
| **Source**     | `src/website\tests\routes\deep-coverage\routes-deep-coverage-viewhome-branches.test.js` |
| **UX surface** | Boot surfaces: what the user sees first on each bundle.                                 |

## Members

### `flush`

Timer flush — view-branch renders settle within a tick or two.

### `waitForMockCall`

Polls a mock until a deferred browser callback has had time to run under parallel load.

### `origFetch`

Saved globalThis.fetch — the mock is installed per test, restored after.

### `cleanups`

Disposers the tests register — afterEach runs each to undo mounts.
