const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')

const ORIGINAL_CWD = process.cwd()
const TEMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'brain-corp-tdd-test-'))

process.env.BRAIN_LANG = 'en'
process.chdir(TEMP_ROOT)

const tickets = require('../scripts/lib/tickets')
const { implement } = require('../scripts/lib/brain/engine')

const TICKET_ID = 'TICK-900'
const REPO_ID = 'app'
const FEATURE_DIR = path.join(TEMP_ROOT, REPO_ID, '.brain', 'features', TICKET_ID)

function writeFile(file, content = '') {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content, 'utf8')
}

function setTestCommand(command) {
  writeFile(
    path.join(TEMP_ROOT, 'config', 'system-map.json'),
    `${JSON.stringify(
      {
        version: '1.0.0',
        repositories: [
          { id: REPO_ID, name: REPO_ID, path: REPO_ID, role: 'provider', testCommand: command }
        ],
        relationships: []
      },
      null,
      2
    )}\n`
  )
}

function setupWorkspace() {
  fs.rmSync(path.join(TEMP_ROOT, 'config'), { recursive: true, force: true })
  fs.rmSync(path.join(TEMP_ROOT, '.agents'), { recursive: true, force: true })
  fs.rmSync(path.join(TEMP_ROOT, REPO_ID), { recursive: true, force: true })

  setTestCommand('node -e "process.exit(0)"')

  tickets.ensureTicketDirs(TEMP_ROOT)
  const frontmatter = tickets.buildFrontmatter({
    id: TICKET_ID,
    title: 'TDD gate',
    author: 'Brain-Corp Analyst',
    target_domain: REPO_ID,
    status: 'backlog',
    created_at: '2026-11-25',
    dependencies: []
  })
  writeFile(
    path.join(TEMP_ROOT, '.agents', 'tickets', 'backlog', `${TICKET_ID}-tdd-gate.md`),
    `${frontmatter}\n\n## Context / Finding\n\nText.\n`
  )

  fs.mkdirSync(FEATURE_DIR, { recursive: true })
  writeFile(path.join(FEATURE_DIR, 'tasks.md'), '# Tasks\n\n- [ ] T001 Implement it.\n')
}

function readTasks() {
  return fs.readFileSync(path.join(FEATURE_DIR, 'tasks.md'), 'utf8')
}

beforeEach(() => setupWorkspace())

after(() => {
  process.chdir(ORIGINAL_CWD)
  fs.rmSync(TEMP_ROOT, { recursive: true, force: true })
})

test('implement marks a task when the TDD test command passes', () => {
  const result = implement({
    ticketId: TICKET_ID,
    repoId: REPO_ID,
    taskId: 'T001',
    superpowers: ['tdd']
  })

  assert.equal(result.completedTask, 'T001')
  assert.equal(result.tdd.status, 0)
  assert.match(readTasks(), /- \[x\] T001/)
})

test('implement refuses to mark a task when the TDD test command fails', () => {
  setTestCommand('node -e "process.exit(1)"')

  assert.throws(
    () =>
      implement({
        ticketId: TICKET_ID,
        repoId: REPO_ID,
        taskId: 'T001',
        superpowers: ['tdd']
      }),
    /TDD gate failed/
  )

  assert.match(readTasks(), /- \[ \] T001/)
})

test('implement requires testCommand when the tdd superpower is active', () => {
  writeFile(
    path.join(TEMP_ROOT, 'config', 'system-map.json'),
    `${JSON.stringify({
      version: '1.0.0',
      repositories: [{ id: REPO_ID, name: REPO_ID, path: REPO_ID, role: 'provider' }],
      relationships: []
    })}\n`
  )

  assert.throws(
    () =>
      implement({
        ticketId: TICKET_ID,
        repoId: REPO_ID,
        taskId: 'T001',
        superpowers: ['tdd']
      }),
    /does not declare "testCommand"/
  )
})

test('implement stays backward compatible without the tdd superpower', () => {
  setTestCommand('node -e "process.exit(1)"')

  const result = implement({ ticketId: TICKET_ID, repoId: REPO_ID, taskId: 'T001' })

  assert.equal(result.completedTask, 'T001')
  assert.equal(result.tdd, null)
  assert.match(readTasks(), /- \[x\] T001/)
})
