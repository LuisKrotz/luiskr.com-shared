/**
 * @file html-text.mjs — parser-backed rich-text to plain-text conversion for build scripts.
 * Uses happy-dom's HTML parser instead of regex sanitization so malformed nested markup and
 * nested entities cannot reintroduce tags or double-decode user-authored CMS content.
 */
import { Window } from 'happy-dom'

/** Parser factory shared by build-time conversions; no scripts are executed. */
const window = new Window()

/** HTML parser used instead of assigning untrusted markup through innerHTML. */
const parser = new window.DOMParser()

/** Elements whose contents are metadata/code rather than visible rich-text copy. */
const NON_COPY_ELEMENTS = 'script,style'

/**
 * Elements whose visual layout conveys word boundaries even when compact
 * markup contains no literal whitespace. Tables generated for reports are
 * the important case: adjacent cells would otherwise merge into one token.
 */
const FLOW_SEPARATOR_ELEMENTS =
  'address,article,aside,blockquote,dd,div,dl,dt,figcaption,figure,footer,h1,h2,h3,h4,h5,h6,header,hr,li,main,nav,ol,p,pre,section,table,td,th,tr,ul'

/** Report key labels are visually separated from values by CSS flex gap. */
const REPORT_KEY_ELEMENTS = '.docs-json-k'

/**
 * Converts CMS rich text to visible plain text.
 * `<br>` elements become whitespace before extraction; script/style subtrees are omitted.
 * @param {unknown} html Rich-text HTML payload.
 * @returns {string} Visible text with whitespace compacted.
 */
export const htmlToPlainText = (html) => {
  const document = parser.parseFromString(String(html || ''), 'text/html')
  const container = document.body

  for (const element of container.querySelectorAll(NON_COPY_ELEMENTS)) element.remove()

  for (const br of container.querySelectorAll('br')) br.replaceWith(document.createTextNode(' '))

  for (const element of container.querySelectorAll(FLOW_SEPARATOR_ELEMENTS)) {
    element.before(document.createTextNode(' '))
  }

  for (const element of container.querySelectorAll(REPORT_KEY_ELEMENTS)) {
    element.after(document.createTextNode(' '))
  }

  return (container.textContent || '').replace(/\s+/g, ' ').trim()
}
