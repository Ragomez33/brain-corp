const fs = require('node:fs')
const path = require('node:path')

const PACKAGE_PATH = path.join(__dirname, '..', '..', 'package.json')

function readEngineVersion(packagePath = PACKAGE_PATH) {
  try {
    const parsed = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
    return typeof parsed.version === 'string' ? parsed.version : null
  } catch {
    return null
  }
}

module.exports = {
  PACKAGE_PATH,
  readEngineVersion
}
