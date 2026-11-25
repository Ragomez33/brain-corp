const fs = require('node:fs')
const path = require('node:path')
const { readProjectConfig, writeProjectConfig } = require('./config')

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

function copyTree(source, target, { overwrite = false } = {}) {
  if (!fs.existsSync(source)) return { created: [], skipped: [] }

  const created = []
  const skipped = []

  function walk(currentSource, currentTarget) {
    fs.mkdirSync(currentTarget, { recursive: true })

    for (const entry of fs.readdirSync(currentSource, { withFileTypes: true })) {
      const sourcePath = path.join(currentSource, entry.name)
      const targetPath = path.join(currentTarget, entry.name)

      if (entry.isDirectory()) {
        walk(sourcePath, targetPath)
      } else if (entry.isFile()) {
        if (fs.existsSync(targetPath) && !overwrite) {
          skipped.push(targetPath)
          continue
        }

        fs.mkdirSync(path.dirname(targetPath), { recursive: true })
        fs.copyFileSync(sourcePath, targetPath)

        try {
          fs.chmodSync(targetPath, fs.statSync(sourcePath).mode)
        } catch {
          // POSIX permissions do not apply on Windows.
        }

        created.push(targetPath)
      }
    }
  }

  walk(source, target)
  return { created, skipped }
}

function installPower({ workspaceDir = process.cwd(), pack, overwrite = false } = {}) {
  const manifest = readManifest(pack)

  if (!manifest) {
    throw new Error(`Unknown power "${pack}". Run "brain power list" to see available packs.`)
  }

  const result = copyTree(path.join(manifest.dir, FILES_DIR), workspaceDir, { overwrite })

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

  return {
    name: manifest.name,
    version: manifest.version,
    description: manifest.description,
    installed: true,
    created: result.created,
    skipped: result.skipped,
    configFile,
    superpowers,
    syncRequired: superpowers.parallelAnalysis === true
  }
}

module.exports = {
  POWERS_DIR,
  deepMerge,
  installPower,
  listPowers,
  readManifest
}
