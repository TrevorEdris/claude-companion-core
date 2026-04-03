export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythical'

export type CompanionEntry = {
  id: number
  name: string
  rarity: Rarity
  categories: string[]
}

export type SpriteData = {
  id: number
  name: string
  frames: string[][]
}

export type Eye = '·' | '✦' | '×' | '◉' | '@' | '°'

export type CompanionRoll = {
  entry: CompanionEntry
  shiny: boolean
  eye: Eye
}

export type QuipPool = Record<string, ((name: string) => string)[]>

export type CompanionConfig = {
  configName: string
  salt: string
  shinyThreshold: number
  rarityWeights: Record<Rarity, number>
  pool: CompanionEntry[]
  buildPrompt: (name: string, categories: string[], context: string) => string
  quipPool: QuipPool
  probabilities: {
    sessionStart: number
    idle: number
    testResult: number
    commit: number
    push: number
    danger: number
    stopIdle: number
  }
}

export type ContextCategory =
  | 'session_start'
  | 'user_prompt'
  | 'test_pass'
  | 'test_fail'
  | 'commit'
  | 'push'
  | 'danger'
  | 'idle'

export type SpriteAnimation = {
  frames: string[][]
  intervalMs: number
  durationMs: number
}

export type AnimationMap = Partial<Record<ContextCategory, SpriteAnimation>>

export type CompanionState = {
  companionName: string
  quip: string
  category: string
  timestamp: number
  shiny: boolean
  rarity: string
  animation: SpriteAnimation
  idleQuip?: string
}

export const EYES: Eye[] = ['·', '✦', '×', '◉', '@', '°']

export const DEFAULT_RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 50,
  uncommon: 25,
  rare: 15,
  epic: 7,
  legendary: 2,
  mythical: 1,
}
