import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { loadSprite, loadAllSprites, validateSprite, renderSprite } from '../src/sprites.js'
import type { SpriteData } from '../src/types.js'
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

describe('sprites', () => {
  let spriteDir: string

  const testSprite: SpriteData = {
    id: 1,
    name: 'alpha',
    frames: [
      ['line1-f0', 'line2-f0'],
      ['line1-f1', 'line2-f1'],
      ['line1-f2', 'line2-f2'],
    ],
  }

  beforeEach(() => {
    spriteDir = mkdtempSync(join(tmpdir(), 'ccc-sprites-'))
    writeFileSync(join(spriteDir, '001-alpha.json'), JSON.stringify(testSprite))
    writeFileSync(join(spriteDir, '002-beta.json'), JSON.stringify({
      id: 2, name: 'beta', frames: [['b1', 'b2']],
    }))
  })

  afterEach(() => {
    rmSync(spriteDir, { recursive: true, force: true })
  })

  it('loadSprite finds file by id and name', () => {
    const sprite = loadSprite(1, 'alpha', spriteDir)
    expect(sprite.id).toBe(1)
    expect(sprite.name).toBe('alpha')
    expect(sprite.frames).toHaveLength(3)
  })

  it('loadSprite throws for missing sprite', () => {
    expect(() => loadSprite(999, 'missing', spriteDir)).toThrow()
  })

  it('loadAllSprites loads all JSON files', () => {
    const all = loadAllSprites(spriteDir)
    expect(all).toHaveLength(2)
  })

  it('validateSprite returns no errors for valid sprite', () => {
    const errors = validateSprite(testSprite)
    expect(errors).toHaveLength(0)
  })

  it('validateSprite catches empty frames', () => {
    const bad: SpriteData = { id: 1, name: 'bad', frames: [] }
    const errors = validateSprite(bad)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0]!.message).toContain('No frames')
  })

  it('validateSprite catches empty frame content', () => {
    const bad: SpriteData = { id: 1, name: 'bad', frames: [[]] }
    const errors = validateSprite(bad)
    expect(errors.length).toBeGreaterThan(0)
    expect(errors[0]!.message).toContain('Empty frame')
  })

  it('renderSprite returns correct frame', () => {
    const lines = renderSprite(testSprite, 0)
    expect(lines).toEqual(['line1-f0', 'line2-f0'])
  })

  it('renderSprite wraps with modulo', () => {
    const lines = renderSprite(testSprite, 3)
    expect(lines).toEqual(['line1-f0', 'line2-f0'])
  })

  it('renderSprite returns a copy, not a reference', () => {
    const lines = renderSprite(testSprite, 0)
    lines[0] = 'modified'
    expect(renderSprite(testSprite, 0)[0]).toBe('line1-f0')
  })
})
