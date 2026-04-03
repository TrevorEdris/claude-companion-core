import { describe, it, expect } from 'vitest'
import { invertBraille, invertBrailleLine, invertSprite } from '../../src/statusline/braille.js'

describe('invertBraille', () => {
  it('inverts full block to empty', () => {
    expect(invertBraille('⣿')).toBe('⠀')
  })

  it('inverts empty to full block', () => {
    expect(invertBraille('⠀')).toBe('⣿')
  })

  it('inverts a partial braille character', () => {
    // ⠛ = U+281B (dots 1,2,4,5) → invert → U+28E4 (dots 3,6,7,8) = ⣤
    expect(invertBraille('⠛')).toBe('⣤')
  })

  it('returns non-braille characters unchanged', () => {
    expect(invertBraille(' ')).toBe(' ')
    expect(invertBraille('A')).toBe('A')
    expect(invertBraille('☆')).toBe('☆')
  })
})

describe('invertBrailleLine', () => {
  it('inverts each braille char in a string', () => {
    expect(invertBrailleLine('⠛⣿')).toBe('⣤⠀')
  })

  it('passes non-braille chars through', () => {
    expect(invertBrailleLine('⣿ ⠀')).toBe('⠀ ⣿')
  })

  it('handles empty string', () => {
    expect(invertBrailleLine('')).toBe('')
  })

  it('handles string with no braille chars', () => {
    expect(invertBrailleLine('hello')).toBe('hello')
  })
})

describe('invertSprite', () => {
  it('inverts each line of a multi-line sprite', () => {
    const sprite = ['⠛⣿', '⣿⠛', '⠀⠀']
    const inverted = invertSprite(sprite)
    expect(inverted).toEqual(['⣤⠀', '⠀⣤', '⣿⣿'])
  })

  it('handles empty array', () => {
    expect(invertSprite([])).toEqual([])
  })

  it('does not mutate the input', () => {
    const sprite = ['⣿⣿']
    const original = [...sprite]
    invertSprite(sprite)
    expect(sprite).toEqual(original)
  })
})
