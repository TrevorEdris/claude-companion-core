// Types
export type {
  Rarity,
  CompanionEntry,
  SpriteData,
  Eye,
  CompanionRoll,
  QuipPool,
  CompanionConfig,
  ContextCategory,
  SpriteAnimation,
  AnimationMap,
  CompanionState,
} from './types.js'
export { EYES, DEFAULT_RARITY_WEIGHTS } from './types.js'

// PRNG
export { mulberry32, hashString, pick, weightedSelect } from './prng.js'

// Config
export { getConfigDir, loadConfig, saveConfig } from './config.js'

// Roll
export { rollFromSeed, roll, reroll, type RollOptions, type RollWithConfigOptions } from './roll.js'

// Sprites
export { loadSprite, loadAllSprites, validateSprite, renderSprite, type SpriteValidationError } from './sprites.js'

// Rainbow
export { isVisible, renderShiny, wrapShiny } from './rainbow.js'

// CLI
export { parseFlags, renderStatBar, type Flags } from './cli.js'
