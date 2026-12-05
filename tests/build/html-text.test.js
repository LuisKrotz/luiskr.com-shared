/**
 * @file html-text.test.js
 * @description Parser-backed rich-text extraction used by crawlable document generators.
 */
import { describe, expect, test } from '@jest/globals'
import { htmlToPlainText } from '../../scripts/build/html-text.mjs'

describe('htmlToPlainText', () => {
  test('extracts visible text with entity decoding and whitespace compaction', () => {
    expect(htmlToPlainText('Alpha<br>beta&nbsp;&amp; &lt;gamma&gt;')).toBe('Alpha beta & <gamma>')
  })

  test('omits script and style subtrees instead of emitting their source', () => {
    expect(htmlToPlainText('safe<style>body{display:none}</style><script>alert(1)</script>')).toBe(
      'safe'
    )
  })

  test('does not double-decode encoded entities', () => {
    expect(htmlToPlainText('&amp;lt;script&amp;gt;')).toBe('&lt;script&gt;')
  })
})
