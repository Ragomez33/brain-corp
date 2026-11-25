const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const { participatesInRelationship, runContractGate } = require('../scripts/lib/contract-gate')

const TEMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-corp-gate-test-'))
const AUDIT_BUILD = path.join(__dirname, '..', 'dist', 'modules', 'audit', 'index.js')

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function writeFile(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content, 'utf8')
}

function writeMap(relationships) {
  writeFile(
    path.join(TEMP_ROOT, 'config', 'system-map.json'),
    JSON.stringify({
      repositories: [
        { id: 'api', name: 'api', path: 'api', role: 'provider' },
        { id: 'web', name: 'web', path: 'web', role: 'client' }
      ],
      relationships
    })
  )
}

function setupRepo() {
  const repo = path.join(TEMP_ROOT, 'api')
  fs.rmSync(repo, { recursive: true, force: true })

  git(['init', '-q'], TEMP_ROOT)
  fs.mkdirSync(repo, { recursive: true })
  git(['init', '-q'], repo)
  git(['config', 'user.email', 'test@brain-corp.local'], repo)
  git(['config', 'user.name', 'brain-corp test'], repo)
  writeFile(path.join(repo, 'schema.prisma'), 'model User {\n  id Int\n}\n')
  git(['add', '.'], repo)
  git(['commit', '-qm', 'base'], repo)
  git(['branch', '-M', 'main'], repo)
  git(['checkout', '-q', '-b', 'feature'], repo)
  writeFile(path.join(repo, 'schema.prisma'), 'model User {\n}\n')
  git(['add', '.'], repo)
  git(['commit', '-qm', 'change'], repo)
}

after(() => {
  fs.rmSync(TEMP_ROOT, { recursive: true, force: true })
})

test('participatesInRelationship handles shared and specific repositories', () => {
  const map = { relationships: [{ from: 'api', to: 'web' }] }

  assert.equal(participatesInRelationship(map, 'api'), true)
  assert.equal(participatesInRelationship(map, 'web'), true)
  assert.equal(participatesInRelationship(map, 'shared'), true)
  assert.equal(participatesInRelationship(map, 'standalone'), false)
})

test('contract gate is skipped when there is no relationship', () => {
  writeMap([])
  const result = runContractGate({ rootDir: TEMP_ROOT, repositoryId: 'api', base: 'main' })

  assert.equal(result.ran, false)
  assert.equal(result.reason, 'noRelationship')
})

test('contract gate can be disabled explicitly', () => {
  writeMap([{ from: 'api', to: 'web' }])
  const result = runContractGate({
    rootDir: TEMP_ROOT,
    repositoryId: 'api',
    base: 'main',
    disabled: true
  })

  assert.equal(result.ran, false)
  assert.equal(result.reason, 'noGate')
})

test('contract gate blocks high-severity findings against the base ref', { skip: !fs.existsSync(AUDIT_BUILD) }, () => {
  writeMap([{ from: 'api', to: 'web' }])
  setupRepo()

  const result = runContractGate({ rootDir: TEMP_ROOT, repositoryId: 'api', base: 'main' })

  assert.equal(result.ran, true)
  assert.equal(result.blocked, true)
  assert.ok(result.blocking.length >= 1)
  assert.equal(result.blocking[0].severity, 'high')
})
