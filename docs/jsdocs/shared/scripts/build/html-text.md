# `shared\scripts\build\html-text.mjs`

|                |                                                         |
| -------------- | ------------------------------------------------------- |
| **Source**     | `src/shared\scripts\build\html-text.mjs`                |
| **UX surface** | Boot surfaces: what the user sees first on each bundle. |

## Members

### `RAW_TEXT_ELEMENTS`

Elements whose contents are metadata/code rather than visible rich-text copy.

### `FLOW_SEPARATOR_ELEMENTS`

Elements whose visual layout conveys word boundaries even when compact
markup contains no literal whitespace. Tables generated for reports are
the important case: adjacent cells would otherwise merge into one token.

### `REPORT_KEY_CLASS`

Report key labels are visually separated from values by CSS flex gap.

### `appendSeparator`

Appends one separator space unless visible output already ends in whitespace.

### `readTag`

Reads one tag body through its closing `>`, honoring quoted attribute values.

- `@param` {string} input source markup
- `@param` {number} start index of the opening `<`
- `@returns` {{raw: string, end: number} | null} raw tag and following index

### `rawCloseIndex`

Finds the next raw-text element close without interpreting `<` characters
inside script/style source as markup.

- `@param` {string} input source markup
- `@param` {string} name lowercase raw-text element name
- `@param` {number} start search offset
- `@returns` {number} close-tag offset, or -1 when absent

### `htmlToPlainText`

Converts CMS rich text to visible plain text.
`<br>` and flow-layout element boundaries become whitespace; script/style
subtrees are omitted. The scanner is intentionally memory-flat: it never
materializes a DOM, regardless of payload size or malformed nesting.

- `@param` {unknown} html Rich-text HTML payload.
- `@returns` {string} Visible text with whitespace compacted.
