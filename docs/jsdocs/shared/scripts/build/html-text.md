# `shared\scripts\build\html-text.mjs`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\build\html-text.mjs`                |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `window`

Parser factory shared by build-time conversions; no scripts are executed.

### `parser`

HTML parser used instead of assigning untrusted markup through innerHTML.

### `NON_COPY_ELEMENTS`

Elements whose contents are metadata/code rather than visible rich-text copy.

### `FLOW_SEPARATOR_ELEMENTS`

Elements whose visual layout conveys word boundaries even when compact
markup contains no literal whitespace. Tables generated for reports are
the important case: adjacent cells would otherwise merge into one token.

### `REPORT_KEY_ELEMENTS`

Report key labels are visually separated from values by CSS flex gap.

### `htmlToPlainText`

Converts CMS rich text to visible plain text.
`<br>` elements become whitespace before extraction; script/style subtrees are omitted.

- `@param` {unknown} html Rich-text HTML payload.
- `@returns` {string} Visible text with whitespace compacted.
