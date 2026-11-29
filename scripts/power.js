#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')
const { getPowerStatus, installPower, listPowers } = require('./lib/powers')
const { t } = require('./lib/i18n')

const COMMANDS = ['add', 'list', 'status']

function fail(message) {
  console.error(`[power] ${message}`)
  process.exit(1)
}

function printHelp() {
  console.log(t('power.help'))
}

function parseArgs(argv) {
  const args = {
    command: null,
    pack: null,
    root: process.cwd(),
    overwrite: false,
    json: false,
    help: false
  }

  const positional = []

  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index]
    const next = () => {
      const value = argv[index + 1]
      if (value === undefined || value.startsWith('--')) {
        fail(t('power.missingValue', { option: current }))
      }
      index += 1
      return value
    }

    if (current === '--root') args.root = path.resolve(next())
    else if (current === '--overwrite') args.overwrite = true
    else if (current === '--json') args.json = true
    else if (current === '--help' || current === '-h') args.help = true
    else if (current.startsWith('-')) fail(t('power.unknownOption', { option: current }))
    else positional.push(current)
  }

  args.command = positional[0] || null
  args.pack = positional[1] || null

  return args
}

function listCommand(args) {
  const powers = listPowers()

  if (args.json) {
    console.log(
      JSON.stringify(
        powers.map(power => ({
          name: power.name,
          version: power.version,
          description: power.description
        })),
        null,
        2
      )
    )
    return
  }

  if (powers.length === 0) {
    console.log(t('power.listEmpty'))
    return
  }

  console.log(t('power.listHeader'))

  for (const power of powers) {
    console.log(`  ${power.name.padEnd(24)} ${power.version.padEnd(8)} ${power.description}`)
  }
}

function statusCommand(args) {
  const status = getPowerStatus({ workspaceDir: args.root })

  if (args.json) {
    console.log(JSON.stringify(status, null, 2))
    return
  }

  if (status.packs.length === 0) {
    console.log(t('power.statusEmpty'))
  } else {
    console.log(t('power.statusHeader'))

    for (const pack of status.packs) {
      const parts = [
        t('power.statusInstalled', {
          installed: pack.installedVersion,
          bundled: pack.missingPack ? t('power.statusUnavailable') : pack.bundledVersion
        })
      ]

      if (pack.missingPack) parts.push(t('power.statusMissingPack'))
      else if (pack.outdated) parts.push(t('power.statusOutdated'))
      else parts.push(t('power.statusCurrent'))

      if (pack.files.missing.length > 0) {
        parts.push(t('power.statusFilesMissing', { count: pack.files.missing.length }))
      }

      if (pack.files.drifted.length > 0) {
        parts.push(t('power.statusFilesDrifted', { count: pack.files.drifted.length }))
      }

      console.log(`  ${pack.name.padEnd(24)} ${parts.join(' · ')}`)
    }
  }

  if (status.notInstalled.length > 0) {
    console.log(t('power.statusNotInstalled', { packs: status.notInstalled.join(', ') }))
  }

  if (status.stale) {
    console.log(t('power.statusUpgradeHint'))
  }
}

function addCommand(args) {
  if (!args.pack) fail(t('power.missingPack'))

  const result = installPower({
    workspaceDir: args.root,
    pack: args.pack,
    overwrite: args.overwrite
  })

  if (args.json) {
    console.log(JSON.stringify(result, null, 2))
    return
  }

  console.log(
    t('power.installed', {
      name: result.name,
      version: result.version,
      created: result.created.length,
      skipped: result.skipped.length
    })
  )

  for (const file of result.created) {
    console.log(`  + ${path.relative(args.root, file)}`)
  }

  console.log(t('power.configUpdated', { file: path.relative(args.root, result.configFile) }))

  if (result.syncRequired) {
    console.log(t('power.syncHint'))
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help || !args.command) {
    printHelp()
    if (!args.command && !args.help) process.exitCode = 1
    return
  }

  if (!COMMANDS.includes(args.command)) {
    fail(t('power.unknownCommand', { name: args.command, commands: COMMANDS.join(', ') }))
  }

  if (!fs.existsSync(args.root)) fail(t('power.missingWorkspace', { root: args.root }))

  if (args.command === 'list') listCommand(args)
  else if (args.command === 'status') statusCommand(args)
  else addCommand(args)
}

try {
  main()
} catch (error) {
  fail(error.message)
}
