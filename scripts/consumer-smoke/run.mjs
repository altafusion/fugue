#!/usr/bin/env node
/**
 * Consumer smoke test: does a site OUTSIDE this monorepo get working fonts from the layers?
 *
 * Why outside: pnpm overrides in this repo's pnpm-workspace.yaml do not reach consumers, so a test inside the workspace
 * hides failures such as the 0.9.3 `devframe` / h3 crash. This packs the layers, installs the tarballs into a fixture in the
 * OS temp dir, then runs `nuxt build` and `nuxt dev` there.
 *
 *   node scripts/consumer-smoke/run.mjs [--build-only] [--keep]
 *
 * Checks: build succeeds and emits @font-face for the declared family; dev boots, serves the page and the stylesheet,
 * and logs neither "does not provide an export named 'H3'" nor "Unexpected input".
 */
import { spawn, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const args = new Set(process.argv.slice(2))
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const work = mkdtempSync(join(tmpdir(), 'fugue-consumer-smoke-'))
const site = join(work, 'site')
const tarballs = join(work, 'tarballs')
const failures = []

function run(cmd, cmdArgs, cwd, extra = {}) {
  const r = spawnSync(cmd, cmdArgs, { cwd, encoding: 'utf8', env: { ...process.env, CI: '1', NUXT_TELEMETRY_DISABLED: '1' }, ...extra })
  return { ok: r.status === 0, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}
function must(label, r) {
  if (!r.ok) {
    console.error(`\n[consumer-smoke] ${label} failed:\n${r.out.slice(-4000)}`)
    cleanup()
    process.exit(1)
  }
}
function check(name, pass, detail = '') {
  console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${!pass && detail ? `\n       ${detail}` : ''}`)
  if (!pass) failures.push(name)
}
function cleanup() {
  if (!args.has('--keep')) rmSync(work, { recursive: true, force: true })
  else console.log(`[consumer-smoke] kept ${work}`)
}
function freePort() {
  return new Promise((res, rej) => {
    const s = createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => res(port))
    })
    s.on('error', rej)
  })
}

// 1. Pack the layers a consumer installs (workspace:* ranges are rewritten by `pnpm pack`).
mkdirSync(tarballs, { recursive: true })
const packages = {
  '@altafusion/fugue-ui-base': 'packages-fugue/fugue-ui-base',
  '@altafusion/nuxt-base': 'packages-platform/nuxt-base',
  '@altafusion/eslint-config-preset': 'packages-platform/eslint-config-preset',
}
const tar = {}
for (const [name, dir] of Object.entries(packages)) {
  must(`pack ${name}`, run('pnpm', ['pack', '--pack-destination', tarballs], join(root, dir)))
  tar[name] = join(tarballs, readdirSync(tarballs).find(f => f.startsWith(name.replace('@', '').replace('/', '-') + '-')))
}

// 2. Fixture outside the monorepo; every internal package resolves to the tarballs just packed.
cpSync(join(root, 'scripts/consumer-smoke/fixture'), site, { recursive: true })
const pkg = JSON.parse(readFileSync(join(site, 'package.json'), 'utf8'))
pkg.dependencies['@altafusion/fugue-ui-base'] = `file:${tar['@altafusion/fugue-ui-base']}`
writeFileSync(join(site, 'package.json'), JSON.stringify(pkg, null, 2))
const ws = readFileSync(join(site, 'pnpm-workspace.yaml'), 'utf8')
writeFileSync(join(site, 'pnpm-workspace.yaml'), `${ws}\n  '@altafusion/nuxt-base': file:${tar['@altafusion/nuxt-base']}\n  '@altafusion/eslint-config-preset': file:${tar['@altafusion/eslint-config-preset']}\n`)
must('pnpm install', run('pnpm', ['install', '--no-frozen-lockfile'], site))
// The tarballs must really be what got installed (overrides silently ignored would test the registry copies instead).
const lock = readFileSync(join(site, 'pnpm-lock.yaml'), 'utf8')
for (const name of Object.keys(packages)) {
  if (!lock.includes(tar[name].split('/').pop())) {
    console.error(`[consumer-smoke] ${name} was not installed from the packed tarball`)
    cleanup()
    process.exit(1)
  }
}

// 3. Build.
const build = run('pnpm', ['exec', 'nuxt', 'build'], site)
check('nuxt build succeeds', build.ok, build.out.slice(-1500))
if (build.ok) {
  // @nuxt/fonts writes the font files to _nuxt/fonts and inlines the @font-face rules into the Nitro bundle (or the CSS chunks).
  const fontsDir = join(site, '.output/public/_nuxt/fonts')
  check('build writes font files', existsSync(fontsDir) && readdirSync(fontsDir).some(f => f.endsWith('.woff2')))
  const nitro = join(site, '.output/server/chunks/nitro/nitro.mjs')
  const cssDir = join(site, '.output/public/_nuxt')
  const emitted = [existsSync(nitro) ? readFileSync(nitro, 'utf8') : '', ...readdirSync(cssDir).filter(f => f.endsWith('.css')).map(f => readFileSync(join(cssDir, f), 'utf8'))].join('\n')
  check('build emits @font-face for Noto Sans', /@font-face\{font-family:Noto Sans/.test(emitted))
}

// 4. Dev boot (needs to bind a port; skipped with --build-only).
if (!args.has('--build-only')) {
  const port = await freePort()
  const dev = spawn('pnpm', ['exec', 'nuxt', 'dev', '--host', '127.0.0.1', '--port', String(port)], { cwd: site, detached: true, env: { ...process.env, CI: '1', NUXT_TELEMETRY_DISABLED: '1' } })
  const stopDev = () => { try { process.kill(-dev.pid, 'SIGKILL') } catch {} }
  let log = ''
  dev.stdout.on('data', d => (log += d))
  dev.stderr.on('data', d => (log += d))
  const base = `http://127.0.0.1:${port}`
  let html = ''
  for (let i = 0; i < 120 && !html; i++) {
    await new Promise(r => setTimeout(r, 1000))
    try {
      const res = await fetch(`${base}/`, { signal: AbortSignal.timeout(10_000) })
      if (res.ok) html = await res.text()
    }
    catch {}
  }
  check('dev server serves the page', html.includes('Hello'), log.slice(-1500))
  const cssHref = html.match(/href="([^"]+\.css[^"]*)"/)?.[1]
  const cssRes = cssHref ? await fetch(new URL(cssHref, base), { signal: AbortSignal.timeout(30_000) }).catch(() => undefined) : undefined
  check('dev server serves the stylesheet', !!cssRes?.ok, `${cssHref} -> ${cssRes?.status}`)
  check('dev log has no h3 H3 export crash', !/does not provide an export named 'H3'/.test(log))
  check('dev log has no CSS "Unexpected input"', !/Unexpected input/.test(log))
  stopDev()
}

cleanup()
if (failures.length) {
  console.error(`\n[consumer-smoke] ${failures.length} check(s) failed`)
  process.exit(1)
}
console.log('\n[consumer-smoke] all checks passed')
process.exit(0)
