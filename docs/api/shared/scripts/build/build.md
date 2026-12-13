# `shared\scripts\build\build.mjs`

Production build orchestrator. The package lifecycle runs the

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\build\build.mjs`                    |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `runNode`

Runs a local Node build script with inherited terminal output.

- `@param` {string} script script path relative to the repository root
- `@param` {string[]} args optional script arguments
- `@returns` {Buffer | string | null} child-process result

### `runAsync`

Async variant of runNode — lets independent post-build steps overlap.

- `@param` {string[]} argv executable + arguments
- `@returns` {Promise<void>} resolves on exit 0

### `printLighthouseFailureDetails`

Prints the weighted audits responsible for a failing Lighthouse category.
LHCI assertion output reports only the category score, while CI artifacts
are intentionally disabled; reading the local LHRs keeps the exact failing
audit visible in the job log without adding an artifact upload.

- `@returns` {void}
