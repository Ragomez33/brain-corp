const { test } = require('node:test')
const assert = require('node:assert/strict')

const { parseUpgradeFlag, upgradeMode } = require('../scripts/lib/init-upgrade')

test('init upgrade mode follows explicit flags first', () => {
  assert.equal(upgradeMode({ recommended: false, flag: 'upgrade', interactive: false }), 'run')
  assert.equal(upgradeMode({ recommended: true, flag: 'upgrade', interactive: true }), 'run')
  assert.equal(upgradeMode({ recommended: true, flag: 'no-upgrade', interactive: true }), 'skip')
})

test('init upgrade mode only asks when drift is detected and the terminal is interactive', () => {
  assert.equal(upgradeMode({ recommended: true, flag: null, interactive: true }), 'ask')
  assert.equal(upgradeMode({ recommended: true, flag: null, interactive: false }), 'skip')
  assert.equal(upgradeMode({ recommended: false, flag: null, interactive: true }), 'skip')
})

test('parseUpgradeFlag reads --upgrade and --no-upgrade', () => {
  assert.equal(parseUpgradeFlag(['node', 'init', '--upgrade']), 'upgrade')
  assert.equal(parseUpgradeFlag(['node', 'init', '--no-upgrade']), 'no-upgrade')
  assert.equal(parseUpgradeFlag(['node', 'init']), null)
})
