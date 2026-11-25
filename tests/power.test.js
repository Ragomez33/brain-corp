const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const { installPower, listPowers, readManifest } = require('../scripts/lib/powers')

const TEMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-corp-power-test-'))

function readConfig() {
  return JSON.parse(fs.readFileSync(path.join(TEMP_ROOT, '.brain', 'config.json'), 'utf8'))
}

after(() => {
  fs.rmSync(TEMP_ROOT, { recursive: true, force: true })
})

test('power list exposes the bundled packs', () => {
  const names = listPowers().map(power => power.name)
  assert.ok(names.includes('strict-tdd'))
  assert.ok(names.includes('parallel-cross-analyze'))
})

test('power add copies files and records manifest version', () => {
  const result = installPower({ workspaceDir: TEMP_ROOT, pack: 'strict-tdd' })
  const manifest = readManifest('strict-tdd')

  assert.equal(result.name, 'strict-tdd')
  assert.equal(result.version, manifest.version)
  assert.ok(fs.existsSync(path.join(TEMP_ROOT, '.brain', 'powers', 'strict-tdd.md')))
  assert.ok(fs.existsSync(path.join(TEMP_ROOT, '.opencode', 'commands', 'tdd.md')))

  const config = readConfig()
  assert.equal(config.superpowers.tdd, true)
  assert.equal(config.superpowers.packs['strict-tdd'].version, manifest.version)
})

test('power add is copy-if-absent and keeps user customizations', () => {
  const customFile = path.join(TEMP_ROOT, '.opencode', 'commands', 'tdd.md')
  fs.writeFileSync(customFile, 'user customization\n', 'utf8')

  const result = installPower({ workspaceDir: TEMP_ROOT, pack: 'strict-tdd' })

  assert.equal(fs.readFileSync(customFile, 'utf8'), 'user customization\n')
  assert.ok(result.skipped.some(file => file === customFile))
})

test('power add merges multiple packs without losing keys', () => {
  installPower({ workspaceDir: TEMP_ROOT, pack: 'parallel-cross-analyze' })
  const config = readConfig()

  assert.equal(config.superpowers.tdd, true)
  assert.equal(config.superpowers.parallelAnalysis, true)
  assert.ok(config.superpowers.packs['parallel-cross-analyze'])
})

test('power add rejects unknown packs', () => {
  assert.throws(
    () => installPower({ workspaceDir: TEMP_ROOT, pack: 'does-not-exist' }),
    /Unknown power/
  )
})
