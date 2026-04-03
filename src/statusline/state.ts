import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import type { CompanionState } from '../types.js'

export function writeState(stateFile: string, state: CompanionState): void {
  const tmp = stateFile + '.tmp'
  writeFileSync(tmp, JSON.stringify(state))
  renameSync(tmp, stateFile)
}

export function readState(stateFile: string, ttlMs?: number): CompanionState | null {
  try {
    const raw = readFileSync(stateFile, 'utf8')
    const state = JSON.parse(raw) as CompanionState
    if (ttlMs != null) {
      const elapsed = Date.now() - state.timestamp
      if (elapsed > ttlMs) return null
    }
    return state
  } catch {
    return null
  }
}
