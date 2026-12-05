/**
 * @file docs-generation-links.test.js
 * @description Guards generated API/JSDoc index links against host-specific
 * Windows path separators — markdown hrefs must stay portable `/` paths.
 */
import { describe, test, expect } from '@jest/globals'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const BACKSLASH = String.fromCharCode(92)

/** Reads one generated documentation index from the repository root. */
const readGeneratedIndex = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')

describe('generated documentation links', () => {
  test('api and jsdoc indexes never use filesystem separators in markdown hrefs', () => {
    for (const rel of ['shared/docs/api/README.md', 'shared/docs/jsdocs/README.md']) {
      const links = [...readGeneratedIndex(rel).matchAll(/\]\(([^)]*)\)/gu)].map((m) => m[1])

      expect(links.length).toBeGreaterThan(0)
      expect(links.filter((link) => link.includes(BACKSLASH))).toEqual([])
    }
  })
})
