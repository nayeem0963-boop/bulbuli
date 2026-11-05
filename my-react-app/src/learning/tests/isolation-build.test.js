// L1: I1 production-build exclusion (design 1.6). Builds the real app into a temporary folder and
// checks the output against the pre-Phase-2A baseline file list (docs/qa/dist-baseline.txt) and
// for preview markers. Does not touch the project's own dist/.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { REPO_ROOT } from './importGraph.js'

const MARKERS = ['dev-preview', 'phase2a-preview', 'bulbuli-learning-preview', 'createPreviewAdapter', 'sky-science', 'world-explorer', 'bulbuli-learning-v1']

test('I1: the production build is identical in file list to the baseline and contains no preview code', { timeout: 300000 }, (t) => {
  const out = mkdtempSync(join(tmpdir(), 'bulbuli-i1-'))
  try {
    const vite = resolve(REPO_ROOT, 'node_modules/vite/bin/vite.js')
    const run = spawnSync(process.execPath, [vite, 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: REPO_ROOT, encoding: 'utf8' })
    if (run.status !== 0 && /native binding|Cannot find module '@rolldown|bindings/i.test(`${run.stderr}${run.stdout}`)) {
      t.skip('vite cannot run on this platform (native binding missing); run npm test on the development machine')
      return
    }
    assert.equal(run.status, 0, `vite build failed:\n${run.stderr}`)
    const files = readdirSync(out, { recursive: true }).map((f) => `./${String(f).split('\\').join('/')}`).filter((f) => statSync(join(out, f)).isFile()).sort()
    const baseline = readFileSync(resolve(REPO_ROOT, 'docs/qa/dist-baseline.txt'), 'utf8').split(/\r?\n/).filter(Boolean).sort()
    assert.deepEqual(files, baseline, 'dist/ file list must equal the pre-Phase-2A baseline exactly')
    for (const f of files) {
      if (!/\.(js|css|html|json|webmanifest|svg|txt|xml)$/.test(f)) continue
      const text = readFileSync(join(out, f), 'utf8')
      for (const marker of MARKERS) assert.ok(!text.includes(marker), `${f} contains "${marker}"`)
    }
  } finally {
    rmSync(out, { recursive: true, force: true })
  }
})
