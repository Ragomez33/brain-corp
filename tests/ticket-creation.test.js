const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')

const ORIGINAL_CWD = process.cwd()
const ORIGINAL_PATH = process.env.PATH
const PACKAGE_ROOT = path.resolve(__dirname, '..')
const TEMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-corp-ticket-test-'))
const BIN_DIR = path.join(TEMP_ROOT, '.test-bin')
const GH_STATE = path.join(TEMP_ROOT, 'gh-state.json')

process.env.BRAIN_LANG = 'en'
process.chdir(TEMP_ROOT)

const tickets = require('../scripts/lib/tickets')
const { createTicket } = require('../scripts/lib/ticket-creation')

function strictBody(id, title = 'Ticket') {
  return `${tickets.buildFrontmatter({
    id,
    title,
    author: 'Brain-Corp Analyst',
    target_domain: 'shared',
    status: 'backlog',
    created_at: '2026-01-01',
    dependencies: []
  })}

## Context / Finding

Text.

## Technical Requirements

Text.

## Architecture Impact

Text.
`
}

function issue(number, body, title = `Issue ${number}`) {
  return {
    number,
    title,
    body,
    state: 'OPEN',
    url: `https://github.com/acme/repo/issues/${number}`
  }
}

function writeGhState(issues) {
  fs.writeFileSync(GH_STATE, `${JSON.stringify(issues, null, 2)}\n`, 'utf8')
}

function readGhState() {
  return JSON.parse(fs.readFileSync(GH_STATE, 'utf8'))
}

function installFakeGh() {
  fs.mkdirSync(BIN_DIR, { recursive: true })

  const script = `#!/usr/bin/env node
const fs = require('fs')
const stateFile = process.env.MOCK_GH_STATE
const load = () => fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : []
const save = (issues) => fs.writeFileSync(stateFile, JSON.stringify(issues, null, 2))
const args = process.argv.slice(2)

if (args[0] === '--version' || args[0] === 'auth') process.exit(0)
if (args[0] === 'label') process.exit(0)

if (args[0] === 'issue' && args[1] === 'list') {
  let issues = load()
  const raceTicket = process.env.MOCK_GH_RACE_TICKET

  if (raceTicket && !issues.some(item => item.competitor)) {
    const holder = issues.find(item => String(item.body || '').includes(raceTicket))

    if (holder) {
      const competitorNumber = Number(process.env.MOCK_GH_RACE_NUMBER) || holder.number - 1
      issues = [
        ...issues,
        {
          number: competitorNumber,
          title: '[SHARED] Concurrent ticket',
          body: ${JSON.stringify(strictBody('TICK-RACE', 'Concurrent ticket'))}.replace('TICK-RACE', raceTicket),
          state: 'OPEN',
          url: 'https://github.com/acme/repo/issues/' + competitorNumber,
          competitor: true
        }
      ].sort((a, b) => a.number - b.number)
      save(issues)
    }
  }

  process.stdout.write(JSON.stringify(issues))
  process.exit(0)
}

if (args[0] === 'issue' && args[1] === 'create') {
  const issues = load()
  const number = issues.reduce((max, item) => Math.max(max, item.number), 0) + 1
  const title = args[args.indexOf('--title') + 1]
  const body = fs.readFileSync(args[args.indexOf('--body-file') + 1], 'utf8')
  const created = {
    number,
    title,
    body,
    state: 'OPEN',
    url: 'https://github.com/acme/repo/issues/' + number
  }

  issues.push(created)
  save(issues)
  console.log(created.url)
  process.exit(0)
}

if (args[0] === 'issue' && args[1] === 'close') {
  const issues = load()
  const number = Number(args[2])
  const target = issues.find(item => item.number === number)
  if (target) target.state = 'CLOSED'
  save(issues)
  process.exit(0)
}

console.error('mock gh: unhandled ' + args.join(' '))
process.exit(1)
`

  const ghPath = path.join(BIN_DIR, 'gh')
  fs.writeFileSync(ghPath, script, { mode: 0o755 })
  fs.chmodSync(ghPath, 0o755)
}

