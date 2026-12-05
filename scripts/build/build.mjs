#!/usr/bin/env node
/**
 * @file build.mjs
 * @description Production build orchestrator. The package lifecycle runs the
 * complete verification/coverage gate in `prebuild`; this script then emits
 * all browser targets, packages deploy diagnostics, and generates JSDoc.
 * Passing `--verify-lighthouse` runs LHCI only after those build artifacts are
 * complete, then re-packages deploy diagnostics with the fresh audit output.
 */

import { execFileSync, execFile } from 'node:child_process'

const VERIFY_LIGHTHOUSE_FLAG = '--verify-lighthouse'
const verifyLighthouse = process.argv.includes(VERIFY_LIGHTHOUSE_FLAG)
const inherited = { cwd: process.cwd(), stdio: 'inherit' }

/**
 * Runs a local Node build script with inherited terminal output.
 * @param {string} script script path relative to the repository root
 * @param {string[]} args optional script arguments
 * @returns {Buffer | string | null} child-process result
 */
const runNode = (script, args = []) => execFileSync(process.execPath, [script, ...args], inherited)

/**
 * Async variant of runNode — lets independent post-build steps overlap.
 * @param {string[]} argv executable + arguments
 * @returns {Promise<void>} resolves on exit 0
 */
const runAsync = (argv) =>
  new Promise((resolve, reject) =>
    execFile(argv[0], argv.slice(1), inherited, (err) => (err ? reject(err) : resolve()))
  )

// Version stamp: --sync mirrors package.json#version into .env's
// VITE_APP_VERSION before the tier builds inline it; --bump then consumes
// the build id (patch++ on VITE_BUILD_ID) so the next build counts up.
runNode('shared/scripts/build/stamp-version.mjs', ['--sync'])

runNode('shared/scripts/build/build-targets.mjs')

runNode('shared/scripts/build/stamp-version.mjs', ['--bump'])

// deploy-info reads dist/reports, jsdocs scans sources — independent of
// each other, so they run concurrently.
await Promise.all([
  runAsync([process.execPath, 'shared/scripts/build/deploy-info.mjs']),
  runAsync([process.execPath, 'shared/scripts/docs/gen-docs.mjs', '--out', 'shared/docs/jsdocs']),
])

if (verifyLighthouse) {
  // Parallel collect across all routes × runs (lhci autorun is serial);
  // lhci assert then applies the configured gates to the fresh LHRs.
  runNode('shared/scripts/test/lighthouse-parallel.mjs')
  runNode('node_modules/@lhci/cli/src/cli.js', ['assert'])
  runNode('shared/scripts/build/deploy-info.mjs')
}
