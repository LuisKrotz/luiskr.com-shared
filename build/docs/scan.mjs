/**
 * @file docs/scan.mjs
 * @description Filesystem → manifest tree for the docs portal.
 *
 * Scans the publishable roots into one manifest object consumed by the
 * `virtual:docs-manifest` module. Files are addressed by a stable `id`
 * (<root>:<relative-path>) which doubles as the `virtual:docs-file/<id>`
 * specifier — each file becomes a lazy chunk so 3.5k documents never load
 * together.
 *
 * `kind` classifies each bucket: 'source' roots are protected (copy-guard,
 * no index.html auto-open), 'coverage' roots are per-module test reports,
 * 'docs'/'reports' are browsable content.
 *
 * Exclusions live in redact.mjs (secrets, database.json, minified builds);
 * node_modules/.git/hidden entries and oversized binaries are dropped here.
 */

import fs from 'node:fs'
import path from 'node:path'
import { shouldExcludeFile } from './redact.mjs'

/**
 * Publishable roots — `root` is the manifest namespace (also the docs URL
 * prefix), `dir` the on-disk folder, `label` the display heading shown in
 * the portal grid, `kind` the behavior class. `skip` is an optional
 * top-level-only dir-name list excluded from that root's scan — used to
 * keep already-published subtrees and heavy asset payloads out of a
 * sibling root.
 */
export const DOC_ROOTS = Object.freeze([
  { root: 'docs', dir: 'shared/docs', label: 'Documentation', kind: 'docs' },
  { root: 'reports', dir: 'experiments/docs/reports', label: 'Quality Reports', kind: 'reports' },
  { root: 'src', dir: 'shared/src', label: 'App Shell Source', kind: 'source' },
  {
    root: 'shared',
    dir: 'shared',
    label: 'Shared Module',
    kind: 'source',
    // shared/docs and shared/local-modules are published under their own
    // dedicated roots ('docs', 'local-modules') — scanning them again here
    // would double ~3.5k payload emissions.
    skip: ['docs', 'local-modules'],
  },
  { root: 'core', dir: 'core', label: 'Core Module', kind: 'source' },
  {
    root: 'website',
    dir: 'website',
    label: 'Website Module',
    kind: 'source',
    // public/ is generated/static web payload (notably multi-megabyte
    // per-locale sitemaps and URL lists). Those files are served at their
    // real meta URLs; rendering copies as docs pages multiplies the build's
    // peak heap without adding documentation value.
    skip: ['public'],
  },
  { root: 'cms', dir: 'cms', label: 'CMS Module', kind: 'source' },
  {
    root: 'earth',
    dir: 'experiments/earth-playground',
    label: 'Earth Playground',
    kind: 'source',
  },
  {
    root: 'starfield',
    dir: 'experiments/star-field',
    label: 'Star Field',
    kind: 'source',
    // public/ carries ~500 data/asset payloads (per-locale dossier JSONs,
    // packed registry shards, 8k textures, NASA media) — reachable through
    // the app itself; the portal stays source-and-comments focused.
    skip: ['public'],
  },
  { root: 'docs-exp', dir: 'experiments/docs', label: 'Docs Module', kind: 'source' },
  { root: 'desktop', dir: 'desktop', label: 'Desktop Shell', kind: 'source' },
  {
    root: 'local-modules',
    dir: 'shared/local-modules',
    label: 'Local Modules',
    kind: 'source',
  },
  {
    root: 'coverage-app',
    dir: 'shared/reports/coverage',
    label: 'Coverage — App & Shared',
    kind: 'coverage',
  },
  {
    root: 'coverage-core',
    dir: 'core/reports/coverage',
    label: 'Coverage — Core',
    kind: 'coverage',
  },
  {
    root: 'coverage-website',
    dir: 'website/reports/coverage',
    label: 'Coverage — Website',
    kind: 'coverage',
  },
  { root: 'coverage-cms', dir: 'cms/reports/coverage', label: 'Coverage — CMS', kind: 'coverage' },
  {
    root: 'coverage-earth',
    dir: 'experiments/earth-playground/reports/coverage',
    label: 'Coverage — Earth',
    kind: 'coverage',
  },
  {
    root: 'coverage-docs',
    dir: 'experiments/docs/reports/coverage',
    label: 'Coverage — Docs',
    kind: 'coverage',
  },
  {
    root: 'coverage-starfield',
    dir: 'experiments/star-field/reports/coverage',
    label: 'Coverage — Star Field',
    kind: 'coverage',
  },
])

