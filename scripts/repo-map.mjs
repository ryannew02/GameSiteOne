#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(full))
    else if (/\.(ts|tsx|css)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) files.push(full)
  }
  return files
}

function extractExports(content) {
  const names = []
  const re = /^export\s+(?:default\s+)?(?:async\s+)?(?:function|const|class|interface|type)\s+([A-Za-z0-9_]+)/gm
  let match
  while ((match = re.exec(content)) !== null) {
    names.push(match[1])
  }
  return names
}

console.log('=== Repo Map (file | lines | exports) ===')
for (const filePath of walk(SRC_DIR)) {
  const rel = path.relative(ROOT, filePath).replaceAll(path.sep, '/')
  const content = fs.readFileSync(filePath, 'utf8')
  const lineCount = content.split('\n').length
  const exportsList = rel.endsWith('.css') ? ['(styles)'] : extractExports(content)
  const summary = exportsList.length > 0 ? exportsList.join(', ') : '(side-effect)'
  console.log(`${rel.padEnd(44)} ${String(lineCount).padStart(3)}L  ${summary}`)
}
