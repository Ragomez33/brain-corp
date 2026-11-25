const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const BASE_FIELDS = [
  'baseBranch',
  'base_branch',
  'defaultBranch',
  'default_branch',
  'base'
]
const FALLBACK_BRANCHES = ['main', 'master', 'develop', 'staging']

function runGit(args, cwd) {
  try {
    return execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
  } catch {
    return null
  }
}

function configuredBase(repository) {
  if (!repository) return null

  for (const field of BASE_FIELDS) {
    const value = repository[field]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }

  return null
}

function originHead(repoDir) {
  const ref = runGit(['symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD'], repoDir)
  if (!ref) return null
  return ref.replace(/^origin\//, '')
}

function branchExists(repoDir, branch) {
  if (!branch) return false
  if (runGit(['rev-parse', '--verify', `${branch}^{commit}`], repoDir)) return true
  if (runGit(['rev-parse', '--verify', `origin/${branch}^{commit}`], repoDir)) return true
  return false
}

function resolveBaseBranch({
  rootDir = process.cwd(),
  repository = null,
  explicitBase = null,
  fallbacks = FALLBACK_BRANCHES
} = {}) {
  const explicit = String(explicitBase || '').trim()
  if (explicit) return explicit

  const configured = configuredBase(repository)
  const repoDir = repository?.path ? path.resolve(rootDir, repository.path) : rootDir
  const gitAvailable = fs.existsSync(repoDir)

  if (configured && (!gitAvailable || branchExists(repoDir, configured))) {
    return configured
  }

  if (gitAvailable) {
    const head = originHead(repoDir)
    if (head) return head

    for (const candidate of fallbacks) {
      if (branchExists(repoDir, candidate)) return candidate
    }
  }

  return configured || fallbacks[0] || 'main'
}

module.exports = {
  BASE_FIELDS,
  FALLBACK_BRANCHES,
  branchExists,
  configuredBase,
  originHead,
  resolveBaseBranch
}
