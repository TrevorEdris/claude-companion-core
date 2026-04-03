import { describe, it, expect } from 'vitest'
import { renderShiny, wrapShiny, isVisible } from '../src/rainbow.js'
import type { SpriteData } from '../src/types.js'

describe('isVisible', () => {
  it('returns false for space', () => {
    expect(isVisible(' ')).toBe(false)
  })

  it('returns false for braille blank', () => {
    expect(isVisible('\u2800')).toBe(false)
  })

  it('returns true for braille dots', () => {
    expect(isVisible('⣿')).toBe(true)
  })

  it('returns true for regular characters', () => {
    expect(isVisible('A')).toBe(true)
  })
})

describe('renderShiny', () => {
  it('applies ANSI color codes to visible characters', () => {
    const result = renderShiny(['A B'])
    expect(result[0]).toContain('\x1b[38;5;')
    expect(result[0]).toContain('\x1b[0m')
  })

  it('preserves spaces without color codes', () => {
    const result = renderShiny(['  '])
    expect(result[0]).toBe('  ')
  })

  it('preserves braille blanks without color codes', () => {
    const result = renderShiny(['\u2800\u2800'])
    expect(result[0]).toBe('\u2800\u2800')
  })

  it('cycles through different colors', () => {
    const result = renderShiny(['ABCDEF'])
    // Each character should have a different color code
    const colorMatches = result[0]!.match(/\x1b\[38;5;(\d+)m/g) ?? []
    expect(colorMatches.length).toBe(6)
    // First and second should differ
    expect(colorMatches[0]).not.toBe(colorMatches[1])
  })
})

describe('wrapShiny', () => {
  const sprite: SpriteData = {
    id: 1,
    name: 'test',
    frames: [['AB', 'CD'], ['EF', 'GH']],
  }

  it('applies shiny to correct frame', () => {
    const result = wrapShiny(sprite, 0)
    expect(result).toHaveLength(2)
    expect(result[0]).toContain('\x1b[38;5;')
  })

  it('wraps frame index with modulo', () => {
    const result = wrapShiny(sprite, 2)
    expect(result).toHaveLength(2)
  })
})
