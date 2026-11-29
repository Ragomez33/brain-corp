#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')
const { t } = require('./lib/i18n')
const { readEngineVersion } = require('./lib/engine-version')
const {
  createManagedStrategy,
  readManaged,
  relativePath,
  writeConflictCopies
} = require('./lib/managed')
const {
  getPowerStatus,
  installPower,
  readInstalledPacks
} = require('./lib/powers')
const { provisionAgentAssets } = require('./lib/agent-provision')

const CONFIG_FILE = '.brainrc.json'
const DEFAULT_AGENT = 'opencode'

function fail(message) {
  console.error(`[upgrade] ${message}`)
  process.exit(1)
}

function printHelp() {
  console.log(
    t('upgrade.help', { engine: readEngineVersion() || 'unknown', default: DEFAULT_AGENT })
  )
}

function parseArgs(argv) {
  const args = {
    root: process.cwd(),
    agent: null,
    force: false,
    check: false,
    json: false,
    help: false
  }

  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index]
    const next = () => {
      const value = argv[index + 1]
      if (value === undefined || value.startsWith('--')) fail(t('upgrade.missingValue', { option: current }))
      index += 1
      return value
    }

    if (current === '--root') args.root = path.resolve(next())
    else if (current === '--agent') args.agent = next()
    else if (current === '--force' || current === '--overwrite') args.force = true
    else if (current === '--check') args.check = true
    else if (current === '--json') args.json = true
    else if (current === '--help' || current === '-h') args.help = true
    else fail(t('upgrade.unknownOption', { option: current }))
  }

  return args
}

function readConfig(rootDir) {
  const file = path.join(rootDir, CONFIG_FILE)
  if (!fs.existsSync(file)) return {}

  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

function resolveAgent({ rootDir, agent }) {
  if (agent) return String(agent).toLowerCase()
  const config = readConfig(rootDir)
  return String(config.defaultAgent || config.lastSession?.agent || DEFAULT_AGENT).toLowerCase()
}

function summarize(results) {
  const created = results.filter(result => result.created).length
  const unchanged = results.filter(result => result.status === 'unchanged').length
  const conflicts = results.filter(result => result.status === 'conflict')
  return { created, unchanged, conflicts }
}

function upgrade({ rootDir, agent, force = false }) {
  const engineVersion = readEngineVersion()
  const previous = readManaged(rootDir).engineVersion
  const strategy = createManagedStrategy({ rootDir, force })
  const installedPacks = Object.keys(readInstalledPacks(rootDir))
  const allResults = []
  const packResults = []
  const errors = []

  for (const pack of installedPacks) {
    try {
      const result = installPower({ workspaceDir: rootDir, pack, strategy, recordManaged: true })
      allResults.push(...result.results)
      packResults.push({ name: pack, version: result.version })
    } catch (error) {
      errors.push({ pack, error: error.message })
    }
  }

  const provisioned = provisionAgentAssets({
    agent,
    workspaceDir: rootDir,
    strategy,
    engineVersion,
    recordManaged: true
  })
  allResults.push(...provisioned.results)

  const conflicts = writeConflictCopies(allResults)
  const summary = summarize(allResults)

  return {
    engineVersion,
    previousEngineVersion: previous,
    agent,
    packs: packResults,
    updated: summary.created,
    unchanged: summary.unchanged,
    conflicts,
    errors,
    results: allResults
  }
}

function check({ rootDir }) {
  const engineVersion = readEngineVersion()
  const managed = readManaged(rootDir)
  const status = getPowerStatus({ workspaceDir: rootDir })
  const outdatedAssets = Boolean(
    managed.engineVersion && engineVersion && managed.engineVersion !== engineVersion
  )

  return {
    engineVersion,
    assetsVersion: managed.engineVersion,
    outdatedAssets,
    packs: status.packs,
    notInstalled: status.notInstalled,
    stale: status.stale || outdatedAssets
  }
}

function printCheck(result) {
  console.log(t('upgrade.checkEngine', { engine: result.engineVersion || 'unknown' }))
  console.log(
    t('upgrade.checkAssets', { assets: result.assetsVersion || t('upgrade.neverSynced') })
  )
  console.log(
    result.stale ? t('upgrade.checkStale') : t('upgrade.checkCurrent')
  )

  for (const pack of result.packs) {
    const state = pack.missingPack
      ? t('power.statusMissingPack')
      : pack.outdated
        ? t('power.statusOutdated')
        : t('power.statusCurrent')
    console.log(`  ${pack.name.padEnd(24)} ${pack.installedVersion} -> ${pack.bundledVersion || '?'} · ${state}`)
  }

  if (result.notInstalled.length > 0) {
    console.log(t('power.statusNotInstalled', { packs: result.notInstalled.join(', ') }))
  }
}

function printSummary({ rootDir, result }) {
  console.log(
    t('upgrade.engine', {
      current: result.engineVersion || 'unknown',
      previous: result.previousEngineVersion || t('upgrade.neverSynced')
    })
  )
  console.log(t('upgrade.packs', { count: result.packs.length }))
  console.log(
    t('upgrade.summary', {
      updated: result.updated,
      unchanged: result.unchanged,
      conflicts: result.conflicts.length
    })
  )

  for (const conflict of result.conflicts) {
    console.log(
      t('upgrade.conflict', {
        file: relativePath(rootDir, conflict.path),
        copy: relativePath(rootDir, conflict.conflictCopy)
      })
    )
  }

  for (const error of result.errors || []) {
    console.warn(t('upgrade.packFailed', { pack: error.pack, error: error.error }))
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help) {
    printHelp()
    return
  }

  if (!fs.existsSync(args.root)) fail(t('upgrade.missingWorkspace', { root: args.root }))

  if (args.check) {
    const result = check({ rootDir: args.root })
    if (args.json) {
      console.log(JSON.stringify(result, null, 2))
      return
    }
    printCheck(result)
    return
  }

  const agent = resolveAgent({ rootDir: args.root, agent: args.agent })
  const result = upgrade({ rootDir: args.root, agent, force: args.force })

  if (args.json) {
    console.log(JSON.stringify({ ...result, results: undefined }, null, 2))
    return
  }

  printSummary({ rootDir: args.root, result })
}

if (require.main === module) {
  try {
    main()
  } catch (error) {
    fail(error.message)
  }
}

module.exports = {
  check,
  main,
  parseArgs,
  resolveAgent,
  upgrade
}
