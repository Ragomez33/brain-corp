const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test, after } = require('node:test')
const assert = require('node:assert/strict')

const { installPower, getPowerStatus } = require('../scripts/lib/powers')
const { readManaged, writeManaged, managedPath } = require('../scripts/lib/managed')
const { provisionAgentAssets } = require('../scripts/lib/agent-provision')
const { readEngineVersion } = require('../scripts/lib/engine-version')
const { upgrade, check } = require('../scripts/upgrade')

const ROOTS = []

function tempRoot(name) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `brain-corp-${name}-`))
  ROOTS.push(root)
  return root
}

function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function setInstalledVersion(root, pack, version) {
  const file = path.join(root, '.brain', 'config.json')
  const config = readJson(file)
  config.superpowers.packs[pack].version = version
  writeJson(file, config)
}

after(() => {
  for (const root of ROOTS) fs.rmSync(root, { recursive: true, force: true })
})

test('power add only requires agents:sync for the parallel pack', () => {
  const root = tempRoot('sync-flag')

  const tdd = installPower({ workspaceDir: root, pack: 'strict-tdd' })
  assert.equal(tdd.syncRequired, false)

  const parallel = installPower({ workspaceDir: root, pack: 'parallel-cross-analyze' })
  assert.equal(parallel.syncRequired, true)
})

test('power status reports current, missing and drifted files', () => {
  const root = tempRoot('status')
  installPower({ workspaceDir: root, pack: 'strict-tdd' })

  let status = getPowerStatus({ workspaceDir: root })
  assert.equal(status.stale, false)
  assert.equal(status.packs[0].outdated, false)
  assert.deepEqual(status.packs[0].files.missing, [])
  assert.ok(status.notInstalled.includes('parallel-cross-analyze'))

  fs.rmSync(path.join(root, '.opencode', 'commands', 'tdd.md'))
  fs.writeFileSync(path.join(root, '.cursor', 'rules', 'strict-tdd.mdc'), 'custom\n', 'utf8')
  setInstalledVersion(root, 'strict-tdd', '0.0.1')

  status = getPowerStatus({ workspaceDir: root })
  assert.equal(status.stale, true)
  assert.equal(status.packs[0].outdated, true)
  assert.ok(status.packs[0].files.missing.includes('.opencode/commands/tdd.md'))
  assert.ok(status.packs[0].files.drifted.includes('.cursor/rules/strict-tdd.mdc'))
})

test('managed manifest records pack files', () => {
  const root = tempRoot('managed-record')
  installPower({ workspaceDir: root, pack: 'strict-tdd' })

  const managed = readManaged(root)
  assert.ok(fs.existsSync(managedPath(root)))
  assert.equal(managed.files['.opencode/commands/tdd.md'].pack, 'strict-tdd')
})

test('upgrade keeps customized files and writes the incoming version as .new', () => {
  const root = tempRoot('upgrade-conflict')
  installPower({ workspaceDir: root, pack: 'strict-tdd' })

  const customized = path.join(root, '.opencode', 'commands', 'tdd.md')
  fs.writeFileSync(customized, 'user customization\n', 'utf8')

  const result = upgrade({ rootDir: root, agent: 'opencode' })

  assert.equal(result.conflicts.length, 1)
  assert.equal(fs.readFileSync(customized, 'utf8'), 'user customization\n')
  assert.ok(fs.existsSync(`${customized}.new`))
})

test('upgrade refreshes managed files and updates the engine version', () => {
  const root = tempRoot('upgrade-refresh')
  installPower({ workspaceDir: root, pack: 'strict-tdd' })
  writeManaged(root, { ...readManaged(root), engineVersion: '0.0.1' })

  const result = upgrade({ rootDir: root, agent: 'opencode' })

  assert.equal(result.engineVersion, readEngineVersion())
  assert.equal(readManaged(root).engineVersion, readEngineVersion())
  assert.equal(result.conflicts.length, 0)
})

test('upgrade --force overwrites customized files', () => {
  const root = tempRoot('upgrade-force')
  installPower({ workspaceDir: root, pack: 'strict-tdd' })

  const customized = path.join(root, '.opencode', 'commands', 'tdd.md')
  fs.writeFileSync(customized, 'user customization\n', 'utf8')

  const result = upgrade({ rootDir: root, agent: 'opencode', force: true })

  assert.equal(result.conflicts.length, 0)
  assert.notEqual(fs.readFileSync(customized, 'utf8'), 'user customization\n')
})

test('check flags outdated assets without writing', () => {
  const root = tempRoot('upgrade-check')
  installPower({ workspaceDir: root, pack: 'strict-tdd' })
  writeManaged(root, { ...readManaged(root), engineVersion: '0.0.1' })

  const result = check({ rootDir: root })

  assert.equal(result.outdatedAssets, true)
  assert.equal(result.stale, true)
  assert.equal(readManaged(root).engineVersion, '0.0.1')
})

test('parallel subagents are provisioned for every supported engine', () => {
  const targets = {
    claude: '.claude/agents/provider-auditor.md',
    opencode: '.opencode/agent/provider-auditor.md',
    cursor: '.cursor/agents/provider-auditor.md',
    antigravity: '.antigravity/agents/provider-auditor.md'
  }

  for (const [agent, relative] of Object.entries(targets)) {
    const root = tempRoot(`subagents-${agent}`)
    writeJson(path.join(root, '.brain', 'config.json'), {
      superpowers: { parallelAnalysis: true }
    })

    provisionAgentAssets({ agent, workspaceDir: root, language: 'en' })

    assert.ok(
      fs.existsSync(path.join(root, relative)),
      `${agent} should receive ${relative}`
    )
  }
})

test('subagents are skipped when parallel analysis is disabled', () => {
  const root = tempRoot('subagents-off')

  const result = provisionAgentAssets({ agent: 'opencode', workspaceDir: root, language: 'en' })
  assert.ok(!fs.existsSync(path.join(root, '.opencode', 'agent')))
  assert.equal(result.conflicts.length, 0)
})
