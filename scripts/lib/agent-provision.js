const path = require('node:path')
const { provisionBrainAssets } = require('./brain/templates')
const { ensureWorkspaceGitignore } = require('./workspace-gitignore')
const { readProjectConfig, resolveLanguage } = require('./config')
const { copyDirectory, copyFile, ensureDirectory } = require('./file-copy')
const { recordManagedResults } = require('./managed')
const { readEngineVersion } = require('./engine-version')

const PACKAGE_ROOT = path.resolve(__dirname, '..', '..')
const AGENTS_ASSETS_DIR = path.join(PACKAGE_ROOT, 'templates', 'agents')

const TICKET_STATES = ['backlog', 'in-analysis', 'ready', 'done']
const ASSET_LANGUAGES = ['en', 'es']

const PARALLEL_SUBAGENT_TARGETS = {
  claude: { source: 'claude', target: ['.claude', 'agents'] },
  opencode: { source: 'opencode', target: ['.opencode', 'agent'] },
  cursor: { source: 'opencode', target: ['.cursor', 'agents'] },
  antigravity: { source: 'opencode', target: ['.antigravity', 'agents'] }
}

function normalizeAssetLanguage(language) {
  const value = String(language || '').toLowerCase()
  return ASSET_LANGUAGES.includes(value) ? value : 'en'
}

function assetsDir(language) {
  return path.join(AGENTS_ASSETS_DIR, normalizeAssetLanguage(language))
}

function ensureTicketStructure(workspaceDir) {
  const results = []

  for (const state of TICKET_STATES) {
    const directory = path.join(workspaceDir, '.agents', 'tickets', state)
    ensureDirectory(directory)
    results.push({ created: false, path: directory })
  }

  return results
}

function provisionCoreAssets({
  workspaceDir = process.cwd(),
  overwrite = false,
  strategy = null,
  language,
  engineVersion = null
} = {}) {
  const resolvedLanguage = normalizeAssetLanguage(language || resolveLanguage(workspaceDir))
  const source = assetsDir(resolvedLanguage)
  const copyOptions = { overwrite, strategy }
  const results = []

  results.push(
    ...copyDirectory(path.join(source, 'prompts'), path.join(workspaceDir, '.agents', 'prompts'), copyOptions)
  )

  results.push(
    ...copyDirectory(path.join(source, 'skills'), path.join(workspaceDir, '.agents', 'skills'), copyOptions)
  )

  results.push(copyFile(path.join(source, 'AGENTS.md'), path.join(workspaceDir, 'AGENTS.md'), copyOptions))

  results.push(
    ...provisionBrainAssets(workspaceDir, { overwrite, strategy, language: resolvedLanguage, engineVersion })
  )
  results.push(...ensureTicketStructure(workspaceDir))

  const gitignore = ensureWorkspaceGitignore(workspaceDir)
  results.push({
    created: gitignore.created,
    updated: gitignore.updated,
    path: gitignore.path
  })

  return results
}

function provisionOpencodeCommands(workspaceDir, copyOptions, language) {
  return copyDirectory(
    path.join(assetsDir(language), 'commands'),
    path.join(workspaceDir, '.opencode', 'commands'),
    copyOptions
  )
}

function provisionClaude(workspaceDir, copyOptions, language) {
  const source = assetsDir(language)
  const results = copyDirectory(
    path.join(source, 'commands'),
    path.join(workspaceDir, '.claude', 'commands'),
    copyOptions
  )

  results.push(
    copyFile(path.join(source, 'CLAUDE.md'), path.join(workspaceDir, 'CLAUDE.md'), copyOptions)
  )

  return results
}

function provisionCursor(workspaceDir, copyOptions, language) {
  const source = assetsDir(language)
  const results = [
    copyFile(path.join(source, 'AGENTS.md'), path.join(workspaceDir, 'AGENTS.md'), copyOptions)
  ]

  results.push(
    copyFile(
      path.join(source, 'rules', 'cursor.mdc'),
      path.join(workspaceDir, '.cursor', 'rules', 'brain-corp.mdc'),
      copyOptions
    )
  )

  return results
}

