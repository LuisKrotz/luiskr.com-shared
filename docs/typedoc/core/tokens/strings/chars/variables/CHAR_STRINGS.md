[**luiskr.com**](../../../../../README.md)

---

[luiskr.com](../../../../../README.md) / [core/tokens/strings/chars](../README.md) / CHAR\_STRINGS

```ts
const CHAR_STRINGS: Readonly<{
  EMPTY: ''
  SLASH: '/'
  DOUBLE_SLASH: '//'
  COLON: ':'
  SEMICOLON: ';'
  COMMA: ','
  DOT: '.'
  DASH: '-'
  EM_DASH: '—'
  ELLIPSIS: '…'
  UNDERSCORE: '_'
  EQUALS: '='
  QUESTION: '?'
  AMPERSAND: '&'
  HASH: '#'
  PERCENT: '%'
  PIPE_SEP: '|'
  DOT_SEP: '•'
  COPYRIGHT: '©'
  ARROW_KEYS: '← → ↑ ↓'
  ARROW_LEFT: '←'
  ARROW_RIGHT: '→'
  ARROW_NE: '↗'
  ARROW_UP_CHAR: '↑'
  ARROW_DOWN_CHAR: '↓'
  ESC_KEYCAP: 'Esc'
  EXPAND_GLYPH: '⤢'
  CLOSE_GLYPH: '✕'
  PLUS_GLYPH: '+'
  PLAY_GLYPH: '▶'
  PAUSE_GLYPH: '❚❚'
  SPACE_CHAR: ' '
  NBSP: ' '
  ZERO: '0'
  ONE: '1'
  MINUS_ONE: '-1'
  DELAY_8: '8'
  DELAY_15: '15'
  DELAY_30: '30'
  PERCENT_100: '100%'
  ONE_EM: '1em'
  PX: 'px'
  REM: 'rem'
  MS: 'ms'
  VW_100: '100vw'
  VH_100: '100vh'
  DVH_100: '100dvh'
  JSON_EXT: '.json'
}>
```

Defined in: core/tokens/strings/chars.ts:12

Punctuation, unit and single-character string tokens. Sole declaration site — consumers import members
from this frozen map rather than re-declaring the literals
(zero-hardcoding rule).
