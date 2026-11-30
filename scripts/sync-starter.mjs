#!/usr/bin/env node
/**
 * Sync templates/fugue-content-site (the in-monorepo copy, tested against workspace code) into the public
 * starter repo (altafusion/fugue-content-site-template), so the two cannot drift.
 *
 *   node scripts/sync-starter.mjs --target ../fugue-content-site-template           write the changes
 *   node scripts/sync-starter.mjs --target ../fugue-content-site-template --check   report only; exit 1 if out of sync
 *
 * Only the allowlist below is copied. Everything else in the starter is the starter's own and is never touched:
 * netlify.toml, site.config.ts, .env.example, CLAUDE.md, README.md, content/, scripts/, docs/, .githooks, .cursor,
 * pnpm-lock.yaml, pnpm-workspace.yaml, .npmrc, .nvmrc and the non-@altafusion parts of package.json.
 *
 * In package.json only the @altafusion/* dependencies change: they take the names the template uses today, pinned
 * to ^<released version> (versions are lockstep, so fugue-content's version is used). After a write, refresh the
 * starter's lockfile (`pnpm install --lockfile-only`) and commit.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(repoRoot, 'templates/fugue-content-site')

/** Mirrored: files missing from the source are deleted from the target. */
const SHARED_DIRS = ['app', 'i18n', 'server', 'public']
/** Copied one by one. */
const SHARED_FILES = ['palette.ts', 'eslint.config.mjs', 'vitest.config.ts', 'tsconfig.json', 'nuxt.config.ts']
const IGNORED = new Set(['node_modules', '.nuxt', '.output', '.data', '.DS_Store'])

const { values } = parseArgs({
  options: {
    target: { type: 'string', default: join(repoRoot, '../fugue-content-site-template') },
    check: { type: 'boolean', default: false }
  }
})
const target = resolve(values.target)
if (!existsSync(join(target, 'package.json'))) {
  console.error(`Not a starter checkout (no package.json): ${target}`)
  process.exit(2)
}

/** Relative paths of every file under dir, skipping ignored names. */
function walk(dir, base = dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    if (IGNORED.has(name)) return []
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full, base) : [relative(base, full)]
  })
}

const changes = []
const same = (a, b) => existsSync(b) && readFileSync(a).equals(readFileSync(b))

function copyFile(rel) {
  const from = join(source, rel)
  const to = join(target, rel)
  if (same(from, to)) return
  changes.push(`${existsSync(to) ? 'update' : 'add   '} ${rel}`)
  if (values.check) return
  mkdirSync(dirname(to), { recursive: true })
  writeFileSync(to, readFileSync(from))
}

for (const dir of SHARED_DIRS) {
  const wanted = new Set(walk(join(source, dir)))
  for (const rel of wanted) copyFile(join(dir, rel))
  for (const rel of walk(join(target, dir))) {
    if (wanted.has(rel)) continue
    changes.push(`delete ${join(dir, rel)}`)
    if (!values.check) rmSync(join(target, dir, rel))
  }
}
for (const rel of SHARED_FILES) copyFile(rel)

// package.json: only the @altafusion/* dependencies.
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const sourcePkg = readJson(join(source, 'package.json'))
const targetPath = join(target, 'package.json')
const targetPkg = readJson(targetPath)
const version = readJson(join(repoRoot, 'packages-domain/fugue-content/package.json')).version
const isOurs = name => name.startsWith('@altafusion/')

for (const section of ['dependencies', 'devDependencies']) {
  const before = targetPkg[section] ?? {}
  const kept = Object.entries(before).filter(([name]) => !isOurs(name))
  const ours = Object.keys(sourcePkg[section] ?? {}).filter(isOurs).map(name => [name, `^${version}`])
  const next = Object.fromEntries([...kept, ...ours].sort(([a], [b]) => a.localeCompare(b)))
  if (JSON.stringify(before) !== JSON.stringify(next)) {
    changes.push(`update package.json ${section} (@altafusion/* -> ^${version})`)
    targetPkg[section] = next
  }
  for (const name of Object.keys(sourcePkg[section] ?? {})) {
    if (!isOurs(name) && !(name in before))
      console.warn(`note: the template has a new ${section} entry "${name}" the starter lacks; add it by hand (the monorepo copy uses a catalog: version)`)
  }
}
if (!values.check && changes.some(c => c.includes('package.json')))
  writeFileSync(targetPath, `${JSON.stringify(targetPkg, null, 2)}\n`)

if (changes.length === 0) {
  console.log('Starter is in sync.')
} else {
  console.log(changes.join('\n'))
  console.log(values.check
    ? `\n${changes.length} difference(s). Run without --check to apply.`
    : '\nApplied. Now refresh the lockfile in the starter: pnpm install --lockfile-only')
}
process.exit(values.check && changes.length > 0 ? 1 : 0)
