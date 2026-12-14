# `shared\scripts\test\lighthouse-parallel.mjs`

Parallel replacement for `lhci autorun`'s collect phase.

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\test\lighthouse-parallel.mjs`       |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `urls`

URL list + run count straight from lighthouserc.cjs — single source of truth.

### `chromeFlags`

Chrome flags the preview cert needs, plus the flags collect itself declares.

### `ensureServer`

Preview-server lifecycle: reuse a server already on :4173 (a dev session
may own it), otherwise spawn startServerCommand and wait for readiness.

- `@returns` {Promise<{child: import('node:child_process').ChildProcess|null}>}

### `runJob`

One Lighthouse run as a subprocess — isolated Chrome per job, JSON
report straight into .lighthouseci/ in lhci's lhr-* naming.

- `@param` {string} url route to measure
- `@param` {string} outPath report destination
- `@returns` {Promise<void>} resolves on exit 0

### `ROBOTS_FETCH_EXPLANATION`

Lighthouse explanation emitted only when the robots resource cannot be fetched.

### `RETRY_BASE_DELAY_MS`

Base delay before a retry; multiplied by the attempt number.

### `RETRY_JITTER_MS`

Random retry spread so simultaneous worker failures do not relaunch in lockstep.

### `robotsFetchFailed`

Detects a robots.txt probe failure in a completed Lighthouse report. The
probe uses Chrome's `Network.loadNetworkResource` with a two-second cap;
during the first cold parallel runs the preview can be compressing large
sibling-less JSON payloads, so this is a retryable local-infrastructure
flake rather than a page defect. A genuinely invalid robots file is not
retried here: it reaches the configured assertion matrix unchanged.

- `@param` {string} outPath report destination
- `@returns` {boolean} true when the robots audit could not fetch the file

### `runJobWithRetry`

Parallel Chrome launches flake intermittently (NO_NAVSTART trace
failures, renderer OOM) — retry a couple times before surfacing so one
flake can't drop a URL's median sample.

- `@param` {string} url route to measure
- `@param` {string} outPath report destination
- `@param` {number} attempts total attempts allowed
- `@returns` {Promise<void>} resolves on the first successful attempt
