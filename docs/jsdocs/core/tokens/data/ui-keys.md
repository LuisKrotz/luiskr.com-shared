# `core\tokens\data\ui-keys.ts`

UI copy keys — dotted paths into translations/&lt;locale&gt;/APP,

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Source**     | `src/core\tokens\data\ui-keys.ts`                         |
| **UX surface** | Shared primitives every surface builds on — no direct UI. |

## Members

### `SECTION_UI_KEYS`

Frozen section ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `SEARCH`

`search` — the search page's appText title key.

### `RSS_FEED`

`rssFeed` — localized label of the footer's RSS feed link.

### `SITEMAP`

`sitemap` — localized label of the footer's sitemap link + the
sitemap page's appText title key.

### `NAV_UI_KEYS`

Frozen nav ui key map — sole declaration site for these tokens; consumers read members and
never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the token
contract immutable at runtime.

### `SKIP`

Keyboard skip-link label ('skip' in the APP dictionary).

### `PREF_UI_KEYS`

Frozen pref ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `CAROUSEL_UI_KEYS`

Frozen carousel ui key map — sole declaration site for these tokens; consumers read
members and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes
the token contract immutable at runtime.

### `STATS_UI_KEYS`

Frozen stats ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `LOADER_UI_KEYS`

Frozen loader ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `ENGINE_UI_KEYS`

Frozen engine ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `MEDIA_UI_KEYS`

Frozen media ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `AWARDS_UI_KEYS`

Frozen awards ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime.

### `NOTIFY_UI_KEYS`

Notifies ui keys.

### `NOTHING_TO_PRINT`

`notify.nothingToPrint` — the toast shown when a print-ineligible
route (/search, the 404) tries to print; carries the {route}
placeholder resolved to the localized page name.

### `A11Y_UI_KEYS`

Frozen a11y ui key map — sole declaration site for these tokens; consumers read members
and never re-declare the strings (zero-hardcoding rules 4–5). Object.freeze makes the
token contract immutable at runtime. Each value is a template carrying
the `{index}` placeholder (see A11Y_INDEX_TOKEN) — resolved by
indexedText() into the hidden navigation headings.
