/**
 * @file html-text.test.js
 * @description Streaming rich-text extraction used by crawlable document generators.
 */
import { describe, expect, test } from '@jest/globals'
import { htmlToPlainText } from '../../scripts/build/html-text.mjs'

describe('htmlToPlainText', () => {
  test('extracts visible text with entity decoding and whitespace compaction', () => {
    expect(htmlToPlainText('Alpha<br>beta&nbsp;&amp; &lt;gamma&gt;')).toBe('Alpha beta & <gamma>')
  })

  test('keeps compact table cells and report key/value pairs word-separated', () => {
    const table =
      '<table><thead><tr><th>lines</th><th>statements</th><th>functions</th><th>branches</th></tr></thead>' +
      '<tbody><tr><td><span class="docs-json-kv"><span class="docs-json-k">total</span><span>100</span></span></td></tr></tbody></table>'

    expect(htmlToPlainText(table)).toBe('lines statements functions branches total 100')
  })

  test('omits script and style subtrees instead of emitting their source', () => {
    expect(htmlToPlainText('safe<style>body{display:none}</style><script>alert(1)</script>')).toBe(
      'safe'
    )
  })

  test('does not interpret less-than comparisons inside script source as markup', () => {
    expect(htmlToPlainText('<p>safe</p><script>if (a < b) alert(1)</script><p>after</p>')).toBe(
      'safe after'
    )
  })

  test('keeps less-than comparisons in visible copy', () => {
    expect(htmlToPlainText('<p>latency < 50 ms</p>')).toBe('latency < 50 ms')
  })

  test('does not double-decode encoded entities', () => {
    expect(htmlToPlainText('&amp;lt;script&amp;gt;')).toBe('&lt;script&gt;')
  })
})
