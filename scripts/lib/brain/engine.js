const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { resolveContext } = require('./context')
const { readActive, writeActive, updateActive, ensureBrainGitignore } = require('./state')
const { ensureTemplates, scaffoldFromTemplate } = require('./templates')
const { resolveLanguage } = require('../config')

const FEATURE_FILES = {
  spec: 'spec.md',
  plan: 'plan.md',
  tasks: 'tasks.md',
  contract: 'contract.md',
  analysis: 'analysis.md'
}

function featurePath(ctx, key) {
  return path.join(ctx.featureDir, FEATURE_FILES[key])
}

function ensureFeatureDir(ctx) {
  if (!fs.existsSync(ctx.featureDir)) {
    throw new Error(
      `Feature ${ctx.ticketId} does not exist at ${path.relative(
        ctx.rootDir,
        ctx.featureDir
      )}. Run "brain init-work ${ctx.ticketId}" first.`
    )
  }
}

function ensureFile(ctx, key) {
  const file = featurePath(ctx, key)
  if (!fs.existsSync(file)) {
    throw new Error(
      `Missing ${FEATURE_FILES[key]} in .brain/features/${ctx.ticketId}/. Run the previous phase.`
    )
  }
  return file
}

function relativeFeatureDir(ctx) {
  return path.relative(ctx.repoDir, ctx.featureDir).split(path.sep).join('/')
}

function initWork({ ticketId, repoId, force = false }) {
  const ctx = resolveContext({ ticketId, repoId })
  const language = resolveLanguage(ctx.rootDir)

  fs.mkdirSync(ctx.featureDir, { recursive: true })
  const templates = ensureTemplates(ctx.repoDir, { language })
  const gitignore = ensureBrainGitignore(ctx.repoDir)

  let contract = null
  if (ctx.contractRequired) {
    contract = scaffoldFromTemplate({
      repoDir: ctx.repoDir,
      templateName: 'contract-template.md',
      outputPath: featurePath(ctx, 'contract'),
      variables: ctx.variables,
      force,
      language
    })
  }

  writeActive(ctx.repoDir, {
    ticketId: ctx.ticketId,
    repoId: ctx.repository.id,
    targetDomain: ctx.targetDomain,
    phase: 'init',
    featureDir: relativeFeatureDir(ctx),
    contract: ctx.contractRequired,
    language,
    mode: null
  })

  return { ctx, templates, contract, language, gitignore }
}

function ensureFeatureInitialized(ctx, { force = false } = {}) {
  if (fs.existsSync(ctx.featureDir)) return null

  return initWork({
    ticketId: ctx.ticketId,
    repoId: ctx.repository.id,
    force
  })
}

function specify({ ticketId, repoId, force = false }) {
  const ctx = resolveContext({ ticketId, repoId })
  const language = resolveLanguage(ctx.rootDir)
  const initialization = ensureFeatureInitialized(ctx, { force })
  ensureFeatureDir(ctx)

  const result = scaffoldFromTemplate({
    repoDir: ctx.repoDir,
    templateName: 'spec-template.md',
    outputPath: featurePath(ctx, 'spec'),
    variables: ctx.variables,
    force,
    language
  })

  updateActive(ctx.repoDir, { phase: 'specify', language })

  return { ctx, result, language, initialized: Boolean(initialization) }
}

function plan({ ticketId, repoId, force = false }) {
  const ctx = resolveContext({ ticketId, repoId })
  const language = resolveLanguage(ctx.rootDir)
  ensureFeatureDir(ctx)
  ensureFile(ctx, 'spec')

  const result = scaffoldFromTemplate({
    repoDir: ctx.repoDir,
    templateName: 'plan-template.md',
    outputPath: featurePath(ctx, 'plan'),
    variables: ctx.variables,
    force,
    language
  })

  updateActive(ctx.repoDir, { phase: 'plan', language })

  return { ctx, result, language }
}

function tasks({ ticketId, repoId, force = false }) {
  const ctx = resolveContext({ ticketId, repoId })
  const language = resolveLanguage(ctx.rootDir)
  ensureFeatureDir(ctx)
  ensureFile(ctx, 'plan')

  const result = scaffoldFromTemplate({
    repoDir: ctx.repoDir,
    templateName: 'tasks-template.md',
    outputPath: featurePath(ctx, 'tasks'),
    variables: ctx.variables,
    force,
    language
  })

  updateActive(ctx.repoDir, { phase: 'tasks', language })

  return { ctx, result, language }
}

