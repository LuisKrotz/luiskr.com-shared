/**
 * @file shared/scripts/serve/safe-dist-file.mjs
 * @description Path containment helper for the loopback static servers used
 * by verification gates. The servers exist only to serve the generated dist
 * tree to headless browsers, but HTTP paths are still attacker-controlled
 * input; resolving them without a strict root boundary would allow `..` or
 * sibling-prefix paths to escape the artifact directory.
 */

import path from 'node:path'

/**
 * Resolve a decoded URL pathname to a file inside `distDir`.
 *
 * The returned path is always either the root itself or a descendant with a
 * platform separator boundary. Encoded traversal is rejected after decoding:
 * POSIX `/../` segments, Windows `\..\` segments, and sibling-prefix escapes
 * all resolve outside the root and return `null` instead of being served.
 * Symlink targets are intentionally not resolved here; these gates serve a
 * freshly generated artifact tree rather than user-writable directories.
 *
 * @param {string} distDir absolute artifact root that must contain the result
 * @param {string} pathname decoded URL pathname, with or without leading slash
 * @returns {string | null} contained absolute path, or null for traversal
 */
export const resolveDistFile = (distDir, pathname) => {
  const root = path.resolve(distDir)
  const urlPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  const file = path.resolve(root, `.${urlPath}`)

  if (file !== root && !file.startsWith(`${root}${path.sep}`)) return null

  return file
}
