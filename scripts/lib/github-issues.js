const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const matter = require('gray-matter')
const { normalizeTicketId } = require('./tickets')

const DEFAULT_SCAN_LIMIT = 1000
const MAX_TICKET_NUMBER = 999

function readBrainConfig(rootDir = process.cwd()) {
  const configPath = path.join(rootDir, '.brainrc.json')
  if (!fs.existsSync(configPath)) return {}

  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'))
  } catch (error) {
    throw new Error(`.brainrc.json is not valid JSON: ${error.message}`)
  }
}

function runGh(args, { cwd = process.cwd() } = {}) {
  try {
    return execFileSync('gh', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe']
    }).trim()
  } catch (error) {
    const stderr = error.stderr ? error.stderr.toString().trim() : ''
    throw new Error(stderr || error.message)
  }
}

function validateGhCli({ cwd = process.cwd() } = {}) {
  runGh(['--version'], { cwd })
  runGh(['auth', 'status'], { cwd })
}

function resolveIssueRepo({ rootDir = process.cwd(), explicit = null } = {}) {
  if (explicit) return explicit
  if (process.env.GITHUB_REPO) return process.env.GITHUB_REPO

  return readBrainConfig(rootDir).repo || null
}

function scanLimit() {
  const value = Number(process.env.BRAIN_ISSUE_SCAN_LIMIT)
  return Number.isInteger(value) && value > 0 ? value : DEFAULT_SCAN_LIMIT
}

function fetchIssues({ repo = null, limit = scanLimit(), cwd = process.cwd() } = {}) {
  const ghArgs = [
    'issue',
    'list',
    '--json',
    'number,title,body,labels,state,url',
    '--state',
    'all',
    '--limit',
    String(limit)
  ]

  if (repo) ghArgs.push('--repo', repo)

  return JSON.parse(runGh(ghArgs, { cwd }) || '[]')
}

function formatTicketId(number) {
  return `TICK-${String(number).padStart(3, '0')}`
}

/**
 * Resolves the ticket id that sync-pull would assign to a GitHub issue.
 *
 * Issues with strict ticket frontmatter keep their canonical frontmatter id.
 * Any other issue is imported as TICK-<issue number>, exactly like sync-pull.
 */
function ticketIdFromIssue(issue) {
  const body = String(issue.body || '')

  if (/^---\r?\n/.test(body)) {
    try {
      return normalizeTicketId(matter(body).data.id)
    } catch {
      return null
    }
  }

  return normalizeTicketId(`TICK-${issue.number}`)
}

function collectRemoteTicketIds(issues) {
  const byId = new Map()

  for (const issue of issues) {
    const id = ticketIdFromIssue(issue)
    if (!id) continue

    if (!byId.has(id)) byId.set(id, [])
    byId.get(id).push(issue)
  }

  return byId
}

function collectLocalTicketIds(tickets) {
  const ids = new Set()

  for (const ticket of tickets) {
    const id = normalizeTicketId(ticket.data && ticket.data.id)
    if (id) ids.add(id)
  }

  return ids
}

function nextAvailableTicketId({
  localIds = new Set(),
  remoteIds = new Map(),
  after = 0
} = {}) {
  const used = new Set()

  for (const id of localIds) {
    const canonical = normalizeTicketId(id)
    if (canonical) used.add(canonical)
  }

  for (const id of remoteIds.keys()) {
    const canonical = normalizeTicketId(id)
    if (canonical) used.add(canonical)
  }

  let max = Number.isInteger(after) && after > 0 ? after : 0

  for (const id of used) {
    max = Math.max(max, Number(id.slice('TICK-'.length)))
  }

  let candidate = max + 1

  while (used.has(formatTicketId(candidate))) candidate += 1

  if (candidate > MAX_TICKET_NUMBER) {
    throw new Error('No TICK IDs left (maximum TICK-999).')
  }

  return formatTicketId(candidate)
}

function labelColor(label) {
  let hash = 0

  for (const character of String(label || '')) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }

  return (hash & 0xffffff).toString(16).padStart(6, '0')
}

function ensureLabel(label, { repo = null, cwd = process.cwd() } = {}) {
  if (!label) return

  const ghArgs = ['label', 'create', label, '--color', labelColor(label), '--force']
  if (repo) ghArgs.push('--repo', repo)

  try {
    runGh(ghArgs, { cwd })
  } catch {
    // The label is cosmetic; issue creation can continue without it.
  }
}

function extractIssueNumber(output) {
  const url = String(output || '').match(/https?:\/\/\S+\/issues\/(\d+)/)
  if (url) return Number(url[1])

  const bare = String(output || '').match(/\/issues\/(\d+)/)
  return bare ? Number(bare[1]) : null
}

function extractIssueUrl(output) {
  const match = String(output || '').match(/https?:\/\/\S+\/issues\/\d+/)
  return match ? match[0] : null
}

function createIssue({ title, bodyFile, label = null, repo = null, cwd = process.cwd() }) {
  ensureLabel(label, { repo, cwd })

  const ghArgs = ['issue', 'create', '--title', title, '--body-file', bodyFile]
  if (label) ghArgs.push('--label', label)
  if (repo) ghArgs.push('--repo', repo)

  const output = runGh(ghArgs, { cwd })
  const number = extractIssueNumber(output)

  if (!number) {
    throw new Error(`Could not extract the issue number from gh output: ${output}`)
  }

  return { number, url: extractIssueUrl(output), output }
}

function closeIssue(number, { repo = null, comment = null, cwd = process.cwd() } = {}) {
  const ghArgs = ['issue', 'close', String(number)]
  if (repo) ghArgs.push('--repo', repo)
  if (comment) ghArgs.push('--comment', comment)

  try {
    runGh(ghArgs, { cwd })
    return true
  } catch {
    return false
  }
}

module.exports = {
  DEFAULT_SCAN_LIMIT,
  MAX_TICKET_NUMBER,
  closeIssue,
  collectLocalTicketIds,
  collectRemoteTicketIds,
  createIssue,
  extractIssueNumber,
  extractIssueUrl,
  fetchIssues,
  formatTicketId,
  nextAvailableTicketId,
  readBrainConfig,
  resolveIssueRepo,
  runGh,
  scanLimit,
  ticketIdFromIssue,
  validateGhCli
}
