#!/usr/bin/env node
/**
 * @file canonicalize-typedoc-links.mjs
 * @description Rewrites TypeDoc markdown links to the docs portal's canonical
 * public path form. TypeDoc emits physical module casing (`shared/src/App/`),
 * while scan.mjs lowercases every directory segment (`shared/src/app/`) and
 * preserves only the file name. Running this after typedoc keeps generated
 * index links resolvable without opening duplicate mixed-case portal routes.
 *
 * Usage: node shared/scripts/docs/canonicalize-typedoc-links.mjs [typedoc-out]
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT = fileURLToPath(import.meta.url)
const ROOT = path.resolve(path.dirname(SCRIPT), '..', '..', '..')
const DEFAULT_OUT = path.join(ROOT, 'shared', 'docs', 'typedoc')
const MARKDOWN_LINK = /(\[[^\]]*\]\()([^\s)]+)((?:\s+[^)]*)?\))/gu
const EXTERNAL_LINK = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu

/**
 * Canonicalizes one markdown link target. Directory segments lowercase;
 * the final `.md` file segment keeps its publishable spelling, matching
 * scan.mjs's canonicalPublicPath contract.
 * @param {string} target Raw markdown href target.
 * @returns {string} Canonical target, or the input when not a markdown document link.
 */
export const canonicalizeMarkdownLink = (target) => {
  if (!target || target.startsWith('#') || EXTERNAL_LINK.test(target)) return target

  const suffixIndex = target.search(/[?#]/u)
  const pathname = suffixIndex < 0 ? target : target.slice(0, suffixIndex)
  const suffix = suffixIndex < 0 ? '' : target.slice(suffixIndex)

  if (!/\.md$/iu.test(pathname)) return target

  const segments = pathname.split('/')
  const file = segments.pop()

  return `${segments.map((segment) => segment.toLowerCase()).join('/')}${segments.length ? '/' : ''}${file}${suffix}`
}

/**
 * Rewrites every inline markdown document link in one markdown source.
 * @param {string} source Markdown source.
 * @returns {string} Source with canonical typedoc links.
 */
export const canonicalizeMarkdownLinks = (source) =>
  source.replace(
    MARKDOWN_LINK,
    (_match, prefix, target, suffix) => `${prefix}${canonicalizeMarkdownLink(target)}${suffix}`
  )

/**
 * Recursively rewrites markdown files under the TypeDoc output directory.
 * @param {string} outDir Absolute TypeDoc output directory.
 * @returns {{files: number, rewritten: number}} Scan and mutation counts.
 */
export const canonicalizeTypeDocLinks = (outDir = DEFAULT_OUT) => {
  let files = 0
  let rewritten = 0

  const walk = (dir) => {
    if (!fs.existsSync(dir)) return

    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name)

      if (entry.isDirectory()) {
        walk(abs)
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        files += 1

        const source = fs.readFileSync(abs, 'utf8')
        const next = canonicalizeMarkdownLinks(source)

        if (next !== source) {
          fs.writeFileSync(abs, next)
          rewritten += 1
        }
      }
    }
  }

  walk(outDir)

  return { files, rewritten }
}

if (process.argv[1] && path.resolve(process.argv[1]) === SCRIPT) {
  const outDir = path.resolve(process.argv[2] || DEFAULT_OUT)
  const result = canonicalizeTypeDocLinks(outDir)

  console.log(
    `canonicalize-typedoc-links: ${result.rewritten} rewritten across ${result.files} markdown files`
  )
}
