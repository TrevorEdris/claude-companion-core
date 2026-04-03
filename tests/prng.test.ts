import { describe, it, expect } from 'vitest'
import { mulberry32, hashString, pick, weightedSelect } from '../src/prng.js'

describe('mulberry32', () => {
  it('is deterministic for the same seed', () => {
    const rng1 = mulberry32(42)
    const rng2 = mulberry32(42)
    for (let i = 0; i < 10; i++) {
      expect(rng1()).toBe(rng2())
    }
  })

  it('produces different sequences for different seeds', () => {
    const rng1 = mulberry32(1)
    const rng2 = mulberry32(2)
    const vals1 = Array.from({ length: 5 }, () => rng1())
    const vals2 = Array.from({ length: 5 }, () => rng2())
    expect(vals1).not.toEqual(vals2)
  })

  it('produces values in [0, 1)', () => {
    const rng = mulberry32(123)
    for (let i = 0; i < 1000; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('hashString', () => {
  it('returns consistent hash for same input', () => {
    expect(hashString('hello')).toBe(hashString('hello'))
  })

  it('returns different hashes for different inputs', () => {
    expect(hashString('hello')).not.toBe(hashString('world'))
  })

  it('returns a positive integer', () => {
    const h = hashString('test')
    expect(h).toBeGreaterThanOrEqual(0)
    expect(Number.isInteger(h)).toBe(true)
  })
})

describe('pick', () => {
  it('returns an element from the array', () => {
    const arr = ['a', 'b', 'c']
    const rng = mulberry32(42)
    const result = pick(arr, rng)
    expect(arr).toContain(result)
  })

  it('is deterministic with same rng', () => {
    const arr = [1, 2, 3, 4, 5]
    expect(pick(arr, mulberry32(99))).toBe(pick(arr, mulberry32(99)))
  })

  it('throws on empty array', () => {
    expect(() => pick([], mulberry32(42))).toThrow('Cannot pick from empty array')
  })
})

describe('weightedSelect', () => {
  it('returns a valid key', () => {
    const weights = { a: 50, b: 30, c: 20 }
    const rng = mulberry32(42)
    const result = weightedSelect(weights, rng)
    expect(Object.keys(weights)).toContain(result)
  })

  it('distribution roughly matches weights over many samples', () => {
    const weights = { common: 70, rare: 20, epic: 10 }
    const counts: Record<string, number> = { common: 0, rare: 0, epic: 0 }
    const rng = mulberry32(1)
    const n = 10000
    for (let i = 0; i < n; i++) {
      counts[weightedSelect(weights, rng)]!++
    }
    // Common should be 60-80% of total
    expect(counts.common! / n).toBeGreaterThan(0.6)
    expect(counts.common! / n).toBeLessThan(0.8)
    // Rare should be 12-28%
    expect(counts.rare! / n).toBeGreaterThan(0.12)
    expect(counts.rare! / n).toBeLessThan(0.28)
  })
})
