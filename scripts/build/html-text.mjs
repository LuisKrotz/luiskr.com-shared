/**
 * @file html-text.mjs — parser-backed rich-text to plain-text conversion for build scripts.
 * Uses happy-dom's HTML parser instead of regex sanitization so malformed nested markup and
 * nested entities cannot reintroduce tags or double-decode user-authored CMS content.
 */
import { Window } from 'happy-dom'

/** Parser document shared by build-time conversions; no scripts are executed. */
const window = new Window()

/** Elements whose contents are metadata/code rather than visible rich-text copy. */
const NON_COPY_ELEMENTS = 'script,style'

/**
 * Converts CMS rich text to visible plain text.
 * `<br>` elements become whitespace before extraction; script/style subtrees are omitted.
 * @param {unknown} html Rich-text HTML payload.
 * @returns {string} Visible text with whitespace compacted.
 */
export const htmlToPlainText = (html) => {
  const document = window.document
  const container = document.createElement('div')

  container.innerHTML = String(html || '')

  for (const element of container.querySelectorAll(NON_COPY_ELEMENTS)) element.remove()

  for (const br of container.querySelectorAll('br')) br.replaceWith(document.createTextNode(' '))

  return (container.textContent || '').replace(/\s+/g, ' ').trim()
}
