#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')
const PROJECTS_DIR = path.join(SRC_DIR, 'projects')
const PLATFORM_DIR = path.join(SRC_DIR, 'platform')
const scope = process.argv[2]?.trim()

function walk(dir) {
  if (!fs.existsSync(dir)) return []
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
  while ((match = re.exec(content)) !== null) names.push(match[1])
  return names
}

function printFileMap(dir, label) {
  console.log(`=== Repo Map: ${label} (file | lines | exports) ===`)
  for (const filePath of walk(dir)) {
    const rel = path.relative(ROOT, filePath).replaceAll(path.sep, '/')
    const content = fs.readFileSync(filePath, 'utf8')
    const lineCount = content.split('\n').length
    const exportsList = rel.endsWith('.css') ? ['(styles)'] : extractExports(content)
    const summary = exportsList.length > 0 ? exportsList.join(', ') : '(side-effect)'
    console.log(`${rel.padEnd(56)} ${String(lineCount).padStart(3)}L  ${summary}`)
  }
}

if (scope === 'platform') {
  printFileMap(PLATFORM_DIR, 'platform')
  process.exit(0)
}

if (scope) {
  const targetDir = path.join(PROJECTS_DIR, scope)
  if (!fs.existsSync(targetDir)) {
    console.error(`Unknown project "${scope}". Run \`npm run map\` to list available projects.`)
    process.exit(1)
  }
  printFileMap(targetDir, `project/${scope}`)
  process.exit(0)
}

// Default: compact platform overview so local AI never burns context on unrelated projects
console.log('=== Platform Hub Overview ===')
console.log('Platform shell: src/platform/ (run `npm run map platform` to inspect)')
console.log('\nProjects in src/projects/:')
if (fs.existsSync(PROJECTS_DIR)) {
  const dirs = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true }).filter((d) => d.isDirectory())
  for (const d of dirs.sort((a, b) => a.name.localeCompare(b.name))) {
    const pDir = path.join(PROJECTS_DIR, d.name)
    const files = walk(pDir)
    const manifestPath = path.join(pDir, 'manifest.ts')
    const manifest = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8') : ''
    const catMatch = manifest.match(/category:\s*['"]([^'"]+)['"]/)
    const category = catMatch ? catMatch[1] : 'unknown'
    console.log(
      `  - ${d.name.padEnd(22)} [${category.padEnd(9)}] ${String(files.length).padStart(2)} files  ->  npm run map ${d.name}`,
    )
  }
}
console.log('\nTip: Always zoom into ONE project with `npm run map <slug>` before editing.')