function parseTasks(content) {
  const tasks = []
  const lines = String(content).split(/\r?\n/)

  lines.forEach((line, index) => {
    const match = line.match(/^(\s*)- \[( |x|X)\] (T\d+)(.*)$/)
    if (!match) return

    tasks.push({
      id: match[3],
      done: match[2].toLowerCase() === 'x',
      parallel: /\[P\]/.test(match[4]),
      description: match[4].replace(/\[P\]/, '').trim(),
      line: index + 1,
      raw: line
    })
  })

  return tasks
}

function normalizeSuperpowers(value) {
  if (!value) return []
  const list = Array.isArray(value) ? value : [value]
  return list.map(item => String(item).trim().toLowerCase()).filter(Boolean)
}

function resolveTestCommand(repository) {
  const raw = repository && repository.testCommand
  if (!raw) return null

  if (Array.isArray(raw)) {
    const parts = raw.map(item => String(item).trim()).filter(Boolean)
    return parts.length > 0 ? parts.join(' && ') : null
  }

  const command = String(raw).trim()
  return command || null
}

function tailOutput(text, maxLines = 25) {
  const lines = String(text || '').trim().split(/\r?\n/)
  return lines.slice(-maxLines).join('\n')
}

function runTestCommand(ctx) {
  const command = resolveTestCommand(ctx.repository)

  if (!command) {
    throw new Error(
      `Repository "${ctx.repository.id}" does not declare "testCommand" in config/system-map.json. ` +
        'Add it to use --superpower tdd, or run without the superpower.'
    )
  }

  const result = spawnSync(command, {
    cwd: ctx.repoDir,
    shell: true,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe']
  })

  if (result.error) {
    throw new Error(`TDD gate could not run "${command}": ${result.error.message}`)
  }

  if (result.status !== 0) {
    const output = [result.stdout, result.stderr].filter(Boolean).join('\n')
    throw new Error(
      `TDD gate failed: "${command}" exited with code ${result.status}. ` +
        `The task cannot be marked as completed until the test passes.\n${tailOutput(output)}`
    )
  }

  return {
    command,
    status: result.status,
    output: tailOutput(result.stdout, 10)
  }
}

function implement({ ticketId, repoId, mode = 'checkpoint', taskId = null, superpowers = [] }) {
  const ctx = resolveContext({ ticketId, repoId })
  ensureFeatureDir(ctx)
  const file = ensureFile(ctx, 'tasks')

  let content = fs.readFileSync(file, 'utf8')
  let tasksList = parseTasks(content)
  const previous = readActive(ctx.repoDir) || {}

  if (mode === 'batch') {
    updateActive(ctx.repoDir, { phase: 'implement', mode: 'batch' })
    return {
      ctx,
      mode,
      pending: tasksList.filter(item => !item.done),
      completed: tasksList.filter(item => item.done)
    }
  }

  if (taskId) {
    const normalized = String(taskId).trim().toUpperCase()
    const target = tasksList.find(item => item.id === normalized)

    if (!target) {
      throw new Error(`Task ${normalized} does not exist in tasks.md.`)
    }

    const enabled = normalizeSuperpowers(superpowers)
    const tdd = enabled.includes('tdd') ? runTestCommand(ctx) : null

    content = content
      .split(/\r?\n/)
      .map((line, index) => {
        if (index + 1 !== target.line) return line
        return line.replace(/- \[ \]/, '- [x]')
      })
      .join('\n')

    fs.writeFileSync(file, content.endsWith('\n') ? content : `${content}\n`, 'utf8')
    tasksList = parseTasks(content)

    updateActive(ctx.repoDir, { phase: 'implement', mode: 'checkpoint' })

    const next = tasksList.find(item => !item.done) || null
    return {
      ctx,
      mode,
      completedTask: normalized,
      next,
      remaining: tasksList.filter(item => !item.done).length,
      tdd
    }
  }

  const next = tasksList.find(item => !item.done) || null
  if (!next) {
    updateActive(ctx.repoDir, { phase: 'implement', mode: 'checkpoint' })
  }

  return {
    ctx,
    mode,
    next,
    remaining: tasksList.filter(item => !item.done).length,
    previousMode: previous.mode || null
  }
}