function provisionAntigravity(workspaceDir, copyOptions, language) {
  const source = assetsDir(language)
  const results = [
    copyFile(path.join(source, 'AGENTS.md'), path.join(workspaceDir, 'AGENTS.md'), copyOptions)
  ]

  results.push(
    copyFile(
      path.join(source, 'rules', 'antigravity.md'),
      path.join(workspaceDir, '.antigravity', 'rules', 'brain-corp.md'),
      copyOptions
    )
  )

  return results
}

function isParallelAnalysisEnabled(workspaceDir) {
  const config = readProjectConfig(workspaceDir)
  return Boolean(config?.superpowers?.parallelAnalysis === true)
}

function resolveSubagentTarget(agent) {
  return Object.entries(PARALLEL_SUBAGENT_TARGETS).find(([key]) =>
    agent.includes(key)
  )?.[1]
}

function provisionParallelSubagents(workspaceDir, copyOptions, language, agent) {
  if (!isParallelAnalysisEnabled(workspaceDir)) return []

  const target = resolveSubagentTarget(agent)
  if (!target) return []

  const source = path.join(assetsDir(language), 'subagents')
  return copyDirectory(
    path.join(source, target.source),
    path.join(workspaceDir, ...target.target),
    copyOptions
  )
}

function provisionAgentAssets({
  agent = 'opencode',
  workspaceDir = process.cwd(),
  overwrite = false,
  strategy = null,
  language,
  engineVersion = null,
  recordManaged = true
} = {}) {
  const normalizedAgent = String(agent || 'opencode').toLowerCase()
  const resolvedLanguage = normalizeAssetLanguage(language || resolveLanguage(workspaceDir))
  const resolvedVersion = engineVersion || readEngineVersion()
  const copyOptions = { overwrite, strategy }
  const results = provisionCoreAssets({
    workspaceDir,
    overwrite,
    strategy,
    language: resolvedLanguage,
    engineVersion: resolvedVersion
  })

  if (normalizedAgent.includes('opencode')) {
    results.push(...provisionOpencodeCommands(workspaceDir, copyOptions, resolvedLanguage))
  } else if (normalizedAgent.includes('claude')) {
    results.push(...provisionClaude(workspaceDir, copyOptions, resolvedLanguage))
  } else if (normalizedAgent.includes('cursor')) {
    results.push(...provisionCursor(workspaceDir, copyOptions, resolvedLanguage))
  } else if (normalizedAgent.includes('antigravity')) {
    results.push(...provisionAntigravity(workspaceDir, copyOptions, resolvedLanguage))
  }

  results.push(...provisionParallelSubagents(workspaceDir, copyOptions, resolvedLanguage, normalizedAgent))

  const created = results.filter(result => result.created)
  const skipped = results.filter(result => !result.created)
  const unchanged = results.filter(result => result.status === 'unchanged')
  const conflicts = results.filter(result => result.status === 'conflict')

  const managed = recordManaged
    ? recordManagedResults(workspaceDir, results, {
        engineVersion: resolvedVersion,
        refreshEngineVersion: Boolean(strategy)
      })
    : null

  return {
    agent: normalizedAgent,
    workspaceDir,
    language: resolvedLanguage,
    created,
    skipped,
    unchanged,
    conflicts,
    results,
    engineVersion: resolvedVersion,
    previousEngineVersion: managed ? managed.previousEngineVersion : null,
    upgradeRecommended: managed ? managed.upgradeRecommended : false,
    total: results.length
  }
}

module.exports = {
  AGENTS_ASSETS_DIR,
  PACKAGE_ROOT,
  assetsDir,
  isParallelAnalysisEnabled,
  normalizeAssetLanguage,
  provisionAgentAssets,
  provisionCoreAssets,
  provisionParallelSubagents,
  resolveSubagentTarget
}
