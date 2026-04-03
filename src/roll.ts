import type { CompanionEntry, CompanionRoll, Eye, Rarity } from './types.js'
import { EYES } from './types.js'
import { mulberry32, hashString, pick, weightedSelect } from './prng.js'
import { loadConfig, saveConfig } from './config.js'

export type RollOptions = {
  salt: string
  shinyThreshold: number
  rarityWeights: Record<Rarity, number>
  pool: CompanionEntry[]
}

export type RollWithConfigOptions = RollOptions & {
  configName: string
  home?: string
}

export function rollFromSeed(seedInput: string, opts: RollOptions): CompanionRoll {
  const seed = hashString(seedInput + opts.salt)
  const rng = mulberry32(seed)

  const rarity = weightedSelect(opts.rarityWeights, rng)
  const pool = opts.pool.filter((p) => p.rarity === rarity)
  const finalPool = pool.length > 0 ? pool : opts.pool.filter((p) => p.rarity === 'common')
  const entry = pick(finalPool, rng)

  const shiny = rng() < opts.shinyThreshold
  const eye: Eye = pick(EYES, rng)

  return { entry, shiny, eye }
}

export function roll(opts: RollWithConfigOptions): CompanionRoll {
  const config = loadConfig(opts.configName, opts.home)
  if (typeof config.seed === 'string') {
    return rollFromSeed(config.seed, opts)
  }

  const seed = `init-${Date.now()}-${Math.random()}`
  saveConfig(opts.configName, { ...config, seed }, opts.home)
  return rollFromSeed(seed, opts)
}

export function reroll(opts: RollWithConfigOptions): CompanionRoll {
  const config = loadConfig(opts.configName, opts.home)
  const seed = `reroll-${Date.now()}-${Math.random()}`
  saveConfig(opts.configName, { ...config, seed }, opts.home)
  return rollFromSeed(seed, opts)
}
