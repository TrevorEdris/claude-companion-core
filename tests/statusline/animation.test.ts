import { describe, it, expect } from 'vitest'
import { defaultAnimation, resolveAnimation } from '../../src/statusline/animation.js'
import { invertSprite } from '../../src/statusline/braille.js'
import type { AnimationMap } from '../../src/types.js'

const baseSprite = ['⣿⠛⣿', '⣿⣿⣿', '⠛⠀⠛']

describe('defaultAnimation', () => {
  it('returns a 2-frame animation', () => {
    const anim = defaultAnimation(baseSprite)
    expect(anim.frames).toHaveLength(2)
  })

  it('first frame is the base sprite', () => {
    const anim = defaultAnimation(baseSprite)
    expect(anim.frames[0]).toEqual(baseSprite)
  })

  it('second frame is the inverted sprite', () => {
    const anim = defaultAnimation(baseSprite)
    expect(anim.frames[1]).toEqual(invertSprite(baseSprite))
  })

  it('uses 300ms interval and 2000ms duration', () => {
    const anim = defaultAnimation(baseSprite)
    expect(anim.intervalMs).toBe(300)
    expect(anim.durationMs).toBe(2000)
  })
})

describe('resolveAnimation', () => {
  const customTestFail = {
    frames: [baseSprite, ['⠀⠀⠀', '⠀⠀⠀', '⠀⠀⠀'], baseSprite],
    intervalMs: 250,
    durationMs: 1500,
  }

  const customIdle = {
    frames: [baseSprite],
    intervalMs: 0,
    durationMs: 0,
  }

  it('returns matching animation when category exists in map', () => {
    const map: AnimationMap = { test_fail: customTestFail }
    expect(resolveAnimation('test_fail', map, baseSprite)).toBe(customTestFail)
  })

  it('falls back to idle animation when category not in map', () => {
    const map: AnimationMap = { idle: customIdle }
    expect(resolveAnimation('commit', map, baseSprite)).toBe(customIdle)
  })

  it('falls back to defaultAnimation when neither category nor idle in map', () => {
    const map: AnimationMap = {}
    const result = resolveAnimation('commit', map, baseSprite)
    expect(result.frames).toHaveLength(2)
    expect(result.frames[0]).toEqual(baseSprite)
    expect(result.frames[1]).toEqual(invertSprite(baseSprite))
  })

  it('falls back to defaultAnimation when map is empty', () => {
    const result = resolveAnimation('danger', {}, baseSprite)
    expect(result.intervalMs).toBe(300)
    expect(result.durationMs).toBe(2000)
  })

  it('prefers exact category match over idle', () => {
    const map: AnimationMap = { test_fail: customTestFail, idle: customIdle }
    expect(resolveAnimation('test_fail', map, baseSprite)).toBe(customTestFail)
  })
})
