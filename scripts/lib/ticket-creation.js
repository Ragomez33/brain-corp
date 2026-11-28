const fs = require('node:fs')
const path = require('node:path')
const {
  buildFrontmatter,
  listTickets,
  normalizeTicketId,
  slugify,
  ticketsDir,
  today,
  updateFrontmatter,
  writeTicket
} = require('./tickets')
const {
  closeIssue,
  collectLocalTicketIds,
  collectRemoteTicketIds,
  createIssue,
  fetchIssues,
  nextAvailableTicketId,
  validateGhCli
} = require('./github-issues')

const MAX_RESERVATION_ATTEMPTS = 5

function buildTicketData({
  id,
  title,
  author = 'Brain-Corp Analyst',
  domain,
  status = 'backlog',
  dependencies = []
}) {
  return {
    id,
    title,
    author,
    target_domain: domain,
    status,
    created_at: today(),
    dependencies
  }
}

function ticketTitle(domain, title) {
  return `[${String(domain || 'shared').toUpperCase()}] ${title}`
}

function removeFile(filePath) {
  try {
    fs.rmSync(filePath, { force: true })
  } catch {
    // Best effort: the caller still receives the original error.
  }
}

/**
 * Creates a local ticket and, when publishing, reserves its TICK id against
 * GitHub Issues before the issue is written.
 *
 * The remote check is optimistic: after creating the issue we scan GitHub
 * again. If another machine created the same TICK id first (lower issue
 * number wins), this process closes its own issue, removes the local file and
 * retries with the next free id.
 */
function createTicket({
  rootDir = process.cwd(),
  cwd = rootDir,
  title,
  domain,
  body,
  bodyForId = null,
  slug = null,
  author = 'Brain-Corp Analyst',
  status = 'backlog',
  dependencies = [],
  requestedId = null,
  publish = true,
  repo = null,
  dryRun = false
} = {}) {
  if (!title) throw new Error('Missing ticket title.')
  if (!domain) throw new Error('Missing ticket domain.')

  const normalizedSlug = slugify(slug || title)
  const localTickets = listTickets(rootDir)
  const localIds = collectLocalTicketIds(localTickets)

  let requested = null

  if (requestedId) {
    requested = normalizeTicketId(requestedId)
    if (!requested) {
      throw new Error(`Invalid ticket id "${requestedId}"; expected TICK-XXX.`)
    }

    if (localIds.has(requested)) {
      throw new Error(`Ticket ${requested} already exists in this workspace.`)
    }
  }

  let remoteIds = new Map()

  if (publish) {
    validateGhCli({ cwd })
    remoteIds = collectRemoteTicketIds(fetchIssues({ repo, cwd }))

    if (requested && remoteIds.has(requested)) {
      const issue = remoteIds.get(requested)[0]
      throw new Error(
        `Ticket id ${requested} is already used by GitHub issue #${issue.number}.`
      )
    }
  }

  let id = requested || nextAvailableTicketId({ localIds, remoteIds })

  if (dryRun) {
    return { id, filePath: null, issueNumber: null, issueUrl: null, dryRun: true }
  }

  for (let attempt = 0; attempt < MAX_RESERVATION_ATTEMPTS; attempt += 1) {
    const data = buildTicketData({
      id,
      title,
      author,
      domain,
      status,
      dependencies
    })

    const ticketBody =
      typeof bodyForId === 'function'
        ? bodyForId(id)
        : typeof body === 'function'
          ? body(id)
          : body

    const filePath = path.join(
      ticketsDir(rootDir),
      status,
      `${id}-${normalizedSlug}.md`
    )

    if (fs.existsSync(filePath)) {
      throw new Error(`Cannot create ${path.basename(filePath)}; the file already exists.`)
    }

    writeTicket(filePath, `${buildFrontmatter(data)}\n\n${String(ticketBody || '').trim()}\n`)

    if (!publish) {
      return { id, filePath, issueNumber: null, issueUrl: null }
    }

    let issue

    try {
      issue = createIssue({
        title: ticketTitle(domain, title),
        bodyFile: filePath,
        label: domain,
        repo,
        cwd
      })
    } catch (error) {
      removeFile(filePath)
      throw error
    }

    let confirmed

    try {
      confirmed = collectRemoteTicketIds(fetchIssues({ repo, cwd }))
    } catch (error) {
      closeIssue(issue.number, {
        repo,
        cwd,
        comment:
          'brain-corp could not confirm the ticket id reservation and rolled this issue back.'
      })
      removeFile(filePath)
      throw new Error(
        `Issue #${issue.number} was created but the id reservation could not be confirmed: ${error.message}`
      )
    }

    const holders = confirmed.get(id) || []
    const firstHolder = holders.reduce(
      (lowest, current) =>
        !lowest || current.number < lowest.number ? current : lowest,
      null
    )

    if (firstHolder && firstHolder.number !== issue.number) {
      closeIssue(issue.number, {
        repo,
        cwd,
        comment: `Duplicate TICK id ${id}; issue #${firstHolder.number} reserved it first.`
      })
      removeFile(filePath)

      if (requested) {
        throw new Error(
          `Ticket id ${requested} was reserved concurrently by issue #${firstHolder.number}.`
        )
      }

      remoteIds = confirmed
      id = nextAvailableTicketId({ localIds, remoteIds })
      continue
    }

    const raw = fs.readFileSync(filePath, 'utf8')
    writeTicket(filePath, updateFrontmatter(raw, { github_issue: issue.number }))

    return { id, filePath, issueNumber: issue.number, issueUrl: issue.url }
  }

  throw new Error(
    `Could not reserve a ticket id after ${MAX_RESERVATION_ATTEMPTS} attempts.`
  )
}

module.exports = {
  MAX_RESERVATION_ATTEMPTS,
  buildTicketData,
  createTicket,
  ticketTitle
}
