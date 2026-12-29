#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')
const MAX_LINES = 240

const violations = []

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...walk(full))
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      files.push(full)
    }
  }
  return files
}

function addViolation(relPath, line, message, fix) {
  violations.push(`${relPath}${line ? `:${line}` : ''} — ${message}\n  Fix: ${fix}`)
}

for (const filePath of walk(SRC_DIR)) {
  const rel = path.relative(ROOT, filePath).replaceAll(path.sep, '/')
  const content = fs.readFileSync(filePath, 'utf8')
  const lines = content.split('\n')

  // 1. Keep every file compact for small-context local models
  if (lines.length > MAX_LINES) {
    addViolation(
      rel,
      null,
      `File has ${lines.length} lines (limit: ${MAX_LINES}).`,
      'Split cohesive helpers or subcomponents into a dedicated module.',
    )
  }

  // 2. Pure domain layer (src/game/) must stay React-free and Three.js-free
  if (rel.startsWith('src/game/') && !rel.endsWith('.test.ts')) {
    lines.forEach((line, idx) => {
      if (/from\s+['"](react|react-dom|three|@react-three\/)/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'src/game/ must remain framework-free (no React or Three.js imports).',
          'Keep rendering in src/components/ and pass plain data into src/game/.',
        )
      }
    })
  }

  // 3. Centralize localStorage access inside src/game/storage.ts
  if (rel !== 'src/game/storage.ts' && !rel.endsWith('.test.ts')) {
    lines.forEach((line, idx) => {
      if (/\blocalStorage\b/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'Direct localStorage access outside src/game/storage.ts.',
          'Add a typed getter/setter to src/game/storage.ts instead.',
        )
      }
    })
  }

  // 4. Block known R3F and architecture anti-patterns
  lines.forEach((line, idx) => {
    if (/<primitive\b[^>]*\bargs=/.test(line)) {
      addViolation(
        rel,
        idx + 1,
        'R3F ignores `args` on <primitive>.',
        'Use `geometry={UNIT_BOX}` + `scale={[w, h, d]}` on <mesh> instead.',
      )
    }
    if (/<Environment\b[^>]*\bpreset=/.test(line)) {
      addViolation(
        rel,
        idx + 1,
        'External CDN HDR fetch via <Environment preset=...>.',
        'Use local Three.js lights in src/components/SceneEnvironment.tsx.',
      )
    }
    if (/window\.dispatchEvent\(\s*new\s+CustomEvent/.test(line)) {
      addViolation(
        rel,
        idx + 1,
        'Avoid window CustomEvent hacks to bridge components.',
        'Call typed methods or emit GameEvents through src/game/engine.ts.',
      )
    }
    if (/\*\s*0\.016\b/.test(line)) {
      addViolation(
        rel,
        idx + 1,
        'Hardcoded 0.016 frame step is frame-rate dependent.',
        'Use clamped `delta = Math.min(rawDelta, 0.05)` from useFrame.',
      )
    }
  })
}

if (violations.length > 0) {
  console.error(`\n[verify-repo] Found ${violations.length} architectural violation(s):\n`)
  for (const v of violations) console.error(`- ${v}\n`)
  process.exit(1)
}

console.log('[verify-repo] All architectural guardrails passed.')
