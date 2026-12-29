// Safe localStorage helpers — never throw in private browsing or restricted iframes

const KEYS = {
  BEST_SCORE: 'tower_best',
  MUTED: 'tower_muted',
  THEME_ID: 'tower_theme',
}

function readRaw(key, fallback) {
  try {
    if (typeof localStorage === 'undefined') return fallback
    const value = localStorage.getItem(key)
    return value === null ? fallback : value
  } catch {
    return fallback
  }
}

function writeRaw(key, value) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, String(value))
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export const storage = {
  getBestScore() {
    return parseInt(readRaw(KEYS.BEST_SCORE, '0'), 10) || 0
  },
  setBestScore(score) {
    writeRaw(KEYS.BEST_SCORE, score)
  },
  getMuted() {
    return readRaw(KEYS.MUTED, 'false') === 'true'
  },
  setMuted(muted) {
    writeRaw(KEYS.MUTED, muted)
  },
  getThemeId(defaultId = 'classic') {
    return readRaw(KEYS.THEME_ID, defaultId)
  },
  setThemeId(themeId) {
    writeRaw(KEYS.THEME_ID, themeId)
  },
}
