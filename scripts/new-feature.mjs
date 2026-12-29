#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const rawSlug = process.argv[2]?.trim()
if (!rawSlug || !/^[a-z][a-z0-9-]*$/.test(rawSlug)) {
  console.error('Usage: npm run new:feature <kebab-case-name>  (e.g. npm run new:feature slow-mo)')
  process.exit(1)
}

const slug = rawSlug
const camel = slug.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase())
const featureVar = `${camel}Feature`
const title = slug
  .split('-')
  .map((part) => part[0].toUpperCase() + part.slice(1))
  .join(' ')

const ROOT = process.cwd()
const tbDir = path.join(ROOT, 'src', 'projects', 'tower-builder')
const featureDir = path.join(tbDir, 'features', slug)
const indexFile = path.join(featureDir, 'index.tsx')
const testFile = path.join(featureDir, `${slug}.test.ts`)
const registryFile = path.join(tbDir, 'features', 'registry.ts')

if (fs.existsSync(featureDir)) {
  console.error(`Feature folder already exists: src/projects/tower-builder/features/${slug}`)
  process.exit(1)
}

fs.mkdirSync(featureDir, { recursive: true })

const stateType = `${title.replaceAll(' ', '')}State`

const indexContent = `import type { GameFeature } from '../types.ts'

export interface ${stateType} {
  active: boolean
}

const INITIAL_STATE: ${stateType} = {
  active: false,
}

export const ${featureVar}: GameFeature = {
  id: '${slug}',
  name: '${title}',
  initialState: INITIAL_STATE,

  onRunStart(ctx) {
    ctx.setState(INITIAL_STATE)
  },
}
`

const testContent = `import { describe, it, expect, afterEach } from 'vitest'
import { createGameEngine, type GameEngine } from '../../game/engine.ts'
import { createMemoryStorage } from '../../game/storage.ts'
import { ${featureVar} } from './index.tsx'

describe('${title} feature', () => {
  let engine: GameEngine | null = null

  afterEach(() => {
    engine?.dispose()
    engine = null
  })

  it('initializes state cleanly on run start', () => {
    engine = createGameEngine(createMemoryStorage(), [${featureVar}])
    engine.start()
    expect(engine.getFeatureState('${slug}', { active: true })).toEqual({ active: false })
  })
})
`

fs.writeFileSync(indexFile, indexContent, 'utf8')
fs.writeFileSync(testFile, testContent, 'utf8')

const registrySrc = fs.readFileSync(registryFile, 'utf8')
const importLine = `import { ${featureVar} } from './${slug}/index.tsx'`
if (!registrySrc.includes(importLine)) {
  let updated = registrySrc.includes('// <registry:imports>')
    ? registrySrc.replace('// <registry:imports>', `${importLine}\n// <registry:imports>`)
    : `${importLine}\n${registrySrc}`
  updated = updated.includes('// <registry:entries>')
    ? updated.replace('// <registry:entries>', `${featureVar},\n  // <registry:entries>`)
    : updated.replace('export const FEATURES: readonly GameFeature[] = [\n', `export const FEATURES: readonly GameFeature[] = [\n  ${featureVar},\n`)
  fs.writeFileSync(registryFile, updated, 'utf8')
}

console.log(`Created Tower Builder feature "${title}":`)
console.log(`  - src/projects/tower-builder/features/${slug}/index.tsx`)
console.log(`  - src/projects/tower-builder/features/${slug}/${slug}.test.ts`)
console.log(`  - Registered ${featureVar} in src/projects/tower-builder/features/registry.ts`)
