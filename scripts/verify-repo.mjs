#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')
const FEATURES_DIR = path.join(SRC_DIR, 'features')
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

  // 1. Compact file ceiling for local AI context efficiency
  if (lines.length > MAX_LINES) {
    addViolation(
      rel,
      null,
      `File has ${lines.length} lines (limit: ${MAX_LINES}).`,
      'Split cohesive helpers or subcomponents into a dedicated module.',
    )
  }

  // 2. Pure domain boundary: src/game/ must remain React-free and Three.js-free
  if (rel.startsWith('src/game/') && !rel.endsWith('.test.ts')) {
    lines.forEach((line, idx) => {
      if (/from\s+['"](react|react-dom|three|@react-three\/)/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'src/game/ must remain framework-free (no React or Three.js imports).',
          'Keep rendering in src/components/ or src/features/ and pass plain data into src/game/.',
        )
      }
    })
  }

  // 3. Centralized persistence boundary
  if (rel !== 'src/game/storage.ts' && !rel.endsWith('.test.ts')) {
    lines.forEach((line, idx) => {
      if (/\blocalStorage\b/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'Direct localStorage access outside src/game/storage.ts.',
          'Use `storage.getJson(key, fallback)` / `storage.setJson(key, val)` instead.',
        )
      }
    })
  }

  // 4. Block TypeScript escape hatches and known R3F anti-patterns
  lines.forEach((line, idx) => {
    if (/(?::\s*any\b|\bas\s+any\b)/.test(line)) {
      addViolation(
        rel,
        idx + 1,
        'Avoid `any` type escapes.',
        'Use `unknown` with type narrowing or a dedicated interface in `src/game/types.ts`.',
      )
    }
    if (/@ts-(?:ignore|expect-error)\b/.test(line)) {
      addViolation(
        rel,
        idx + 1,
        'Avoid suppressing TypeScript errors with @ts-ignore / @ts-expect-error.',
        'Fix the underlying type mismatch cleanly.',
      )
    }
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

// 5. Ensure every feature subfolder in src/features/<slug>/ is wired into registry.ts
if (fs.existsSync(FEATURES_DIR)) {
  const registryPath = path.join(FEATURES_DIR, 'registry.ts')
  const registryContent = fs.existsSync(registryPath) ? fs.readFileSync(registryPath, 'utf8') : ''
  for (const entry of fs.readdirSync(FEATURES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) continue
    const slug = entry.name
    if (!registryContent.includes(`./${slug}/`)) {
      addViolation(
        `src/features/${slug}`,
        null,
        `Feature folder "${slug}" is not registered in src/features/registry.ts.`,
        `Import and add it to FEATURES in src/features/registry.ts (or delete the unused folder).`,
      )
    }
  }
}

if (violations.length > 0) {
  console.error(`\n[verify-repo] Found ${violations.length} architectural violation(s):\n`)
  for (const v of violations) console.error(`- ${v}\n`)
  process.exit(1)
}

console.log('[verify-repo] All architectural guardrails passed.')
