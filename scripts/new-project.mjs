#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const VALID_CATEGORIES = ['games', 'apps', 'community']
const rawSlug = process.argv[2]?.trim()
const category = (process.argv[3]?.trim() || 'apps').toLowerCase()

if (!rawSlug || !/^[a-z][a-z0-9-]*$/.test(rawSlug) || !VALID_CATEGORIES.includes(category)) {
  console.error('Usage: npm run new:project <kebab-case-slug> [games|apps|community]')
  console.error('Examples:')
  console.error('  npm run new:project rv-rentals apps')
  console.error('  npm run new:project snake-arcade games')
  console.error('  npm run new:project community-forum community')
  process.exit(1)
}

const slug = rawSlug
const camel = slug.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase())
const pascal = camel[0].toUpperCase() + camel.slice(1)
const manifestVar = `${camel}Manifest`
const title = slug
  .split('-')
  .map((part) => part[0].toUpperCase() + part.slice(1))
  .join(' ')

const isGame = category === 'games'
const defaultIcon = category === 'games' ? '🕹️' : category === 'community' ? '💬' : '🧭'

const ROOT = process.cwd()
const projectDir = path.join(ROOT, 'src', 'projects', slug)
const registryFile = path.join(ROOT, 'src', 'platform', 'registry.ts')

if (fs.existsSync(projectDir)) {
  console.error(`Project already exists: src/projects/${slug}`)
  process.exit(1)
}

fs.mkdirSync(projectDir, { recursive: true })

const manifestContent = `import type { ProjectManifest } from '../../platform/types.ts'

export const ${manifestVar}: ProjectManifest = {
  id: '${slug}',
  title: '${title}',
  tagline: 'Isolated ${category} project ready for customization.',
  category: '${category}',
  icon: '${defaultIcon}',
  fullscreen: ${isGame},
  tags: ['${category === 'games' ? 'Game' : category === 'community' ? 'Community' : 'Web App'}'],
  load: () => import('./index.tsx'),
}
`

const appContent = `import type { PlatformProjectProps } from '../../platform/types.ts'
import './styles.css'

export default function ${pascal}App({ subpath, navigate }: PlatformProjectProps) {
  const basePath = '/${category}/${slug}'

  return (
    <section className="proj-${slug}">
      <header className="proj-${slug}-header">
        <h1>${title}</h1>
        <p className="proj-${slug}-muted">
          Self-contained project sandbox. Edit only files inside <code>src/projects/${slug}/</code>.
        </p>
      </header>

      <div className="proj-${slug}-card">
        <p>Active sub-route: <code>{subpath || '/'}</code></p>
        <div className="proj-${slug}-actions">
          <button type="button" className="proj-${slug}-btn-primary" onClick={() => navigate(basePath)}>
            Overview
          </button>
          <button type="button" className="proj-${slug}-btn" onClick={() => navigate(\`\${basePath}/details\`)}>
            Details Subpage
          </button>
        </div>
      </div>
    </section>
  )
}
`

const cssContent = `/* Strictly scoped to .proj-${slug} — uses platform light tokens (--pf-*) */
.proj-${slug} {
  max-width: 960px;
  margin: 0 auto;
  padding: 36px 20px 72px;
  color: var(--pf-ink);
}

.proj-${slug}-header {
  margin-bottom: 24px;
}

.proj-${slug}-header h1 {
  font-family: var(--pf-font-display);
  font-size: clamp(1.8rem, 4vw, 2.4rem);
  letter-spacing: -0.025em;
  margin-bottom: 6px;
}

.proj-${slug}-muted {
  color: var(--pf-muted);
}

.proj-${slug}-card {
  background: var(--pf-surface);
  border: 1px solid var(--pf-border);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--pf-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.proj-${slug}-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.proj-${slug}-btn, .proj-${slug}-btn-primary {
  padding: 9px 18px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.proj-${slug}-btn {
  background: var(--pf-surface);
  border: 1px solid var(--pf-border-strong);
  color: var(--pf-ink);
}

.proj-${slug}-btn-primary {
  background: var(--pf-accent);
  border: 1px solid var(--pf-accent);
  color: #ffffff;
}
`

const testContent = `import { describe, it, expect } from 'vitest'
import { ${manifestVar} } from './manifest.ts'

describe('${title} project manifest', () => {
  it('declares valid isolated metadata', () => {
    expect(${manifestVar}.id).toBe('${slug}')
    expect(${manifestVar}.category).toBe('${category}')
  })
})
`

fs.writeFileSync(path.join(projectDir, 'manifest.ts'), manifestContent, 'utf8')
fs.writeFileSync(path.join(projectDir, 'index.tsx'), appContent, 'utf8')
fs.writeFileSync(path.join(projectDir, 'styles.css'), cssContent, 'utf8')
fs.writeFileSync(path.join(projectDir, `${slug}.test.ts`), testContent, 'utf8')

// Register manifest resiliently in src/platform/registry.ts
const registrySrc = fs.readFileSync(registryFile, 'utf8')
const importLine = `import { ${manifestVar} } from '../projects/${slug}/manifest.ts'`
if (!registrySrc.includes(importLine)) {
  let updated = registrySrc.includes('// <registry:imports>')
    ? registrySrc.replace('// <registry:imports>', `${importLine}\n// <registry:imports>`)
    : `${importLine}\n${registrySrc}`
  updated = updated.includes('// <registry:entries>')
    ? updated.replace('// <registry:entries>', `${manifestVar},\n  // <registry:entries>`)
    : updated.replace('export const PROJECTS: readonly ProjectManifest[] = [\n', `export const PROJECTS: readonly ProjectManifest[] = [\n  ${manifestVar},\n`)
  fs.writeFileSync(registryFile, updated, 'utf8')
}

console.log(`Created isolated project "${title}" (${category}):`)
console.log(`  - src/projects/${slug}/manifest.ts`)
console.log(`  - src/projects/${slug}/index.tsx`)
console.log(`  - src/projects/${slug}/styles.css`)
console.log(`  - src/projects/${slug}/${slug}.test.ts`)
console.log(`  - Registered ${manifestVar} in src/platform/registry.ts -> #/${category}/${slug}`)
console.log(`\nNext: run \`npm run map ${slug}\` and \`npm run check\`.`)
