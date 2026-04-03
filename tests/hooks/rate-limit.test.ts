import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { isNewSession, markShown } from '../../src/hooks/rate-limit.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

describe('rate-limit', () => {
  let tempDir: string

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'ccc-ratelimit-'))
  })

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true })
  })

  it('isNewSession returns true when no state file exists', () => {
    expect(isNewSession('test-state.json', 30000, tempDir)).toBe(true)
  })

  it('isNewSession returns false within TTL', () => {
    markShown('test-state.json', tempDir)
    expect(isNewSession('test-state.json', 30000, tempDir)).toBe(false)
  })

  it('isNewSession returns true after TTL expires', async () => {
    markShown('test-state.json', tempDir)
    // Wait 10ms then use 1ms TTL to guarantee expiry
    await new Promise((r) => setTimeout(r, 10))
    expect(isNewSession('test-state.json', 1, tempDir)).toBe(true)
  })

  it('markShown creates state file', () => {
    markShown('my-state.json', tempDir)
    expect(isNewSession('my-state.json', 60000, tempDir)).toBe(false)
  })
})
