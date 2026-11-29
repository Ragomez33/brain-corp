const fs = require('node:fs')
const path = require('node:path')

function brainDir(repoDir) {
  return path.join(repoDir, '.brain')
}

function activePath(repoDir) {
  return path.join(brainDir(repoDir), 'active.json')
}

function readActive(repoDir) {
  const file = activePath(repoDir)
  if (!fs.existsSync(file)) return null

  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    throw new Error(`Could not read ${path.relative(repoDir, file)}: ${error.message}`)
  }
}

function writeActive(repoDir, data) {
  const file = activePath(repoDir)
  fs.mkdirSync(path.dirname(file), { recursive: true })

  const payload = {
    ...data,
    updatedAt: new Date().toISOString()
  }

  fs.writeFileSync(file, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  return file
}

function updateActive(repoDir, updates) {
  const current = readActive(repoDir) || {}
  return writeActive(repoDir, { ...current, ...updates })
}

const BRAIN_GITIGNORE_ENTRIES = ['active.json', 'managed.json']

function ensureBrainGitignore(repoDir) {
  const file = path.join(brainDir(repoDir), '.gitignore')
  const missing = []

  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, `${BRAIN_GITIGNORE_ENTRIES.join('\n')}\n`, 'utf8')
    return { created: true, updated: false, path: file }
  }

  const current = fs.readFileSync(file, 'utf8')
  const lines = new Set(current.split(/\r?\n/).map(line => line.trim()))

  for (const entry of BRAIN_GITIGNORE_ENTRIES) {
    if (!lines.has(entry)) missing.push(entry)
  }

  if (missing.length === 0) return { created: false, updated: false, path: file }

  const suffix = current.endsWith('\n') || current.length === 0 ? '' : '\n'
  fs.writeFileSync(file, `${current}${suffix}${missing.join('\n')}\n`, 'utf8')
  return { created: false, updated: true, path: file }
}

module.exports = {
  activePath,
  brainDir,
  ensureBrainGitignore,
  readActive,
  updateActive,
  writeActive
}
