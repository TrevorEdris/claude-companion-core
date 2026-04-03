import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { loadConfig, saveConfig, getConfigDir } from '../src/config.js'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

describe('config', () => {
  let tempHome: string

  beforeEach(() => {
    tempHome = mkdtempSync(join(tmpdir(), 'ccc-test-'))
  })

  afterEach(() => {
    rmSync(tempHome, { recursive: true, force: true })
  })

  it('getConfigDir uses configName', () => {
    const dir = getConfigDir('my-plugin', tempHome)
    expect(dir).toBe(join(tempHome, '.config', 'my-plugin'))
  })

  it('loadConfig returns empty object for missing file', () => {
    const config = loadConfig('nonexistent', tempHome)
    expect(config).toEqual({})
  })

  it('saveConfig + loadConfig round-trips', () => {
    const data = { seed: 'test-seed-123', custom: 42 }
    saveConfig('test-plugin', data, tempHome)
    const loaded = loadConfig('test-plugin', tempHome)
    expect(loaded).toEqual(data)
  })

  it('saveConfig creates directory if missing', () => {
    saveConfig('new-plugin', { seed: 'abc' }, tempHome)
    const loaded = loadConfig('new-plugin', tempHome)
    expect(loaded).toEqual({ seed: 'abc' })
  })
})
