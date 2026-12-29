import { defaultBlockColor } from './constants.ts'
import type { ThemeDefinition } from './types.ts'

/**
 * 1-File Visual Theme Registry.
 * To add a new theme, simply add an entry to `THEMES` below.
 * No other file needs to be edited.
 */
export const THEMES = {
  classic: {
    id: 'classic',
    label: 'Classic',
    platformColor: '#2C3E50',
    rimLightColor: '#4ECDC4',
    hemiSkyColor: '#b8d8ff',
    hemiGroundColor: '#1a1a2e',
    skyBaseHue: 220,
    skySaturation: 58,
    skyLightness: 11,
    blockColor: defaultBlockColor,
  },
  neon: {
    id: 'neon',
    label: 'Neon',
    platformColor: '#16162a',
    rimLightColor: '#ff2e97',
    hemiSkyColor: '#7df9ff',
    hemiGroundColor: '#0c0820',
    skyBaseHue: 265,
    skySaturation: 62,
    skyLightness: 9,
    blockColor(idx: number) {
      const hue = (180 + idx * 23) % 360
      return `hsl(${hue}, 92%, 58%)`
    },
  },
  sunset: {
    id: 'sunset',
    label: 'Sunset',
    platformColor: '#3b2436',
    rimLightColor: '#ff9a5a',
    hemiSkyColor: '#ffd4a3',
    hemiGroundColor: '#1e1024',
    skyBaseHue: 320,
    skySaturation: 48,
    skyLightness: 12,
    blockColor(idx: number) {
      const hue = (340 + idx * 11) % 360
      const lightness = 56 + (idx % 5) * 2
      return `hsl(${hue}, 82%, ${lightness}%)`
    },
  },
} as const satisfies Record<string, ThemeDefinition>

export type ThemeId = keyof typeof THEMES

export const THEME_LIST: readonly ThemeDefinition[] = Object.values(THEMES)

export function getTheme(themeId: string): ThemeDefinition {
  return Object.prototype.hasOwnProperty.call(THEMES, themeId)
    ? THEMES[themeId as ThemeId]
    : THEMES.classic
}

export function getSkyColorForBlocks(theme: ThemeDefinition, blockCount: number): string {
  const hue = (theme.skyBaseHue + Math.floor(blockCount / 10) * 25) % 360
  return `hsl(${hue}, ${theme.skySaturation}%, ${theme.skyLightness}%)`
}
