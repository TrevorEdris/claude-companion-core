import { describe, it, expect } from 'vitest'
import type { CompanionEntry, CompanionRoll, CompanionConfig, SpriteData, Rarity } from '../src/types.js'
import { EYES, DEFAULT_RARITY_WEIGHTS } from '../src/types.js'

describe('types', () => {
  it('CompanionEntry has required fields', () => {
    const entry: CompanionEntry = {
      id: 1,
      name: 'test',
      rarity: 'common',
      categories: ['fire'],
    }
    expect(entry.id).toBe(1)
    expect(entry.name).toBe('test')
    expect(entry.rarity).toBe('common')
    expect(entry.categories).toEqual(['fire'])
  })

  it('SpriteData has required fields', () => {
    const sprite: SpriteData = {
      id: 1,
      name: 'test',
      frames: [['line1', 'line2']],
    }
    expect(sprite.frames).toHaveLength(1)
  })

  it('CompanionRoll has required fields', () => {
    const roll: CompanionRoll = {
      entry: { id: 1, name: 'test', rarity: 'common', categories: [] },
      shiny: false,
      eye: '·',
    }
    expect(roll.shiny).toBe(false)
  })

  it('EYES contains valid eye characters', () => {
    expect(EYES.length).toBeGreaterThan(0)
    for (const eye of EYES) {
      expect(typeof eye).toBe('string')
      expect(eye.length).toBe(1)
    }
  })

  it('DEFAULT_RARITY_WEIGHTS sums to 100', () => {
    const sum = Object.values(DEFAULT_RARITY_WEIGHTS).reduce((a, b) => a + b, 0)
    expect(sum).toBe(100)
  })

  it('Rarity type covers expected values', () => {
    const rarities: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical']
    expect(Object.keys(DEFAULT_RARITY_WEIGHTS)).toEqual(rarities)
  })
})
