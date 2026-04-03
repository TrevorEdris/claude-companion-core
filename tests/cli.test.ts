import { describe, it, expect } from 'vitest'
import { parseFlags, renderStatBar } from '../src/cli.js'

describe('parseFlags', () => {
  it('detects --minimal', () => {
    const flags = parseFlags(['node', 'cli.js', '--minimal'])
    expect(flags.minimal).toBe(true)
    expect(flags.reroll).toBe(false)
  })

  it('detects --reroll', () => {
    const flags = parseFlags(['node', 'cli.js', '--reroll'])
    expect(flags.reroll).toBe(true)
    expect(flags.minimal).toBe(false)
  })

  it('detects both flags', () => {
    const flags = parseFlags(['node', 'cli.js', '--minimal', '--reroll'])
    expect(flags.minimal).toBe(true)
    expect(flags.reroll).toBe(true)
  })

  it('returns false for no flags', () => {
    const flags = parseFlags(['node', 'cli.js'])
    expect(flags.minimal).toBe(false)
    expect(flags.reroll).toBe(false)
  })
})

describe('renderStatBar', () => {
  it('renders correct bar width', () => {
    const bar = renderStatBar('HP', 75, 100, 20)
    expect(bar).toContain('HP')
    expect(bar).toContain('75')
  })

  it('full value fills the bar', () => {
    const bar = renderStatBar('ATK', 100, 100, 10)
    expect(bar).toContain('█'.repeat(10))
  })

  it('zero value produces empty bar', () => {
    const bar = renderStatBar('DEF', 0, 100, 10)
    expect(bar).toContain('░'.repeat(10))
  })

  it('handles partial fill', () => {
    const bar = renderStatBar('SPD', 50, 100, 10)
    expect(bar).toContain('█'.repeat(5))
    expect(bar).toContain('░'.repeat(5))
  })
})
