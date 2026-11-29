const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const SCHEMA_VERSION = 1
const MANAGED_RELATIVE_PATH = path.join('.brain', 'managed.json')

function managedPath(rootDir = process.cwd()) {
  return path.join(rootDir, MANAGED_RELATIVE_PATH)
}

function emptyManaged() {
  return {
    schema: SCHEMA_VERSION,
    engineVersion: null,
    updatedAt: null,
    files: {}
  }
}

function readManaged(rootDir = process.cwd()) {
  const file = managedPath(rootDir)
  if (!fs.existsSync(file)) return emptyManaged()

  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    return {
      schema: SCHEMA_VERSION,
      engineVersion: typeof parsed.engineVersion === 'string' ? parsed.engineVersion : null,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
      files: parsed && typeof parsed.files === 'object' && parsed.files ? parsed.files : {}
    }
  } catch {
    return emptyManaged()
  }
}

function writeManaged(rootDir, data) {
  const file = managedPath(rootDir)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  return file
}

function hashContent(content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

function hashFile(file) {
  try {
    return hashContent(fs.readFileSync(file))
  } catch {
    return null
  }
}

function relativePath(rootDir, file) {
  return path.relative(rootDir, file).split(path.sep).join('/')
}

function isFile(file) {
  try {
    return fs.statSync(file).isFile()
  } catch {
    return false
  }
}

function recordManagedResults(
  rootDir,
  results,
  { engineVersion = null, refreshEngineVersion = false, pack = null } = {}
) {
  const managed = readManaged(rootDir)
  const previousEngineVersion = managed.engineVersion
  const now = new Date().toISOString()

  for (const result of Array.isArray(results) ? results : []) {
    if (!result || !result.source || !result.path || !isFile(result.path)) continue

    const relative = relativePath(rootDir, result.path)
    const currentHash = hashFile(result.path)
    const sourceHash = hashFile(result.source)
    const status = result.status || (result.created ? 'created' : 'skipped')

    if (status === 'created' || status === 'updated' || status === 'unchanged') {
      managed.files[relative] = {
        hash: currentHash,
        sourceHash,
        status: 'managed',
        engineVersion: engineVersion || managed.engineVersion || null,
        ...(pack ? { pack } : {}),
        updatedAt: now
      }
      continue
    }

    if (status === 'skipped' && !managed.files[relative] && sourceHash && currentHash === sourceHash) {
      managed.files[relative] = {
        hash: currentHash,
        sourceHash,
        status: 'managed',
        engineVersion: engineVersion || managed.engineVersion || null,
        ...(pack ? { pack } : {}),
        updatedAt: now
      }
    }
  }

  if (!managed.engineVersion || refreshEngineVersion || managed.engineVersion === engineVersion) {
    managed.engineVersion = engineVersion || managed.engineVersion
  }

  managed.updatedAt = now
  writeManaged(rootDir, managed)

  return {
    managed,
    previousEngineVersion,
    engineVersion: managed.engineVersion,
    upgradeRecommended: Boolean(
      engineVersion &&
        previousEngineVersion &&
        previousEngineVersion !== engineVersion &&
        !refreshEngineVersion
    )
  }
}

function createManagedStrategy({ rootDir = process.cwd(), force = false } = {}) {
  return (source, target) => {
    if (force) return 'write'
    if (!fs.existsSync(target)) return 'write'

    const sourceHash = hashFile(source)
    const targetHash = hashFile(target)

    if (sourceHash && targetHash && sourceHash === targetHash) return 'keep'

    const managed = readManaged(rootDir)
    const entry = managed.files[relativePath(rootDir, target)]
    if (entry && entry.hash && entry.hash === targetHash) return 'write'

    return 'conflict'
  }
}

function writeConflictCopies(results) {
  const conflicts = []

  for (const result of Array.isArray(results) ? results : []) {
    if (!result || result.status !== 'conflict' || !result.source || !result.path) continue

    const target = `${result.path}.new`
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(result.source, target)
    conflicts.push({ path: result.path, conflictCopy: target })
  }

  return conflicts
}

module.exports = {
  MANAGED_RELATIVE_PATH,
  SCHEMA_VERSION,
  createManagedStrategy,
  hashContent,
  hashFile,
  managedPath,
  readManaged,
  recordManagedResults,
  relativePath,
  writeConflictCopies,
  writeManaged
}