/** Extension → portal format tag. */
const FORMAT_BY_EXT = Object.freeze({
  md: 'markdown',
  markdown: 'markdown',
  html: 'html',
  htm: 'html',
  json: 'json',
  png: 'media',
  jpg: 'media',
  jpeg: 'media',
  gif: 'media',
  webp: 'media',
  mp4: 'media',
  webm: 'media',
  ts: 'code',
  tsx: 'code',
  js: 'code',
  mjs: 'code',
  jsx: 'code',
  cjs: 'code',
  scss: 'code',
  css: 'code',
  svg: 'code',
  xml: 'code',
  yml: 'code',
  yaml: 'code',
  toml: 'code',
  sh: 'code',
  zsh: 'code',
  sql: 'code',
  map: 'code',
  rs: 'code',
  go: 'code',
  java: 'code',
  c: 'code',
  h: 'code',
  cpp: 'code',
  cs: 'code',
  php: 'code',
  rb: 'code',
  py: 'code',
  ini: 'code',
  cfg: 'code',
  conf: 'code',
  env: 'code',
  properties: 'code',
  bash: 'code',
  fish: 'code',
  ps1: 'code',
  kt: 'code',
  swift: 'code',
  lua: 'code',
  txt: 'text',
})

/** Directory entries never published, whatever the format. `tests` and
 * per-module `reports`/`coverage` trees are reached through their own
 * dedicated roots instead of leaking into a source bucket. `test` is
 * the vendored/tooling singular (`local-modules/<pkg>/test`,
 * `shared/scripts/test`) — CI-only material that belongs to the CMS
 * surface, never to a public docs route or its `.md` replica.
 * `coverage-run` is the transient raw-map staging dir jest writes
 * before merge-coverage promotes it — publishable output lives under
 * `coverage/` only. */
const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'coverage',
  'coverage-run',
  'dist',
  'test',
  'tests',
  'reports',
])

/**
 * Entry names that can never be published: characters illegal in Windows
 * filenames (`* ? " < > | :`) break `git checkout` on win32 clones, and
 * `?`/`*` inside a URL path segment corrupt query/glob semantics for
 * crawlers. Typedoc renders ambient `declare module '*.scss'` shims as
 * directories named after the glob pattern — those must be skipped.
 */
