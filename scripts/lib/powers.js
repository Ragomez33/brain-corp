const fs = require('node:fs')
const path = require('node:path')
const { readProjectConfig, writeProjectConfig } = require('./config')
const { copyDirectory } = require('./file-copy')
const { hashFile, recordManagedResults } = require('./managed')
const { compareVersions } = require('./update-check')

const PACKAGE_ROOT = path.resolve(__dirname, '..', '..')
const POWERS_DIR = path.join(PACKAGE_ROOT, 'templates', 'powers')
const FILES_DIR = 'files'

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function deepMerge(base, patch) {
  const result = { ...(isPlainObject(base) ? base : {}) }

  for (const [key, value] of Object.entries(isPlainObject(patch) ? patch : {})) {
    if (isPlainObject(value) && isPlainObject(result[key])) {
      result[key] = deepMerge(result[key], value)
    } else {
      result[key] = value
    }
  }

  return result
}

function listPowers() {
  if (!fs.existsSync(POWERS_DIR)) return []

  return fs
    .readdirSync(POWERS_DIR, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => readManifest(entry.name))
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name))
}

function readManifest(pack) {
  const name = String(pack || '').trim()
  if (!name) return null

  const file = path.join(POWERS_DIR, name, 'manifest.json')
  if (!fs.existsSync(file)) return null

  let parsed

  try {
    parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(`Invalid manifest for power "${name}": ${error.message}`)
  }

  return {
    name: String(parsed.name || name),
    version: String(parsed.version || '0.0.0'),
    description: String(parsed.description || ''),
    config: isPlainObject(parsed.config) ? parsed.config : {},
    dir: path.join(POWERS_DIR, name)
  }
}

function listPackFiles(manifest) {
  const filesRoot = path.join(manifest.dir, FILES_DIR)
  if (!fs.existsSync(filesRoot)) return []

  const collected = []

  function walk(current, relative) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const nextRelative = relative ? `${relative}/${entry.name}` : entry.name
      const absolute = path.join(current, entry.name)

      if (entry.isDirectory()) {
        walk(absolute, nextRelative)
      } else if (entry.isFile()) {
        collected.push({ relative: nextRelative, source: absolute })
      }
    }
  }

  walk(filesRoot, '')
  return collected
}

function readInstalledPacks(workspaceDir) {
  const config = readProjectConfig(workspaceDir)
  const packs = config?.superpowers?.packs
  return isPlainObject(packs) ? packs : {}
}

function getPowerStatus({ workspaceDir = process.cwd() } = {}) {
  const installed = readInstalledPacks(workspaceDir)
  const bundled = listPowers()
  const bundledByName = new Map(bundled.map(manifest => [manifest.name, manifest]))

  const packs = Object.entries(installed).map(([name, record]) => {
    const manifest = bundledByName.get(name) || null
    const installedVersion = String(record?.version || '0.0.0')
    const bundledVersion = manifest ? manifest.version : null
    const outdated = manifest ? compareVersions(bundledVersion, installedVersion) > 0 : false
    const files = manifest ? listPackFiles(manifest) : []
    const missing = []
    const drifted = []

    for (const file of files) {
      const target = path.join(workspaceDir, file.relative)
      const currentHash = hashFile(target)

      if (!currentHash) {
        missing.push(file.relative)
      } else if (manifest && hashFile(file.source) !== currentHash) {
        drifted.push(file.relative)
      }
    }

    return {
      name,
      installedVersion,
      bundledVersion,
      outdated,
      missingPack: !manifest,
      files: { total: files.length, missing, drifted }
    }
  })

  return {
    packs,
    notInstalled: bundled.filter(manifest => !installed[manifest.name]).map(manifest => manifest.name),
    stale: packs.some(pack => pack.outdated || pack.missingPack || pack.files.missing.length > 0)
  }
}

function installPower({
  workspaceDir = process.cwd(),
  pack,
  overwrite = false,
  strategy = null,
  recordManaged = true
} = {}) {
  const manifest = readManifest(pack)

  if (!manifest) {
    throw new Error(`Unknown power "${pack}". Run "brain power list" to see available packs.`)
  }

  const copyOptions = { overwrite, strategy }
  const results = copyDirectory(path.join(manifest.dir, FILES_DIR), workspaceDir, copyOptions)

  const current = readProjectConfig(workspaceDir)
  const patched = deepMerge(current, manifest.config)
  const superpowers = { ...(isPlainObject(patched.superpowers) ? patched.superpowers : {}) }
  superpowers.packs = {
    ...(isPlainObject(superpowers.packs) ? superpowers.packs : {}),
    [manifest.name]: {
      version: manifest.version,
      installedAt: new Date().toISOString()
    }
  }

  const configFile = writeProjectConfig(workspaceDir, { superpowers })

  if (recordManaged) {
    recordManagedResults(workspaceDir, results, { pack: manifest.name })
  }

  const requiredSync = Boolean(manifest.config?.superpowers?.parallelAnalysis === true)

  return {
    name: manifest.name,
    version: manifest.version,
    description: manifest.description,
    installed: true,
    created: results.filter(result => result.created).map(result => result.path),
    skipped: results.filter(result => !result.created).map(result => result.path),
    unchanged: results.filter(result => result.status === 'unchanged').map(result => result.path),
    conflicts: results.filter(result => result.status === 'conflict').map(result => result.path),
    results,
    configFile,
    superpowers,
    syncRequired: requiredSync
  }
}

module.exports = {
  POWERS_DIR,
  deepMerge,
  getPowerStatus,
  installPower,
  listPackFiles,
  listPowers,
  readInstalledPacks,
  readManifest
}
