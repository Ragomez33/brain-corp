/**
 * Decides how `brain init` should handle a detected workspace drift.
 *
 * Returns:
 *   - "run":  refresh immediately (explicit --upgrade, or accepted prompt).
 *   - "ask":  interactive prompt because the engine/assets versions differ.
 *   - "skip": no refresh; the caller may still print the upgrade hint.
 */
function upgradeMode({ recommended = false, flag = null, interactive = false } = {}) {
  if (flag === 'upgrade') return 'run'
  if (flag === 'no-upgrade') return 'skip'
  if (!recommended) return 'skip'
  return interactive ? 'ask' : 'skip'
}

function parseUpgradeFlag(argv = process.argv) {
  if (argv.includes('--upgrade')) return 'upgrade'
  if (argv.includes('--no-upgrade')) return 'no-upgrade'
  return null
}

module.exports = {
  parseUpgradeFlag,
  upgradeMode
}
