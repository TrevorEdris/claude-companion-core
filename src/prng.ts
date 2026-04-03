/**
 * Mulberry32 PRNG — fast, deterministic 32-bit generator.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * FNV-1a hash — maps a string to a 32-bit unsigned integer.
 */
export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/**
 * Pick a random element from an array using the provided RNG.
 */
export function pick<T>(arr: T[], rng: () => number): T {
  if (arr.length === 0) throw new Error('Cannot pick from empty array')
  return arr[Math.floor(rng() * arr.length)]!
}

/**
 * Weighted random selection from a record of {key: weight}.
 */
export function weightedSelect<K extends string>(
  weights: Record<K, number>,
  rng: () => number,
): K {
  const entries = Object.entries(weights) as [K, number][]
  const totalWeight = entries.reduce((sum, [, w]) => sum + (w as number), 0)
  let roll = rng() * totalWeight
  for (const [key, weight] of entries) {
    roll -= weight as number
    if (roll < 0) return key
  }
  return entries[entries.length - 1]![0]
}
