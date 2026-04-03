import { describe, it, expect } from 'vitest'
import { convertPngToSprite, trimSprite, type ConvertOptions } from '../../src/generate/convert.js'
import { execSync } from 'node:child_process'

describe('trimSprite', () => {
  it('removes leading blank lines', () => {
    const lines = ['⠀⠀⠀', '⠀⠀⠀', '⣿⣿⣿', '⣿⣿⣿']
    const trimmed = trimSprite(lines)
    expect(trimmed[0]).toBe('⣿⣿⣿')
    expect(trimmed).toHaveLength(2)
  })

  it('removes trailing blank lines', () => {
    const lines = ['⣿⣿⣿', '⣿⣿⣿', '⠀⠀⠀', '   ']
    const trimmed = trimSprite(lines)
    expect(trimmed).toHaveLength(2)
  })

  it('preserves content lines', () => {
    const lines = ['⣿⣿⣿', '⠀⣿⠀', '⣿⣿⣿']
    expect(trimSprite(lines)).toEqual(lines)
  })

  it('handles empty input', () => {
    expect(trimSprite([])).toEqual([])
  })
})

describe('convertPngToSprite', () => {
  function hasDependencies(): boolean {
    try {
      execSync('which magick', { stdio: 'pipe' })
      execSync('which chafa', { stdio: 'pipe' })
      return true
    } catch {
      return false
    }
  }

  it.skipIf(!hasDependencies())('converts a real PNG to sprite data', () => {
    // Create a small test PNG with ImageMagick
    const tmpPng = '/tmp/ccc-test-sprite.png'
    const tmpOut = '/tmp/ccc-test-sprite.json'
    execSync(`magick -size 64x64 xc:white -fill black -draw "circle 32,32 32,16" "${tmpPng}"`)

    const sprite = convertPngToSprite(tmpPng, tmpOut)
    expect(sprite.frames).toHaveLength(1)
    expect(sprite.frames[0]!.length).toBeGreaterThan(0)
    expect(sprite.name).toBe('ccc-test-sprite')
  })

  it.skipIf(!hasDependencies())('respects width option', () => {
    const tmpPng = '/tmp/ccc-test-w.png'
    const tmpOut = '/tmp/ccc-test-w.json'
    execSync(`magick -size 64x64 xc:white -fill black -draw "circle 32,32 32,16" "${tmpPng}"`)

    const sprite = convertPngToSprite(tmpPng, tmpOut, { width: 20 })
    // All lines should be at most ~20 chars wide
    for (const line of sprite.frames[0]!) {
      expect(line.length).toBeLessThanOrEqual(25) // some slack for braille char width
    }
  })
})
