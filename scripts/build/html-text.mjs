/**
 * @file html-text.mjs — streaming rich-text to plain-text conversion for build scripts.
 * Uses a tokenizing scanner instead of DOM construction so multi-thousand-page generation
 * stays memory-bounded; entities decode exactly once and script/style source is omitted.
 */
import { decodeHTML } from 'entities'

/** Elements whose contents are metadata/code rather than visible rich-text copy. */
const RAW_TEXT_ELEMENTS = new Set(['script', 'style'])

/**
 * Elements whose visual layout conveys word boundaries even when compact
 * markup contains no literal whitespace. Tables generated for reports are
 * the important case: adjacent cells would otherwise merge into one token.
 */
const FLOW_SEPARATOR_ELEMENTS = new Set([
  'address',
  'article',
  'aside',
  'blockquote',
  'dd',
  'div',
  'dl',
  'dt',
  'figcaption',
  'figure',
  'footer',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hr',
  'li',
  'main',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'td',
  'th',
  'tr',
  'ul',
])

/** Report key labels are visually separated from values by CSS flex gap. */
const REPORT_KEY_CLASS = /(?:^|\s)docs-json-k(?:\s|$)/u

/** Appends one separator space unless visible output already ends in whitespace. */
const appendSeparator = (parts) => {
  if (parts.length && !/\s$/u.test(parts[parts.length - 1])) parts.push(' ')
}

/**
 * Reads one tag body through its closing `>`, honoring quoted attribute values.
 * @param {string} input source markup
 * @param {number} start index of the opening `<`
 * @returns {{raw: string, end: number} | null} raw tag and following index
 */
const readTag = (input, start) => {
  let quote = ''

  for (let i = start + 1; i < input.length; i++) {
    const ch = input[i]

    if (quote) {
      if (ch === quote) quote = ''
    } else if (ch === '"' || ch === "'") {
      quote = ch
    } else if (ch === '>') {
      return { raw: input.slice(start, i + 1), end: i + 1 }
    }
  }

  return null
}

/**
 * Finds the next raw-text element close without interpreting `<` characters
 * inside script/style source as markup.
 * @param {string} input source markup
 * @param {string} name lowercase raw-text element name
 * @param {number} start search offset
 * @returns {number} close-tag offset, or -1 when absent
 */
const rawCloseIndex = (input, name, start) => {
  for (let at = input.indexOf('</', start); at >= 0; at = input.indexOf('</', at + 2)) {
    if (input.slice(at + 2, at + 2 + name.length).toLowerCase() === name) return at
  }

  return -1
}

/**
 * Converts CMS rich text to visible plain text.
 * `<br>` and flow-layout element boundaries become whitespace; script/style
 * subtrees are omitted. The scanner is intentionally memory-flat: it never
 * materializes a DOM, regardless of payload size or malformed nesting.
 * @param {unknown} html Rich-text HTML payload.
 * @returns {string} Visible text with whitespace compacted.
 */
export const htmlToPlainText = (html) => {
  const input = String(html || '')
  const parts = []
  const stack = []

  let index = 0
  let rawTextElement = ''

  while (index < input.length) {
    if (rawTextElement) {
      const close = rawCloseIndex(input, rawTextElement, index)

      if (close < 0) break

      index = close
    }

    const lt = input.indexOf('<', index)

    if (lt < 0) {
      if (!rawTextElement) parts.push(decodeHTML(input.slice(index)))
      break
    }

    if (!rawTextElement && lt > index) parts.push(decodeHTML(input.slice(index, lt)))

    if (input.startsWith('<!--', lt)) {
      const end = input.indexOf('-->', lt + 4)

      index = end < 0 ? input.length : end + 3
      continue
    }

    const tag = readTag(input, lt)

    if (!tag) {
      if (!rawTextElement) parts.push(decodeHTML(input.slice(lt)))
      break
    }

    const match = tag.raw.match(/^<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9:-]*)/u)

    if (!match) {
      // A `<` that does not open a syntactically valid tag is text in HTML
      // (`latency < 50 ms`), not markup. Emit only that character and resume
      // scanning after it; skipping to `tag.end` would erase the comparison
      // through the next unrelated `>` in the source copy.
      if (!rawTextElement) parts.push('<')

      index = lt + 1
      continue
    }

    const closing = Boolean(match[1])
    const name = match[2].toLowerCase()

    if (closing) {
      if (rawTextElement === name) rawTextElement = ''

      let reportKey = false

      for (let pos = stack.length - 1; pos >= 0; pos--) {
        if (stack[pos].name !== name) continue

        reportKey = stack[pos].reportKey
        stack.length = pos
        break
      }

      if (FLOW_SEPARATOR_ELEMENTS.has(name) || reportKey) appendSeparator(parts)
    } else if (!rawTextElement) {
      const selfClosing = /\/\s*>$/u.test(tag.raw)
      const classMatch = tag.raw.match(/\bclass\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/iu)
      const classValue = classMatch?.[1].replace(/^['"]|['"]$/gu, '') || ''
      const reportKey = REPORT_KEY_CLASS.test(classValue)

      if (!selfClosing) stack.push({ name, reportKey })

      if (name === 'br' || FLOW_SEPARATOR_ELEMENTS.has(name)) appendSeparator(parts)

      if (!selfClosing && RAW_TEXT_ELEMENTS.has(name)) rawTextElement = name
    }

    index = tag.end
  }

  return parts.join('').replace(/\s+/g, ' ').trim()
}
