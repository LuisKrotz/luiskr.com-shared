/**
 * @file build-locale-pages.test.js
 * @description Regression coverage for localized prerender emission edge cases.
 */
import { describe, expect, test } from '@jest/globals'
import { localize } from '../../scripts/build/build-locale-pages.mjs'

const html = `<!doctype html><html lang="en"><head>
<title>Template</title>
<meta name="description" content="desc">
<meta property="og:title" content="t">
<meta property="og:description" content="d">
<meta property="og:type" content="website">
<meta property="og:url" content="https://luiskr.com/">
<meta property="og:image" content="https://luiskr.com/share.png">
<meta property="og:image:alt" content="d">
<meta name="twitter:title" content="t">
<meta name="twitter:description" content="d">
<meta name="twitter:url" content="https://luiskr.com/">
<meta name="twitter:image:src" content="https://luiskr.com/share.png">
<meta name="twitter:image:alt" content="d">
<meta name="DC.Title" content="t">
<meta name="DC.Description" content="d">
<meta name="DC.Language" content="en">
<link rel="canonical" href="https://luiskr.com/">
<link rel="alternate" media="print" href="https://luiskr.com/">
<link rel="modulepreload" href="/app.js">
<script type="application/ld+json" id="jsonld-graph">{}</script>
</head><body><div id="app"></div></body></html>`

describe('localize — media-less home prerender', () => {
  test('emits the home document without a cover preload when no cover exists', () => {
    const out = localize(html, {
      bcpLang: 'en',
      ogLocale: 'en_US',
      title: 'Home',
      description: 'Portfolio home',
      url: 'https://luiskr.com/',
      alternates: [{ bcp: 'en', og: 'en_US', url: 'https://luiskr.com/' }],
      entities: [],
      content: '<main><section id="portfolio"><p>No cover media is available.</p></section></main>',
    })

    expect(out).toContain('No cover media is available.')
    expect(out).not.toContain('rel="preload" as="image"')
  })
})