const ILLEGAL_NAME = /[*?"<>|:]/u

/** Largest media payload inlined as a data-URL (bytes on disk). */
export const MEDIA_INLINE_LIMIT = 256 * 1024

/**
 * Resolves a file extension to its format tag; unknown/binary shapes fall
 * back to 'text' so every listed file still renders as readable HTML.
 */
const formatOf = (name) => FORMAT_BY_EXT[path.extname(name).slice(1).toLowerCase()] || 'text'

/**
 * Manifest ordering — dirs before files, then alphabetically by name. The
 * same convention scanDir produces via its dirs/files split; used to
 * re-order the concatenated children of merged case-collision dirs.
 */
const byDirThenName = (a, b) =>
  (a.type === 'dir' ? 0 : 1) - (b.type === 'dir' ? 0 : 1) || a.name.localeCompare(b.name)

/**
 * Merges sibling nodes whose names collide case-insensitively — required
 * because Windows checkouts live on case-insensitive NTFS, where `App/` and
 * `app/` (typedoc emits both shapes for a module next to a folder) map to
 * the same directory and each emitted `index.html` would overwrite the
 * other. Colliding dirs keep the first-seen node and absorb the later
 * dirs' children; colliding files keep the first and drop the rest.
 * Recursion handles collisions introduced inside the merged children.
 * @param {Array<object>} nodes Sibling manifest nodes in scan order.
 * @returns {Array<object>} Deduped nodes, scan order preserved.
 */
const mergeCaseCollisions = (nodes) => {
  const merged = []
  const dirByKey = new Map()
  const seenFiles = new Set()

  for (const node of nodes) {
    const key = node.name.toLowerCase()

    if (node.type === 'dir') {
      const existing = dirByKey.get(key)

      if (existing) {
        existing.children.push(...node.children)
      } else {
        dirByKey.set(key, node)
        merged.push(node)
      }
    } else if (!seenFiles.has(key)) {
      seenFiles.add(key)
      merged.push(node)
    }
  }

  for (const dir of dirByKey.values()) {
    dir.children = mergeCaseCollisions(dir.children).sort(byDirThenName)
  }

  return merged
}

/**
 * Canonical public form of one manifest-relative path. Directory segments
 * lowercase so case-collided generated trees (`App/` vs `app/`) produce the
 * same route on case-sensitive Linux checkouts and case-folding Windows
 * checkouts; the file segment keeps its publishable spelling. The file `id`
 * uses the same canonical public path as the payload URL, while
 * resolveFileId maps that canonical id back to the physical source file.
 * @param {string} rel Manifest-root-relative filesystem path.
 * @param {boolean} isFile Whether the final segment names a file.
 * @returns {string} Canonical public manifest path.
 */
const canonicalPublicPath = (rel, isFile) =>
  rel
    .split('/')
    .map((segment, index, parts) =>
      isFile && index === parts.length - 1 ? segment : segment.toLowerCase()
    )
    .join('/')

/**
 * Recursively scans one directory into manifest nodes. Hidden entries and
 * SKIP_DIRS are dropped before descent; files are sorted dirs-first, then
 * alphabetically, matching the site-wide recursive-traversal convention.
 * A root's optional `skip` list applies at the top level only — a module
 * folder can exclude its own already-published subtrees (shared/docs,
 * shared/local-modules) or asset payloads (star-field/public) without
 * filtering same-named folders deeper in the tree (shared/scripts/docs).
 * @param {string}        absDir    Absolute directory being walked.
 * @param {string}        baseDir   Absolute root dir (for relative ids).
 * @param {string}        root      Manifest namespace ('docs'|'reports'|…).
 * @param {Array<string>} [topSkip] Top-level-only dir names to exclude.
 * @returns {Array<object>} Child nodes (dirs and files, stable order).
 */
const scanDir = (absDir, baseDir, root, topSkip) => {
  const entries = fs.readdirSync(absDir, { withFileTypes: true })

  const dirs = []
  const files = []

  for (const entry of entries) {
    if (entry.name.startsWith('.') || ILLEGAL_NAME.test(entry.name)) continue

    const abs = path.join(absDir, entry.name)

    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || topSkip?.includes(entry.name)) continue

      const children = scanDir(abs, baseDir, root)

      if (children.length) {
        dirs.push({
          type: 'dir',
          name: entry.name,
          path: `${root}/${canonicalPublicPath(path.relative(baseDir, abs).replaceAll(path.sep, '/'), false)}`,
          children,
        })
      }
    } else if (entry.isFile() && !shouldExcludeFile(entry.name.toLowerCase())) {
      const stat = fs.statSync(abs)

      const rel = path.relative(baseDir, abs).replaceAll(path.sep, '/')

      const format = formatOf(entry.name)

      files.push({
        type: 'file',
        name: entry.name,
        path: `${root}/${canonicalPublicPath(rel, true)}`,
        id: `${root}:${canonicalPublicPath(rel, true)}`,
        format,
        size: stat.size,
        mtime: stat.mtime.toISOString(),
        // Binary payloads over the inline cap are listed but not served —
        // the viewer shows a "download on GitHub" notice instead.
        embedded: format === 'media' ? stat.size <= MEDIA_INLINE_LIMIT : true,
      })
    }
  }

  return mergeCaseCollisions([...dirs, ...files])
}

