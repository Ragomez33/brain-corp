#!/usr/bin/env node

const fs = require('node:fs')
const path = require('node:path')
const matter = require('gray-matter')
const { ROOT_DIR, normalizeTicketId } = require('./lib/tickets')
const { createTicket } = require('./lib/ticket-creation')
const { getTargetDomains, readSystemMap } = require('./lib/system-map')
const { getTicketSections } = require('./lib/validation')
const { resolveIssueRepo } = require('./lib/github-issues')
const { t } = require('./lib/i18n')

function fail(message) {
  console.error(`[ticket:new] ${message}`)
  process.exit(1)
}

function parseArgs(argv) {
  const args = {
    title: null,
    domain: null,
    bodyFile: null,
    context: null,
    slug: null,
    id: null,
    author: 'Brain-Corp Analyst',
    dependencies: [],
    repo: null,
    publish: true,
    json: false,
    dryRun: false
  }

  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index]
    const next = () => {
      const value = argv[index + 1]
      if (!value || value.startsWith('--')) {
        fail(t('ticketcreate.missingValue', { option: current }))
      }
      index += 1
      return value
    }

    if (current === '--title') args.title = next()
    else if (current === '--domain') args.domain = next()
    else if (current === '--body-file') args.bodyFile = next()
    else if (current === '--context') args.context = next()
    else if (current === '--slug') args.slug = next()
    else if (current === '--id') args.id = next()
    else if (current === '--author') args.author = next()
    else if (current === '--dependencies') {
      args.dependencies = next()
        .split(',')
        .map(value => value.trim())
        .filter(Boolean)
    } else if (current === '--repo') args.repo = next()
    else if (current === '--publish') args.publish = true
    else if (current === '--no-publish') args.publish = false
    else if (current === '--json') args.json = true
    else if (current === '--dry-run') args.dryRun = true
    else if (current === '--help' || current === '-h') args.help = true
    else fail(t('ticketcreate.unknownArg', { arg: current }))
  }

  return args
}

function printHelp() {
  console.log(t('ticketcreate.help'))
}

function normalizeDependencies(values) {
  return values.map(value => {
    const id = normalizeTicketId(value)
    if (!id) {
      fail(t('ticketcreate.invalidDependency', { dependency: value }))
    }
    return id
  })
}

function readBodyFile(filePath) {
  const absolutePath = path.resolve(ROOT_DIR, filePath)

  if (!fs.existsSync(absolutePath)) {
    fail(t('ticketcreate.bodyFileMissing', { file: filePath }))
  }

  const raw = fs.readFileSync(absolutePath, 'utf8')

  if (/^---\r?\n/.test(raw)) {
    return matter(raw).content.trim()
  }

  return raw.trim()
}

function buildBody(args) {
  if (args.bodyFile) {
    const body = readBodyFile(args.bodyFile)
    if (!body) fail(t('ticketcreate.bodyFileEmpty', { file: args.bodyFile }))
    return body
  }

  const sections = getTicketSections()
  const context =
    args.context || t('ticketcreate.defaultContext', { title: args.title })

  return `${sections.context}

${context}

${sections.requirements}

${t('ticketcreate.defaultRequirement')}

${sections.architecture}

${t('ticketcreate.defaultArchitecture', { domain: args.domain })}
`
}

function main() {
  const args = parseArgs(process.argv.slice(2))

  if (args.help) {
    printHelp()
    return
  }

  if (!args.title) fail(t('ticketcreate.missingTitle'))
  if (!args.domain) fail(t('ticketcreate.missingDomain'))

  args.title = String(args.title).replace(/\s+/g, ' ').trim()
  args.domain = String(args.domain).trim()

  const allowedDomains = getTargetDomains(readSystemMap(ROOT_DIR))

  if (!allowedDomains.has(args.domain)) {
    fail(
      t('ticketcreate.invalidDomain', {
        domain: args.domain,
        domains: [...allowedDomains].join(', ')
      })
    )
  }

  const dependencies = normalizeDependencies(args.dependencies)
  const body = buildBody(args)

  let result

  try {
    const repo = resolveIssueRepo({ rootDir: ROOT_DIR, explicit: args.repo })

    result = createTicket({
      rootDir: ROOT_DIR,
      cwd: ROOT_DIR,
      title: args.title,
      domain: args.domain,
      body,
      slug: args.slug,
      author: args.author,
      dependencies,
      requestedId: args.id,
      publish: args.publish,
      repo,
      dryRun: args.dryRun
    })
  } catch (error) {
    fail(error.message)
  }

  if (args.json) {
    console.log(
      JSON.stringify(
        {
          id: result.id,
          ticket: result.filePath ? path.relative(ROOT_DIR, result.filePath) : null,
          github_issue: result.issueNumber,
          url: result.issueUrl,
          dry_run: Boolean(result.dryRun)
        },
        null,
        2
      )
    )
    return
  }

  if (result.dryRun) {
    console.log(t('ticketcreate.dryRun', { id: result.id }))
    return
  }

  console.log(
    t('ticketcreate.created', {
      id: result.id,
      ticket: path.relative(ROOT_DIR, result.filePath)
    })
  )

  if (result.issueNumber) {
    console.log(
      t('ticketcreate.issueCreated', {
        issue: result.issueNumber,
        url: result.issueUrl || ''
      })
    )
  } else {
    console.warn(t('ticketcreate.localOnly'))
  }
}

main()
