import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { writeState, readState } from '../../src/statusline/state.js'
import type { CompanionState } from '../../src/types.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const baseSprite = ['⣿⠛⣿', '⣿⣿⣿', '⠛⠀⠛']

function makeState(overrides?: Partial<CompanionState>): CompanionState {
  return {
    companionName: 'Creeper',
    quip: 'hisses at the test',
    category: 'test_fail',
    timestamp: Date.now(),
    shiny: false,
    rarity: 'common',
    animation: {
      frames: [baseSprite],
      intervalMs: 300,
      durationMs: 2000,
    },
    ...overrides,
  }
}

describe('writeState and readState', () => {
  let tempDir: string
  let stateFile: string

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'ccc-state-'))
    stateFile = join(tempDir, 'state.json')
  })

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('round-trips a CompanionState', () => {
    const state = makeState()
    writeState(stateFile, state)
    const read = readState(stateFile)
    expect(read).toEqual(state)
  })

  it('preserves nested animation frames', () => {
    const state = makeState({
      animation: {
        frames: [baseSprite, ['⠀⠀⠀', '⠀⠀⠀', '⠀⠀⠀']],
        intervalMs: 250,
        durationMs: 1500,
      },
    })
    writeState(stateFile, state)
    const read = readState(stateFile)
    expect(read!.animation.frames).toEqual(state.animation.frames)
  })

  it('returns null for missing file', () => {
    expect(readState(join(tempDir, 'nonexistent.json'))).toBeNull()
  })

  it('returns null for corrupt file', () => {
    const { writeFileSync } = require('node:fs')
    writeFileSync(stateFile, 'not json{{{')
    expect(readState(stateFile)).toBeNull()
  })

  it('returns null when state exceeds TTL', async () => {
    const state = makeState({ timestamp: Date.now() - 5000 })
    writeState(stateFile, state)
    expect(readState(stateFile, 1000)).toBeNull()
  })

  it('returns state when within TTL', () => {
    const state = makeState({ timestamp: Date.now() })
    writeState(stateFile, state)
    expect(readState(stateFile, 60000)).toEqual(state)
  })

  it('returns state when no TTL specified', () => {
    const state = makeState({ timestamp: Date.now() - 999999 })
    writeState(stateFile, state)
    expect(readState(stateFile)).toEqual(state)
  })
})
