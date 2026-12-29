#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = path.join(ROOT, 'src')
const PROJECTS_DIR = path.join(SRC_DIR, 'projects')
const PLATFORM_REGISTRY = path.join(SRC_DIR, 'platform', 'registry.ts')
const MAX_LINES = 240

const violations = []

function walk(dir) {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(full))
    else if (/\.(ts|tsx|css)$/.test(entry.name)) files.push(full)
  }
  return files
}

function addViolation(relPath, line, message, fix) {
  violations.push(`${relPath}${line ? `:${line}` : ''} — ${message}\n  Fix: ${fix}`)
}

function getProjectSlug(relPath) {
  const m = relPath.match(/^src\/projects\/([^/]+)\//)
  return m ? m[1] : null
}

for (const filePath of walk(SRC_DIR)) {
  const rel = path.relative(ROOT, filePath).replaceAll(path.sep, '/')
  const content = fs.readFileSync(filePath, 'utf8')
  const lines = content.split('\n')
  const projectSlug = getProjectSlug(rel)

  // 1. Compact file ceiling for local AI context efficiency
  if (lines.length > MAX_LINES) {
    addViolation(
      rel,
      null,
      `File has ${lines.length} lines (limit: ${MAX_LINES}).`,
      'Split cohesive helpers or subcomponents into a dedicated module.',
    )
  }

  // 2. Cross-project import firewall (Project A may NEVER import from Project B)
  if (projectSlug) {
    lines.forEach((line, idx) => {
      const importMatch = line.match(/from\s+['"]([^'"]+)['"]/)
      if (!importMatch) return
      const spec = importMatch[1]
      if (!spec.startsWith('.')) return
      const resolved = path.relative(ROOT, path.resolve(path.dirname(filePath), spec)).replaceAll(path.sep, '/')
      const targetSlug = getProjectSlug(resolved)
      if (targetSlug && targetSlug !== projectSlug) {
        addViolation(
          rel,
          idx + 1,
          `Cross-project import from "${projectSlug}" into "${targetSlug}".`,
          'Keep projects strictly isolated. Share only platform contracts from `src/platform/types.ts`.',
        )
      }
    })
  }

  // 3. Lazy-loading firewall: src/platform/registry.ts may only import project manifests
  if (rel === 'src/platform/registry.ts') {
    lines.forEach((line, idx) => {
      const m = line.match(/from\s+['"](\.\.\/projects\/[^'"]+)['"]/)
      if (m && !m[1].endsWith('/manifest.ts')) {
        addViolation(
          rel,
          idx + 1,
          'src/platform/registry.ts must only import `manifest.ts` from projects.',
          'Load the project app lazily inside `manifest.ts` via `load: () => import(...)`.',
        )
      }
    })
  }

  // 4. CSS isolation firewall: project CSS may NOT override global html/body/:root rules
  if (projectSlug && rel.endsWith('.css')) {
    lines.forEach((line, idx) => {
      if (/^\s*(html|body|#root|:root)\b/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'Project CSS must not style global `html`, `body`, `#root`, or `:root` (breaks other projects).',
          `Scope rules and CSS variables inside your project root class (e.g. \`.proj-${projectSlug}\` or \`.tb-root\`).`,
        )
      }
    })
  }

  // 5. Pure domain boundary: `game/` or `domain/` folders stay React/Three-free
  if (/\/(game|domain)\//.test(rel) && !rel.endsWith('.test.ts')) {
    lines.forEach((line, idx) => {
      if (/from\s+['"](react|react-dom|three|@react-three\/)/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'Pure domain folder (`game/` or `domain/`) must not import React or Three.js.',
          'Keep rendering in `components/` and pass plain data into domain logic.',
        )
      }
    })
  }

  // 6. Centralized persistence boundary
  if (!rel.endsWith('/storage.ts') && !rel.endsWith('.test.ts')) {
    lines.forEach((line, idx) => {
      if (/\blocalStorage\b/.test(line)) {
        addViolation(
          rel,
          idx + 1,
          'Direct localStorage access outside a dedicated `storage.ts` module.',
          'Wrap persistence in a safe `storage.ts` helper.',
        )
      }
    })
  }

  // 7. Block TypeScript escape hatches and known R3F anti-patterns
  lines.forEach((line, idx) => {
    if (/(?::\s*any\b|\bas\s+any\b)/.test(line)) {
      addViolation(rel, idx + 1, 'Avoid `any` type escapes.', 'Use `unknown` with narrowing or a proper interface.')
    }
    if (/@ts-(?:ignore|expect-error)\b/.test(line)) {
      addViolation(rel, idx + 1, 'Avoid `@ts-ignore` / `@ts-expect-error`.', 'Fix the underlying type mismatch.')
    }
    if (/<primitive\b[^>]*\bargs=/.test(line)) {
      addViolation(rel, idx + 1, 'R3F ignores `args` on <primitive>.', 'Use `geometry={UNIT_BOX}` + `scale={[w, h, d]}`.')
    }
    if (/<Environment\b[^>]*\bpreset=/.test(line)) {
      addViolation(rel, idx + 1, 'External CDN HDR fetch via <Environment preset=...>.', 'Use local Three.js lights.')
    }
    if (/window\.dispatchEvent\(\s*new\s+CustomEvent/.test(line)) {
      addViolation(rel, idx + 1, 'Avoid window CustomEvent hacks.', 'Use typed state/callbacks instead.')
    }
    if (/\*\s*0\.016\b/.test(line)) {
      addViolation(rel, idx + 1, 'Hardcoded 0.016 frame step is frame-rate dependent.', 'Use clamped `delta`.')
    }
  })
}

// 8. Ensure every project folder in src/projects/<slug>/ has manifest.ts and is registered
if (fs.existsSync(PROJECTS_DIR)) {
  const platformRegistry = fs.existsSync(PLATFORM_REGISTRY) ? fs.readFileSync(PLATFORM_REGISTRY, 'utf8') : ''
  for (const entry of fs.readdirSync(PROJECTS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) continue
    const slug = entry.name
    const manifestPath = path.join(PROJECTS_DIR, slug, 'manifest.ts')
    if (!fs.existsSync(manifestPath)) {
      addViolation(`src/projects/${slug}`, null, 'Missing `manifest.ts`.', `Create src/projects/${slug}/manifest.ts.`)
    }
    if (!new RegExp(`projects/${slug}/manifest(?:\\.ts)?['"]`).test(platformRegistry)) {
      addViolation(
        `src/projects/${slug}`,
        null,
        `Project "${slug}" is not registered in src/platform/registry.ts.`,
        'Import its manifest and add it to `PROJECTS` in src/platform/registry.ts.',
      )
    }
  }
}

// 9. Ensure Tower Builder feature subfolders are registered
const tbFeaturesDir = path.join(PROJECTS_DIR, 'tower-builder', 'features')
if (fs.existsSync(tbFeaturesDir)) {
  const tbRegPath = path.join(tbFeaturesDir, 'registry.ts')
  const tbReg = fs.existsSync(tbRegPath) ? fs.readFileSync(tbRegPath, 'utf8') : ''
  for (const entry of fs.readdirSync(tbFeaturesDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) continue
    if (!tbReg.includes(`./${entry.name}/`)) {
      addViolation(
        `src/projects/tower-builder/features/${entry.name}`,
        null,
        `Feature "${entry.name}" is not registered in tower-builder/features/registry.ts.`,
        'Import and add it to FEATURES in registry.ts.',
      )
    }
  }
}

if (violations.length > 0) {
  console.error(`\n[verify-repo] Found ${violations.length} architectural violation(s):\n`)
  for (const v of violations) console.error(`- ${v}\n`)
  process.exit(1)
}

console.log('[verify-repo] All platform & isolation guardrails passed.')