function extractMatches(text, regex) {
  const matches = []
  const matcher = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`)
  let result = matcher.exec(text)

  while (result) {
    matches.push(result[1] !== undefined ? result[1] : result[0])
    result = matcher.exec(text)
  }

  return [...new Set(matches)]
}

function analyze({ ticketId, repoId, write = true }) {
  const ctx = resolveContext({ ticketId, repoId })
  ensureFeatureDir(ctx)

  const errors = []
  const warnings = []

  const specFile = featurePath(ctx, 'spec')
  const planFile = featurePath(ctx, 'plan')
  const tasksFile = featurePath(ctx, 'tasks')
  const contractFile = featurePath(ctx, 'contract')

  if (!fs.existsSync(specFile)) errors.push('Missing spec.md (run "brain specify").')
  if (!fs.existsSync(planFile)) warnings.push('Missing plan.md (run "brain plan").')
  if (!fs.existsSync(tasksFile)) warnings.push('Missing tasks.md (run "brain tasks").')
  if (ctx.contractRequired && !fs.existsSync(contractFile)) {
    warnings.push('The feature crosses sidecars but contract.md is missing (run "brain init-work" with --force).')
  }

  const spec = fs.existsSync(specFile) ? fs.readFileSync(specFile, 'utf8') : ''
  const tasksContent = fs.existsSync(tasksFile) ? fs.readFileSync(tasksFile, 'utf8') : ''

  const requirements = extractMatches(spec, /(REQ-[A-Z]-\d{3})/g)
  const taskItems = parseTasks(tasksContent)
  const taskText = taskItems.map(item => item.description).join('\n')
  const covered = new Set(extractMatches(taskText, /(REQ-[A-Z]-\d{3})/g))

  for (const requirement of requirements) {
    if (!covered.has(requirement)) {
      warnings.push(`Requirement ${requirement} is not referenced in tasks.md.`)
    }
  }

  if (taskItems.length === 0) {
    warnings.push('tasks.md contains no tasks in the "- [ ] TXXX ..." format.')
  }

  const pending = taskItems.filter(item => !item.done)
  if (pending.length > 0) {
    warnings.push(`${pending.length} pending task(s) remain.`)
  }

  const pathMatches = extractMatches(taskText, /`([^`]+\.(?:js|jsx|ts|tsx|prisma|sql|graphql|gql|json|md|py|go|rs))`/g)
  for (const candidate of pathMatches) {
    if (candidate.startsWith('.brain/') || candidate.startsWith('.agents/') || candidate.startsWith('config/')) {
      continue
    }
    if (candidate.includes('*') || candidate.includes('<') || candidate.includes('[')) continue

    const repoAbsolute = path.resolve(ctx.repoDir, candidate)
    const workspaceAbsolute = path.resolve(ctx.rootDir, candidate)
    if (!fs.existsSync(repoAbsolute) && !fs.existsSync(workspaceAbsolute)) {
      warnings.push(`Path referenced in tasks.md does not exist in the repository: ${candidate}`)
    }
  }

  const report = {
    ticketId: ctx.ticketId,
    repoId: ctx.repository.id,
    featureDir: relativeFeatureDir(ctx),
    generatedAt: new Date().toISOString(),
    status: errors.length > 0 ? 'fail' : warnings.length > 0 ? 'attention' : 'ok',
    errors,
    warnings,
    requirements: requirements.length,
    coveredRequirements: covered.size,
    tasks: {
      total: taskItems.length,
      done: taskItems.filter(item => item.done).length,
      pending: pending.length
    }
  }

  if (write) {
    const lines = [
      `# SDD Analysis: ${ctx.ticketId}`,
      '',
      `- **Generado**: ${report.generatedAt}`,
      `- **Repositorio**: ${report.repoId}`,
      `- **Estado**: ${report.status}`,
      '',
      '## Errores',
      '',
      errors.length > 0 ? errors.map(item => `- ${item}`).join('\n') : '- Ninguno.',
      '',
      '## Advertencias',
      '',
      warnings.length > 0 ? warnings.map(item => `- ${item}`).join('\n') : '- Ninguna.',
      '',
      '## Cobertura de requisitos',
      '',
      `- Requisitos en spec.md: ${report.requirements}`,
      `- Referenciados en tasks.md: ${report.coveredRequirements}`,
      '',
      '## Tareas',
      '',
      `- Totales: ${report.tasks.total}`,
      `- Completadas: ${report.tasks.done}`,
      `- Pendientes: ${report.tasks.pending}`,
      ''
    ]

    fs.writeFileSync(featurePath(ctx, 'analysis'), lines.join('\n'), 'utf8')
  }

  return { ctx, report }
}

module.exports = {
  FEATURE_FILES,
  analyze,
  featurePath,
  implement,
  initWork,
  parseTasks,
  plan,
  relativeFeatureDir,
  specify,
  tasks
}
