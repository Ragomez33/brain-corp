const fs = require('node:fs')
const path = require('node:path')

function ensureDirectory(directory) {
  fs.mkdirSync(directory, { recursive: true })
}

function writeFile(source, target) {
  ensureDirectory(path.dirname(target))
  fs.copyFileSync(source, target)

  try {
    fs.chmodSync(target, fs.statSync(source).mode)
  } catch {
    // POSIX permissions do not apply on Windows.
  }
}

/**
 * Copies a single asset file.
 *
 * `strategy(source, target)` may return:
 *   - "write": overwrite the target with the packaged source.
 *   - "keep": leave the target untouched (already up to date).
 *   - "conflict": leave the target untouched and flag a conflict.
 *
 * Without a strategy the legacy `overwrite` boolean is used.
 */
function copyFile(source, target, { overwrite = false, strategy = null } = {}) {
  if (!fs.existsSync(source)) {
    throw new Error(`Missing packaged asset: ${source}`)
  }

  const exists = fs.existsSync(target)

  if (strategy) {
    const decision = strategy(source, target)

    if (decision === 'keep') {
      return { created: false, path: target, source, status: 'unchanged' }
    }

    if (decision === 'conflict') {
      return { created: false, path: target, source, status: 'conflict' }
    }

    writeFile(source, target)
    return { created: true, path: target, source, status: exists ? 'updated' : 'created' }
  }

  if (exists && !overwrite) {
    return { created: false, path: target, source, status: 'skipped' }
  }

  writeFile(source, target)
  return { created: true, path: target, source, status: exists ? 'updated' : 'created' }
}

function copyDirectory(source, target, options = {}) {
  if (!fs.existsSync(source)) return []

  const results = []
  ensureDirectory(target)

  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)

    if (entry.isDirectory()) {
      results.push(...copyDirectory(sourcePath, targetPath, options))
    } else if (entry.isFile()) {
      results.push(copyFile(sourcePath, targetPath, options))
    }
  }

  return results
}

module.exports = {
  copyDirectory,
  copyFile,
  ensureDirectory
}
