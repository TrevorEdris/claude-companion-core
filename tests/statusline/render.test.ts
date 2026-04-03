import { describe, it, expect } from 'vitest'
import { renderStatusLine } from '../../src/statusline/render.js'
import type { CompanionState } from '../../src/types.js'

const baseSprite = ['⣿⠛⣿', '⣿⣿⣿', '⠛⠀⠛']
const invertedSprite = ['⠀⣤⠀', '⠀⠀⠀', '⣤⣿⣤']

function makeState(overrides?: Partial<CompanionState>): CompanionState {
  return {
    companionName: 'Creeper',
    quip: 'hisses at the test',
    category: 'test_fail',
    timestamp: 1000,
    shiny: false,
    rarity: 'common',
    animation: {
      frames: [baseSprite, invertedSprite],
      intervalMs: 300,
      durationMs: 2000,
    },
    idleQuip: 'is just vibing',
    ...overrides,
  }
}

describe('renderStatusLine', () => {
  it('renders 3 lines with sprite and text', () => {
    const state = makeState()
    const result = renderStatusLine(state, { now: 1000 })
    const lines = result.split('\n')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toContain('Creeper')
    expect(lines[1]).toContain('hisses at the test')
  })

  it('shows first frame at time 0 of animation', () => {
    const state = makeState({ timestamp: 1000 })
    const result = renderStatusLine(state, { now: 1000 })
    const lines = result.split('\n')
    expect(lines[0]).toContain('⣿⠛⣿')
  })

  it('shows second frame after one interval', () => {
    const state = makeState({ timestamp: 1000 })
    const result = renderStatusLine(state, { now: 1300 })
    const lines = result.split('\n')
    expect(lines[0]).toContain('⠀⣤⠀')
  })

  it('cycles back to first frame after two intervals', () => {
    const state = makeState({ timestamp: 1000 })
    const result = renderStatusLine(state, { now: 1600 })
    const lines = result.split('\n')
    expect(lines[0]).toContain('⣿⠛⣿')
  })

  it('shows idle state after animation duration', () => {
    const state = makeState({ timestamp: 1000 })
    const result = renderStatusLine(state, { now: 3001 })
    const lines = result.split('\n')
    // After animation: frame 0 + idle quip
    expect(lines[0]).toContain('⣿⠛⣿')
    expect(lines[1]).toContain('is just vibing')
  })

  it('shows companion name when no idle quip and animation ended', () => {
    const state = makeState({ timestamp: 1000, idleQuip: undefined })
    const result = renderStatusLine(state, { now: 5000 })
    const lines = result.split('\n')
    expect(lines[0]).toContain('Creeper')
    expect(lines[1]).not.toContain('hisses at the test')
  })

  it('handles multi-frame animation (3+ frames)', () => {
    const frame3 = ['⠀⠀⠀', '⠀⠀⠀', '⠀⠀⠀']
    const state = makeState({
      timestamp: 1000,
      animation: {
        frames: [baseSprite, invertedSprite, frame3],
        intervalMs: 200,
        durationMs: 2000,
      },
    })
    // At 400ms elapsed, should be frame index 2 (400/200 = 2, 2 % 3 = 2)
    const result = renderStatusLine(state, { now: 1400 })
    const lines = result.split('\n')
    expect(lines[0]).toContain('⠀⠀⠀')
  })

  it('returns fallback for null state', () => {
    const result = renderStatusLine(null)
    const lines = result.split('\n')
    expect(lines).toHaveLength(3)
  })

  it('returns custom fallback for null state', () => {
    const result = renderStatusLine(null, { fallback: 'No companion' })
    expect(result).toContain('No companion')
  })

  it('separates sprite and text with two spaces', () => {
    const state = makeState({ timestamp: 1000 })
    const result = renderStatusLine(state, { now: 1000 })
    const lines = result.split('\n')
    expect(lines[0]).toMatch(/⣿⠛⣿\s{2}Creeper/)
  })

  it('handles single-frame animation (static)', () => {
    const state = makeState({
      timestamp: 1000,
      animation: {
        frames: [baseSprite],
        intervalMs: 0,
        durationMs: 0,
      },
    })
    const result = renderStatusLine(state, { now: 1000 })
    const lines = result.split('\n')
    expect(lines[0]).toContain('⣿⠛⣿')
    expect(lines[0]).toContain('Creeper')
  })
})