function runScript(script, args, extraEnv = {}) {
  return spawnSync(process.execPath, [path.join(PACKAGE_ROOT, script), ...args], {
    cwd: TEMP_ROOT,
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${BIN_DIR}:${ORIGINAL_PATH}`,
      MOCK_GH_STATE: GH_STATE,
      GITHUB_REPO: 'acme/repo',
      ...extraEnv
    }
  })
}

beforeEach(() => {
  fs.rmSync(path.join(TEMP_ROOT, '.agents'), { recursive: true, force: true })
  fs.rmSync(path.join(TEMP_ROOT, '.brainrc.json'), { force: true })
  fs.rmSync(GH_STATE, { force: true })
  installFakeGh()
  process.env.PATH = `${BIN_DIR}:${ORIGINAL_PATH}`
  process.env.MOCK_GH_STATE = GH_STATE
  process.env.MOCK_GH_RACE_TICKET = ''
  process.env.GITHUB_REPO = 'acme/repo'
  tickets.ensureTicketDirs(TEMP_ROOT)
})

after(() => {
  process.env.PATH = ORIGINAL_PATH
  delete process.env.MOCK_GH_STATE
  delete process.env.MOCK_GH_RACE_TICKET
  delete process.env.GITHUB_REPO
  process.chdir(ORIGINAL_CWD)
  fs.rmSync(TEMP_ROOT, { recursive: true, force: true })
})

test('createTicket reserves a GitHub-free id, publishes and writes github_issue', () => {
  writeGhState([issue(1, strictBody('TICK-001')), issue(2, 'No frontmatter.')])

  const result = createTicket({
    rootDir: TEMP_ROOT,
    cwd: TEMP_ROOT,
    title: 'Nuevo ticket',
    domain: 'shared',
    body: strictBody('TICK-000').split('\n---\n')[1],
    publish: true,
    repo: 'acme/repo'
  })

  assert.equal(result.id, 'TICK-003')
  assert.equal(result.issueNumber, 3)

  const data = tickets.parseTicket(result.filePath).data
  assert.equal(data.id, 'TICK-003')
  assert.equal(data.github_issue, 3)
  assert.equal(readGhState().length, 3)
})

test('createTicket rolls back the losing issue and retries on a concurrent id', () => {
  writeGhState([
    issue(1, strictBody('TICK-001')),
    issue(2, 'No frontmatter.'),
    issue(4, strictBody('TICK-004'))
  ])

  process.env.MOCK_GH_RACE_TICKET = 'TICK-005'
  process.env.MOCK_GH_RACE_NUMBER = '3'

  const result = createTicket({
    rootDir: TEMP_ROOT,
    cwd: TEMP_ROOT,
    title: 'Carrera',
    domain: 'shared',
    body: strictBody('TICK-000').split('\n---\n')[1],
    publish: true,
    repo: 'acme/repo'
  })

  assert.equal(result.id, 'TICK-006')
  assert.equal(result.issueNumber, 6)

  const files = fs
    .readdirSync(path.join(TEMP_ROOT, '.agents', 'tickets', 'backlog'))
    .filter(file => file.endsWith('.md'))

  assert.deepEqual(files, ['TICK-006-carrera.md'])

  const state = readGhState()
  const loser = state.find(item => item.number === 5)
  const winner = state.find(item => item.number === 3)
  const retried = state.find(item => item.number === 6)

  assert.equal(loser.state, 'CLOSED')
  assert.equal(winner.state, 'OPEN')
  assert.equal(retried.state, 'OPEN')
})

test('createTicket rejects an explicit id already held on GitHub', () => {
  writeGhState([issue(1, strictBody('TICK-001'))])

  assert.throws(
    () =>
      createTicket({
        rootDir: TEMP_ROOT,
        cwd: TEMP_ROOT,
        title: 'Duplicado',
        domain: 'shared',
        body: strictBody('TICK-000').split('\n---\n')[1],
        requestedId: 'TICK-001',
        publish: true,
        repo: 'acme/repo'
      }),
    /already used by GitHub issue #1/
  )
})

test('ticket:new dry-run selects the remote-free id without writing files', () => {
  writeGhState([issue(1, strictBody('TICK-001')), issue(2, 'No frontmatter.')])

  const result = runScript('scripts/create-ticket.js', [
    '--title',
    'Preview',
    '--domain',
    'shared',
    '--context',
    'Context',
    '--dry-run',
    '--json'
  ])

  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).id, 'TICK-003')

  const files = fs
    .readdirSync(path.join(TEMP_ROOT, '.agents', 'tickets', 'backlog'))
    .filter(file => file.endsWith('.md'))

  assert.deepEqual(files, [])
})

test('ticket:new publishes automatically and stores github_issue', () => {
  writeGhState([issue(1, strictBody('TICK-001'))])

  const result = runScript('scripts/create-ticket.js', [
    '--title',
    'Publicado',
    '--domain',
    'shared',
    '--context',
    'Context',
    '--json'
  ])

  assert.equal(result.status, 0, result.stderr)

  const payload = JSON.parse(result.stdout)
  assert.equal(payload.id, 'TICK-002')
  assert.equal(payload.github_issue, 2)

  const data = tickets.parseTicket(path.join(TEMP_ROOT, payload.ticket)).data
  assert.equal(data.github_issue, 2)
})

test('sync refuses to publish an id already held by another GitHub issue', () => {
  writeGhState([issue(1, strictBody('TICK-001', 'Remote ticket'))])

  const localPath = path.join(
    TEMP_ROOT,
    '.agents',
    'tickets',
    'backlog',
    'TICK-001-local.md'
  )
  fs.writeFileSync(localPath, strictBody('TICK-001', 'Local ticket'), 'utf8')

  const result = runScript('scripts/sync-github.js', [])

  assert.equal(result.status, 1)
  assert.match(result.stderr, /already used by GitHub issue\(s\) #1/)
  assert.equal(readGhState().length, 1)
})

test('sync still publishes a legacy backlog ticket whose id is free', () => {
  writeGhState([issue(1, strictBody('TICK-001', 'Remote ticket'))])

  const localPath = path.join(
    TEMP_ROOT,
    '.agents',
    'tickets',
    'backlog',
    'TICK-002-local.md'
  )
  fs.writeFileSync(localPath, strictBody('TICK-002', 'Local ticket'), 'utf8')

  const result = runScript('scripts/sync-github.js', [])

  assert.equal(result.status, 0, result.stderr)

  const data = tickets.parseTicket(localPath).data
  assert.equal(data.github_issue, 2)
  assert.equal(readGhState().length, 2)
})
