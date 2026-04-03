import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

export function isNewSession(stateFileName: string, ttlMs: number, stateDir?: string): boolean {
  const stateFile = join(stateDir ?? tmpdir(), stateFileName)
  try {
    const data = JSON.parse(readFileSync(stateFile, 'utf8'))
    const elapsed = Date.now() - data.lastShown
    return elapsed > ttlMs
  } catch {
    return true
  }
}

export function markShown(stateFileName: string, stateDir?: string): void {
  const stateFile = join(stateDir ?? tmpdir(), stateFileName)
  writeFileSync(stateFile, JSON.stringify({ lastShown: Date.now() }))
}
