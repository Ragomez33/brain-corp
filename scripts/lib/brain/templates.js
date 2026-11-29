const fs = require('node:fs')
const path = require('node:path')
const { resolveLanguage } = require('../config')
const { ensureBrainGitignore } = require('./state')
const { copyFile } = require('../file-copy')

const PACKAGE_ROOT = path.resolve(__dirname, '..', '..', '..')
const PACKAGE_TEMPLATES_DIR = path.join(PACKAGE_ROOT, 'templates', 'brain')
const PACKAGE_MEMORY_DIR = path.join(PACKAGE_TEMPLATES_DIR, 'memory')
const REPO_TEMPLATES_DIR = path.join('.brain', 'templates')
const WORKSPACE_MEMORY_DIR = path.join('.brain', 'memory')

const TEMPLATE_FILES = [
  'spec-template.md',
  'plan-template.md',
  'tasks-template.md',
  'contract-template.md'
]

const MEMORY_FILES = ['constitution.md', 'constitution-template.json']
const TEMPLATE_LANGUAGES = ['en', 'es']

function normalizeTemplateLanguage(language) {
  const value = String(language || '').toLowerCase()
  return TEMPLATE_LANGUAGES.includes(value) ? value : 'en'
}

function languageDir(language) {
  return path.join(PACKAGE_TEMPLATES_DIR, normalizeTemplateLanguage(language))
}

function templatesDir(repoDir) {
  return path.join(repoDir, REPO_TEMPLATES_DIR)
}

function memoryDir(workspaceDir) {
  return path.join(workspaceDir, WORKSPACE_MEMORY_DIR)
}

function summarize(results) {
  return {
    results,
    created: results.filter(result => result.created).map(result => result.path),
    skipped: results.filter(result => !result.created).map(result => result.path)
  }
}

function ensureTemplates(repoDir, { overwrite = false, strategy = null, language } = {}) {
  const target = templatesDir(repoDir)
  const sourceDir = languageDir(language || resolveLanguage(repoDir))
  fs.mkdirSync(target, { recursive: true })

  const results = []

  for (const file of TEMPLATE_FILES) {
    const source = path.join(sourceDir, file)

    if (!fs.existsSync(source)) {
      throw new Error(`Missing packaged template: ${file}`)
    }

    results.push(copyFile(source, path.join(target, file), { overwrite, strategy }))
  }

  return {
    dir: target,
    ...summarize(results),
    language: normalizeTemplateLanguage(language)
  }
}

function ensureMemory(workspaceDir, { overwrite = false, strategy = null } = {}) {
  const target = memoryDir(workspaceDir)
  fs.mkdirSync(target, { recursive: true })

  const results = []

  for (const file of MEMORY_FILES) {
    const source = path.join(PACKAGE_MEMORY_DIR, file)

    if (!fs.existsSync(source)) {
      throw new Error(`Missing packaged memory file: ${file}`)
    }

    results.push(copyFile(source, path.join(target, file), { overwrite, strategy }))
  }

  return { dir: target, ...summarize(results) }
}

function provisionBrainAssets(
  workspaceDir,
  { overwrite = false, strategy = null, language, engineVersion = null } = {}
) {
  const resolvedLanguage = language || resolveLanguage(workspaceDir)
  const templates = ensureTemplates(workspaceDir, { overwrite, strategy, language: resolvedLanguage })
  const memory = ensureMemory(workspaceDir, { overwrite, strategy })
  const gitignore = ensureBrainGitignore(workspaceDir)

  const results = [...templates.results, ...memory.results]

  if (engineVersion) {
    for (const result of results) result.engineVersion = engineVersion
  }

  return [...results, { created: gitignore.created, path: gitignore.path }]
}

function renderTemplate(content, variables) {
  return String(content).replace(/\{\{\s*([A-Z0-9_]+)\s*\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(variables, key)
      ? String(variables[key])
      : match
  })
}

function readPackageTemplate(name, language) {
  const file = path.join(languageDir(language), name)
  if (!fs.existsSync(file)) {
    throw new Error(`Missing packaged template: ${name}`)
  }
  return fs.readFileSync(file, 'utf8')
}

function scaffoldFromTemplate({
  repoDir,
  templateName,
  outputPath,
  variables,
  force = false,
  language
}) {
  if (fs.existsSync(outputPath) && !force) {
    return { created: false, path: outputPath }
  }

  const resolvedLanguage = language || resolveLanguage(repoDir)
  ensureTemplates(repoDir, { language: resolvedLanguage })

  const localTemplate = path.join(templatesDir(repoDir), templateName)
  const raw = fs.existsSync(localTemplate)
    ? fs.readFileSync(localTemplate, 'utf8')
    : readPackageTemplate(templateName, resolvedLanguage)
  const content = renderTemplate(raw, variables)
  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, content, 'utf8')

  return { created: true, path: outputPath, language: resolvedLanguage }
}

module.exports = {
  MEMORY_FILES,
  PACKAGE_MEMORY_DIR,
  PACKAGE_TEMPLATES_DIR,
  REPO_TEMPLATES_DIR,
  TEMPLATE_FILES,
  TEMPLATE_LANGUAGES,
  WORKSPACE_MEMORY_DIR,
  ensureMemory,
  ensureTemplates,
  languageDir,
  memoryDir,
  normalizeTemplateLanguage,
  provisionBrainAssets,
  readPackageTemplate,
  renderTemplate,
  scaffoldFromTemplate,
  templatesDir
}
