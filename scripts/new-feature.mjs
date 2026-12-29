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
const featureDir = path.join(ROOT, 'src', 'features', slug)
const indexFile = path.join(featureDir, 'index.tsx')
const testFile = path.join(featureDir, `${slug}.test.ts`)
const registryFile = path.join(ROOT, 'src', 'features', 'registry.ts')

if (fs.existsSync(featureDir)) {
  console.error(`Feature folder already exists: src/features/${slug}`)
  process.exit(1)
}

fs.mkdirSync(featureDir, { recursive: true })

const indexContent = `import type { GameFeature } from '../types.ts'

export interface ${title.replaceAll(' ', '')}State {
  active: boolean
}

const INITIAL_STATE: ${title.replaceAll(' ', '')}State = {
  active: false,
}

export const ${featureVar}: GameFeature = {
  id: '${slug}',
  name: '${title}',
  initialState: INITIAL_STATE,

  onRunStart(ctx) {
    ctx.setState(INITIAL_STATE)
  },

  // Optional hooks:
  // getSwingSpeedMultiplier(ctx) { return ctx.getState(INITIAL_STATE).active ? 0.6 : 1 },
  // getScoreBonus(ctx, resolution) { return resolution.isPerfect ? 5 : 0 },
  // onEvent(event, ctx) { if (event.type === 'BLOCK_PLACED') { ... } },
  // HudSlot: () => { const state = useFeatureState('${slug}', INITIAL_STATE); return null },
  // SceneSlot: () => null,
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

// Register feature automatically in src/features/registry.ts
const registrySrc = fs.readFileSync(registryFile, 'utf8')
const importLine = `import { ${featureVar} } from './${slug}/index.tsx'\n`
if (!registrySrc.includes(importLine.trim())) {
  const updated = registrySrc
    .replace(
      "import type { GameFeature } from './types.ts'\n",
      `import type { GameFeature } from './types.ts'\n${importLine}`,
    )
    .replace(
      'export const FEATURES: readonly GameFeature[] = [\n',
      `export const FEATURES: readonly GameFeature[] = [\n  ${featureVar},\n`,
    )
  fs.writeFileSync(registryFile, updated, 'utf8')
}

console.log(`Created feature "${title}":`)
console.log(`  - src/features/${slug}/index.tsx`)
console.log(`  - src/features/${slug}/${slug}.test.ts`)
console.log(`  - Registered ${featureVar} in src/features/registry.ts`)
console.log('\nNext: implement hooks/slots in index.tsx, add assertions in the test, then run `npm run check`.')
