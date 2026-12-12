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
import fs from 'node:fs'
import path from 'node:path'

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

/**
 * Prints the weighted audits responsible for a failing Lighthouse category.
 * LHCI assertion output reports only the category score, while CI artifacts
 * are intentionally disabled; reading the local LHRs keeps the exact failing
 * audit visible in the job log without adding an artifact upload.
 * @returns {void}
 */
const printLighthouseFailureDetails = () => {
  const dir = path.resolve('.lighthouseci')

  if (!fs.existsSync(dir)) return

  for (const name of fs.readdirSync(dir).filter((file) => /^lhr-.*\.json$/.test(file))) {
    const report = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'))

    for (const [categoryId, category] of Object.entries(report.categories || {})) {
      const failing = (category.auditRefs || [])
        .filter((ref) => ref.weight > 0 && typeof report.audits?.[ref.id]?.score === 'number')
        .filter((ref) => report.audits[ref.id].score < 1)
        .map((ref) => `${ref.id} score=${report.audits[ref.id].score} weight=${ref.weight}`)

      if ((category.score ?? 1) < 1 && failing.length) {
        process.stderr.write(
          `lighthouse detail: ${report.finalDisplayedUrl} ${categoryId} ` +
            `category=${category.score} failing=[${failing.join(', ')}]\n`
        )
      }
    }
  }
}

/**
 * Runs the LHCI assertion step and expands any category failure into its
 * weighted audit causes before propagating the failing exit status.
 * @returns {void}
 */
const runLighthouseAssert = () => {
  try {
    runNode('node_modules/@lhci/cli/src/cli.js', ['assert'])
  } catch (error) {
    printLighthouseFailureDetails()

    throw error
  }
}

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
  runLighthouseAssert()
  runNode('shared/scripts/build/deploy-info.mjs')
}
