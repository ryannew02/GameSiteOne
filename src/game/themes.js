/**
 * Data-driven visual theme registry.
 * To add a new theme, append an entry to THEMES — no other files need changes.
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
    blockColor(idx) {
      const hue = (idx * 17) % 360
      const lightness = 54 + Math.min(idx, 10) * 1.2
      return `hsl(${hue}, 76%, ${lightness}%)`
    },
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
    blockColor(idx) {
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
    blockColor(idx) {
      const hue = (340 + idx * 11) % 360
      const lightness = 56 + (idx % 5) * 2
      return `hsl(${hue}, 82%, ${lightness}%)`
    },
  },
}

export const THEME_LIST = Object.values(THEMES)

export function getTheme(themeId) {
  return THEMES[themeId] || THEMES.classic
}

export function getSkyColorForBlocks(theme, blockCount) {
  const hue = (theme.skyBaseHue + Math.floor(blockCount / 10) * 25) % 360
  return `hsl(${hue}, ${theme.skySaturation}%, ${theme.skyLightness}%)`
}
