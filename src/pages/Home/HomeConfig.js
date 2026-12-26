// HomeConfig.js

const HOME_CONFIG = {
  // Background movement
  parallax: {
    enabled: true,
    intensity: 18,       // Maximum background movement in pixels
    smoothing: 0.12,     // Lower = smoother, slower movement
    resetOnLeave: true,
  },

  // Cursor light
  cursorLight: {
    enabled: false,
    size: 420,           // Diameter in pixels
    opacity: 0.12,
  },

  // Floating embers
  embers: {
    enabled: true,
    count: 54,
    minSize: 1,
    maxSize: 3,
    minDuration: 12,
    maxDuration: 28,
    maxDelay: 18,
  },

  // Distant lightning
  lightning: {
    enabled: false,
    minInterval: 3000,
    maxInterval: 10000,
    flashDuration: 160,
    doubleFlashChance: 0.85,
    secondFlashDelay: 280,
    secondFlashDuration: 100,
  },
};

export default HOME_CONFIG;