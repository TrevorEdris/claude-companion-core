export type Flags = {
  minimal: boolean
  reroll: boolean
}

export function parseFlags(argv: string[]): Flags {
  return {
    minimal: argv.includes('--minimal'),
    reroll: argv.includes('--reroll'),
  }
}

export function renderStatBar(label: string, value: number, max: number, width: number): string {
  const ratio = Math.max(0, Math.min(1, value / max))
  const filled = Math.round(ratio * width)
  const empty = width - filled
  const bar = '█'.repeat(filled) + '░'.repeat(empty)
  const padLabel = label.padEnd(7)
  return `  ${padLabel} ${bar} ${value}`
}
