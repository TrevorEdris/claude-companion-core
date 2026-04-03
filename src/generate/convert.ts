import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { basename } from 'node:path'
import type { SpriteData } from '../types.js'

export type ConvertOptions = {
  width?: number
  cannyParams?: string
  chafaSymbols?: string
}

const DEFAULT_WIDTH = 40
const DEFAULT_CANNY = '0x1+5%+15%'
const DEFAULT_SYMBOLS = 'braille'

export function trimSprite(lines: string[]): string[] {
  if (lines.length === 0) return []
  let start = 0
  let end = lines.length - 1
  while (start < end && lines[start]!.replace(/[\u2800\s]/g, '') === '') start++
  while (end > start && lines[end]!.replace(/[\u2800\s]/g, '') === '') end--
  return lines.slice(start, end + 1)
}

export function convertPngToSprite(
  inputPath: string,
  outputPath: string,
  options?: ConvertOptions,
): SpriteData {
  const width = options?.width ?? DEFAULT_WIDTH
  const canny = options?.cannyParams ?? DEFAULT_CANNY
  const symbols = options?.chafaSymbols ?? DEFAULT_SYMBOLS

  // Edge detection
  const edgePath = inputPath.replace('.png', '-edge.png')
  execSync(`magick "${inputPath}" -background white -flatten -canny ${canny} "${edgePath}"`)

  // Convert to braille
  const raw = execSync(
    `chafa --format symbols --symbols ${symbols} -s ${width} -c none "${edgePath}"`,
    { encoding: 'utf8' },
  )
  const lines = raw.split('\n')
  const trimmed = trimSprite(lines)

  const name = basename(inputPath, '.png')
  const sprite: SpriteData = {
    id: 0,
    name,
    frames: [trimmed],
  }

  writeFileSync(outputPath, JSON.stringify(sprite, null, 2) + '\n')
  return sprite
}
