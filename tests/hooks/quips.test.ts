import { describe, it, expect, vi } from 'vitest'
import { poolQuip, generateQuip, classifyContext } from '../../src/hooks/quips.js'
import type { QuipPool } from '../../src/types.js'

const testPool: QuipPool = {
  session_start: [
    (name) => `${name} boots up`,
    (name) => `Hello from ${name}`,
  ],
  test_pass: [
    (name) => `${name} celebrates`,
  ],
  test_fail: [
    (name) => `${name} winces`,
  ],
  commit: [
    (name) => `${name} approves`,
  ],
  push: [
    (name) => `${name} waves`,
  ],
  danger: [
    (name) => `${name} hides`,
  ],
  idle: [
    (name) => `${name} vibes`,
  ],
}

describe('classifyContext', () => {
  it('classifies session start', () => {
    expect(classifyContext('A new coding session just started.')).toBe('session_start')
  })

  it('classifies test pass', () => {
    expect(classifyContext('Tests: 5 passed')).toBe('test_pass')
  })

  it('classifies test fail', () => {
    expect(classifyContext('FAIL: something broke')).toBe('test_fail')
  })

  it('classifies commit', () => {
    expect(classifyContext('git commit -m "feat"')).toBe('commit')
  })

  it('classifies push', () => {
    expect(classifyContext('git push origin main')).toBe('push')
  })

  it('classifies danger', () => {
    expect(classifyContext('rm -rf /')).toBe('danger')
  })

  it('defaults to idle', () => {
    expect(classifyContext('just chilling')).toBe('idle')
  })
})

describe('poolQuip', () => {
  it('selects from session_start pool for session context', () => {
    const quip = poolQuip('Hero', 'A new coding session just started.', testPool)
    expect(['Hero boots up', 'Hello from Hero']).toContain(quip)
  })

  it('selects from test_pass pool for passing tests', () => {
    const quip = poolQuip('Hero', 'Tests: 5 passed', testPool)
    expect(quip).toBe('Hero celebrates')
  })

  it('selects from danger pool for risky commands', () => {
    const quip = poolQuip('Hero', 'rm -rf /', testPool)
    expect(quip).toBe('Hero hides')
  })

  it('falls back to idle pool for unknown context', () => {
    const quip = poolQuip('Hero', 'just chilling', testPool)
    expect(quip).toBe('Hero vibes')
  })

  it('returns fallback string when pool category is empty', () => {
    const emptyPool: QuipPool = { idle: [] }
    const quip = poolQuip('Hero', 'idle', emptyPool)
    expect(quip).toBe('Hero is here')
  })
})

describe('generateQuip', () => {
  it('falls back to pool when no API token available', async () => {
    const origOAuth = process.env.CLAUDE_CODE_OAUTH_TOKEN
    const origApiKey = process.env.ANTHROPIC_API_KEY
    delete process.env.CLAUDE_CODE_OAUTH_TOKEN
    delete process.env.ANTHROPIC_API_KEY
    try {
      const buildPrompt = vi.fn().mockReturnValue('test prompt')
      const quip = await generateQuip('Hero', ['fire'], 'idle moment', {
        quipPool: testPool,
        buildPrompt,
      })
      expect(quip).toBe('Hero vibes')
    } finally {
      if (origOAuth !== undefined) process.env.CLAUDE_CODE_OAUTH_TOKEN = origOAuth
      if (origApiKey !== undefined) process.env.ANTHROPIC_API_KEY = origApiKey
    }
  })

  it('calls buildPrompt with correct args when token is available', async () => {
    const buildPrompt = vi.fn().mockReturnValue('test prompt')
    const origToken = process.env.CLAUDE_CODE_OAUTH_TOKEN
    process.env.CLAUDE_CODE_OAUTH_TOKEN = 'fake-token'
    try {
      const quip = await generateQuip('Hero', ['fire'], 'idle moment', {
        quipPool: testPool,
        buildPrompt,
      })
      expect(buildPrompt).toHaveBeenCalledWith('Hero', ['fire'], 'idle moment')
      // Falls back to pool because the API call fails with fake token
      expect(quip).toBe('Hero vibes')
    } finally {
      if (origToken !== undefined) process.env.CLAUDE_CODE_OAUTH_TOKEN = origToken
      else delete process.env.CLAUDE_CODE_OAUTH_TOKEN
    }
  })
})
