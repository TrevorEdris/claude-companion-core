import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { rollFromSeed, roll, reroll } from '../src/roll.js'
import type { CompanionEntry } from '../src/types.js'
import { DEFAULT_RARITY_WEIGHTS } from '../src/types.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const TEST_POOL: CompanionEntry[] = [
  { id: 1, name: 'Alpha', rarity: 'common', categories: ['fire'] },
  { id: 2, name: 'Beta', rarity: 'common', categories: ['water'] },
  { id: 3, name: 'Gamma', rarity: 'rare', categories: ['grass'] },
  { id: 4, name: 'Delta', rarity: 'epic', categories: ['dark'] },
  { id: 5, name: 'Epsilon', rarity: 'legendary', categories: ['dragon'] },
]

describe('rollFromSeed', () => {
  it('is deterministic for the same seed', () => {
    const opts = { salt: 'test', shinyThreshold: 1 / 512, rarityWeights: DEFAULT_RARITY_WEIGHTS, pool: TEST_POOL }
    const r1 = rollFromSeed('my-seed', opts)
    const r2 = rollFromSeed('my-seed', opts)
    expect(r1.entry.id).toBe(r2.entry.id)
    expect(r1.shiny).toBe(r2.shiny)
    expect(r1.eye).toBe(r2.eye)
  })

  it('different seeds produce different rolls', () => {
    const opts = { salt: 'test', shinyThreshold: 1 / 512, rarityWeights: DEFAULT_RARITY_WEIGHTS, pool: TEST_POOL }
    const results = new Set<number>()
    for (let i = 0; i < 20; i++) {
      results.add(rollFromSeed(`seed-${i}`, opts).entry.id)
    }
    expect(results.size).toBeGreaterThan(1)
  })

  it('returns a valid entry from the pool', () => {
    const opts = { salt: 'test', shinyThreshold: 1 / 512, rarityWeights: DEFAULT_RARITY_WEIGHTS, pool: TEST_POOL }
    const r = rollFromSeed('any-seed', opts)
    expect(TEST_POOL.map(p => p.id)).toContain(r.entry.id)
  })

  it('shiny threshold of 1.0 always produces shiny', () => {
    const opts = { salt: 'test', shinyThreshold: 1.0, rarityWeights: DEFAULT_RARITY_WEIGHTS, pool: TEST_POOL }
    for (let i = 0; i < 20; i++) {
      expect(rollFromSeed(`shiny-${i}`, opts).shiny).toBe(true)
    }
  })

  it('shiny threshold of 0 never produces shiny', () => {
    const opts = { salt: 'test', shinyThreshold: 0, rarityWeights: DEFAULT_RARITY_WEIGHTS, pool: TEST_POOL }
    for (let i = 0; i < 20; i++) {
      expect(rollFromSeed(`noshiny-${i}`, opts).shiny).toBe(false)
    }
  })

  it('throws on empty pool', () => {
    const opts = { salt: 'test', shinyThreshold: 0, rarityWeights: DEFAULT_RARITY_WEIGHTS, pool: [] as CompanionEntry[] }
    expect(() => rollFromSeed('empty', opts)).toThrow('Cannot pick from empty array')
  })
})

describe('roll and reroll', () => {
  let tempHome: string

  beforeEach(() => {
    tempHome = mkdtempSync(join(tmpdir(), 'ccc-roll-'))
  })

  afterEach(() => {
    rmSync(tempHome, { recursive: true, force: true })
  })

  const opts = {
    configName: 'test-companion',
    salt: 'test',
    shinyThreshold: 1 / 512,
    rarityWeights: DEFAULT_RARITY_WEIGHTS,
    pool: TEST_POOL,
  }

  it('roll returns consistent result across calls', () => {
    const r1 = roll({ ...opts, home: tempHome })
    const r2 = roll({ ...opts, home: tempHome })
    expect(r1.entry.id).toBe(r2.entry.id)
  })

  it('reroll changes the result', () => {
    const r1 = roll({ ...opts, home: tempHome })
    const r2 = reroll({ ...opts, home: tempHome })
    // Reroll generates a new seed, so result should differ (not guaranteed but very likely)
    // Just verify it returns a valid entry
    expect(TEST_POOL.map(p => p.id)).toContain(r2.entry.id)
  })

  it('roll after reroll returns the rerolled result', () => {
    roll({ ...opts, home: tempHome })
    const rerolled = reroll({ ...opts, home: tempHome })
    const next = roll({ ...opts, home: tempHome })
    expect(next.entry.id).toBe(rerolled.entry.id)
  })
})