/**
 * Builds the complete docs-portal manifest.
 * @param {string} repoRoot Absolute repository root.
 * @returns {{generated: string, roots: Array<object>}} Manifest object.
 */
export const scanManifest = (repoRoot) => {
  const roots = []

  let latest = 0

  for (const { root, dir, label, kind, skip } of DOC_ROOTS) {
    const absDir = path.join(repoRoot, dir)

    if (!fs.existsSync(absDir)) continue

    const children = scanDir(absDir, absDir, root, skip)

    if (!children.length) continue

    roots.push({ root, label, kind, children })

    const newest = (node) =>
      node.type === 'file' ? Date.parse(node.mtime) : Math.max(...node.children.map(newest))

    latest = Math.max(latest, Math.max(...children.map(newest)))
  }

  return { generated: new Date(latest || Date.now()).toISOString(), roots }
}

/**
 * Resolves a root-relative path case-insensitively, preferring exact casing
 * at every segment but backtracking into case variants when a merged public
 * route names children unique to another casing (`App/classes` beneath the
 * canonical `app` route). Recursion keeps the search confined to directory
 * children already inside the validated publishable root.
 * @param {string} baseDir Absolute publishable root directory.
 * @param {string} rel Root-relative canonical path.
 * @returns {string|null} Physical absolute path, or null when absent.
 */
const resolveCaseFoldedPath = (baseDir, rel) => {
  const walk = (cursor, segments) => {
    if (!segments.length) return fs.existsSync(cursor) ? cursor : null

    if (!fs.existsSync(cursor) || !fs.statSync(cursor).isDirectory()) return null

    const [segment, ...rest] = segments
    const folded = segment.toLowerCase()
    const matches = fs
      .readdirSync(cursor)
      .filter((entry) => entry.toLowerCase() === folded)
      .sort((a, b) => Number(b === segment) - Number(a === segment))

    for (const match of matches) {
      const found = walk(path.join(cursor, match), rest)

      if (found) return found
    }

    return null
  }

  return walk(baseDir, rel.split('/'))
}

/**
 * Resolves a manifest `id` ('<root>:<relpath>') back to an absolute path,
 * with the exclusion rules re-applied so a guessed id cannot escape the
 * published tree (defense-in-depth next to route sanitization).
 * @param {string} repoRoot Absolute repository root.
 * @param {string} id       Manifest file id.
 * @returns {string|null} Absolute path, or null when not publishable.
 */
export const resolveFileId = (repoRoot, id) => {
  const sep = id.indexOf(':')

  if (sep < 1) return null

  const root = id.slice(0, sep)

  const rel = id.slice(sep + 1)

  const decl = DOC_ROOTS.find((r) => r.root === root)

  if (!decl || !rel) return null

  // Reject traversal and Windows/URL-illegal segments before any fs hit.
  if (
    rel
      .split('/')
      .some((seg) => seg === '..' || seg === '' || seg.startsWith('.') || ILLEGAL_NAME.test(seg))
  ) {
    return null
  }

  // Honor the root's top-level skip so a guessed id cannot reach a subtree
  // the manifest intentionally left unpublished.
  if (decl.skip?.includes(rel.split('/')[0])) return null

  const absDir = path.resolve(repoRoot, decl.dir)

  let abs = path.resolve(absDir, rel)

  if (!abs.startsWith(absDir + path.sep)) return null

  // Canonical public ids lowercase directory segments. On case-sensitive
  // hosts the physical segments can still be mixed-case (generated typedoc
  // trees intentionally merge `App`/`app`), so missing exact paths resolve
  // through a bounded case-insensitive walk inside the validated root.
  if (!fs.existsSync(abs)) {
    const folded = resolveCaseFoldedPath(absDir, rel)

    if (!folded) return null

    abs = folded
  }

  if (!fs.existsSync(abs)) return null

  // Case-folding filesystems accept the canonical lowercase path directly;
  // realpath restores the physical casing so callers read the intended file.
  abs = fs.realpathSync(abs)

  const base = path.basename(abs).toLowerCase()

  if (shouldExcludeFile(base) || !fs.statSync(abs).isFile()) return null

  return abs
}
