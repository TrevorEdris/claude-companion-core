const BRAILLE_START = 0x2800
const BRAILLE_END = 0x28FF

function isBraille(code: number): boolean {
  return code >= BRAILLE_START && code <= BRAILLE_END
}

export function invertBraille(char: string): string {
  const code = char.charCodeAt(0)
  if (!isBraille(code)) return char
  return String.fromCharCode(BRAILLE_END - (code - BRAILLE_START))
}

export function invertBrailleLine(line: string): string {
  return Array.from(line).map(invertBraille).join('')
}

export function invertSprite(lines: string[]): string[] {
  return lines.map(invertBrailleLine)
}
