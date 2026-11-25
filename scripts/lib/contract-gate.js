const path = require('node:path')
const { readSystemMap } = require('./system-map')
const { t } = require('./i18n')

const AUDIT_INDEX = path.resolve(__dirname, '..', '..', 'dist', 'modules', 'audit', 'index.js')

function loadAudit() {
  try {
    return require(AUDIT_INDEX)
  } catch {
    return null
  }
}

function relationshipsOf(map) {
  return Array.isArray(map && map.relationships) ? map.relationships : []
}

function participatesInRelationship(map, repositoryId) {
  const id = String(repositoryId || '').trim().toLowerCase()

  if (!id || id === 'shared') {
    return relationshipsOf(map).some(relationship => relationship.from !== relationship.to)
  }

  return relationshipsOf(map).some(relationship => {
    if (relationship.from === relationship.to) return false
    return (
      String(relationship.from || '').toLowerCase() === id ||
      String(relationship.to || '').toLowerCase() === id
    )
  })
}

function runContractGate({
  rootDir = process.cwd(),
  repositoryId = null,
  base = null,
  disabled = false
} = {}) {
  if (disabled) {
    return { ran: false, skipped: true, blocked: false, reason: 'noGate', findings: [] }
  }

  const map = readSystemMap(rootDir)

  if (!participatesInRelationship(map, repositoryId)) {
    return { ran: false, skipped: true, blocked: false, reason: 'noRelationship', findings: [] }
  }

  const audit = loadAudit()

  if (!audit) {
    return { ran: false, skipped: true, blocked: false, reason: 'noBuild', findings: [] }
  }

  const normalizedRepo =
    repositoryId && String(repositoryId).toLowerCase() !== 'shared' ? repositoryId : undefined

  const report = audit.runAudit('contract-guard', {
    root: rootDir,
    repo: normalizedRepo,
    base: base || undefined
  })

  const blocking = report.findings.filter(
    finding => finding.severity === 'high' || finding.severity === 'critical'
  )

  return {
    ran: true,
    skipped: false,
    blocked: blocking.length > 0,
    reason: null,
    base: base || 'HEAD',
    report,
    findings: report.findings,
    blocking,
    summary: report.summary
  }
}

function reportGate(gate, { failOnBlocked = true } = {}) {
  if (!gate.ran) {
    if (gate.reason === 'noGate') console.error(t('gate.disabled'))
    else if (gate.reason === 'noRelationship') console.error(t('gate.skipNoRelationship'))
    else if (gate.reason === 'noBuild') console.error(t('gate.skipNoBuild'))
    return
  }

  if (!gate.blocked) {
    console.error(t('gate.ok', { base: gate.base, findings: gate.findings.length }))
    return
  }

  console.error(t('gate.blocked', { count: gate.blocking.length, base: gate.base }))

  for (const finding of gate.blocking) {
    console.error(
      t('gate.finding', {
        severity: finding.severity,
        repo: finding.repo || '',
        file: finding.file ? `:${finding.file}` : '',
        message: finding.message
      })
    )
  }

  if (failOnBlocked) {
    console.error(t('gate.hint'))
    process.exit(1)
  }
}

function gateSummary(gate) {
  return {
    ran: gate.ran,
    skipped: gate.skipped,
    blocked: Boolean(gate.blocked),
    reason: gate.reason || null,
    base: gate.base || null,
    findings: gate.findings ? gate.findings.length : 0,
    blocking: gate.blocking ? gate.blocking.length : 0
  }
}

module.exports = {
  gateSummary,
  participatesInRelationship,
  reportGate,
  runContractGate
}
