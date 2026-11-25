const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const { resolveBaseBranch } = require('../scripts/lib/git-base')

const TEMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-corp-git-base-test-'))

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function initRepo(name, branch) {
  const dir = path.join(TEMP_ROOT, name)
  fs.mkdirSync(dir, { recursive: true })
  git(['init', '-q'], dir)
  git(['config', 'user.email', 'test@brain-corp.local'], dir)
  git(['config', 'user.name', 'brain-corp test'], dir)
  fs.writeFileSync(path.join(dir, 'README.md'), '# repo\n', 'utf8')
  git(['add', '.'], dir)
  git(['commit', '-qm', 'base'], dir)
  git(['branch', '-M', branch], dir)
  return dir
}

after(() => {
  fs.rmSync(TEMP_ROOT, { recursive: true, force: true })
})

test('explicit base always wins', () => {
  assert.equal(
    resolveBaseBranch({ rootDir: TEMP_ROOT, explicitBase: 'staging' }),
    'staging'
  )
})

test('configured repository baseBranch wins over fallbacks', () => {
  initRepo('configured', 'develop')

  const base = resolveBaseBranch({
    rootDir: TEMP_ROOT,
    repository: { id: 'configured', path: 'configured', baseBranch: 'develop' }
  })

  assert.equal(base, 'develop')
})

test('origin/HEAD is used when no base is configured', () => {
  const dir = initRepo('origin-head', 'trunk')
  const remote = path.join(TEMP_ROOT, 'origin-head.git')
  git(['init', '-q', '--bare', remote], TEMP_ROOT)
  git(['remote', 'add', 'origin', remote], dir)
  git(['push', '-q', '-u', 'origin', 'trunk'], dir)
  git(['remote', 'set-head', 'origin', 'trunk'], dir)

  const base = resolveBaseBranch({
    rootDir: TEMP_ROOT,
    repository: { id: 'origin-head', path: 'origin-head' }
  })

  assert.equal(base, 'trunk')
})

test('falls back to an existing conventional branch', () => {
  initRepo('master-only', 'master')

  const base = resolveBaseBranch({
    rootDir: TEMP_ROOT,
    repository: { id: 'master-only', path: 'master-only' }
  })

  assert.equal(base, 'master')
})

test('ignores a configured branch that does not exist and uses a real one', () => {
  initRepo('stale-config', 'main')

  const base = resolveBaseBranch({
    rootDir: TEMP_ROOT,
    repository: { id: 'stale-config', path: 'stale-config', baseBranch: 'ghost' }
  })

  assert.equal(base, 'main')
})
