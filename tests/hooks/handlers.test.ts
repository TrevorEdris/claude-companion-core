import { describe, it, expect, vi, beforeEach, afterAll, beforeAll } from 'vitest'
import {
  handleSessionStart,
  handleTestResult,
  handleGitCommit,
  handleGitPush,
  handleDangerousCommand,
  handleStopIdle,
  type HookConfig,
} from '../../src/hooks/handlers.js'

// Clear API tokens so generateQuip falls back to pool instantly (no HTTP calls)
let savedOAuth: string | undefined
let savedApiKey: string | undefined
beforeAll(() => {
  savedOAuth = process.env.CLAUDE_CODE_OAUTH_TOKEN
  savedApiKey = process.env.ANTHROPIC_API_KEY
  delete process.env.CLAUDE_CODE_OAUTH_TOKEN
  delete process.env.ANTHROPIC_API_KEY
})
afterAll(() => {
  if (savedOAuth !== undefined) process.env.CLAUDE_CODE_OAUTH_TOKEN = savedOAuth
  if (savedApiKey !== undefined) process.env.ANTHROPIC_API_KEY = savedApiKey
})

function makeStdin(data: Record<string, unknown>): AsyncIterable<string> {
  return {
    [Symbol.asyncIterator]: async function* () {
      yield JSON.stringify(data)
    },
  }
}

function makeConfig(overrides?: Partial<HookConfig>): HookConfig {
  return {
    companionName: 'TestBuddy',
    categories: ['fire'],
    renderSprite: () => 'SPRITE_ART',
    stateFileName: `test-state-${Date.now()}-${Math.random()}.json`,
    sessionTtlMs: 0, // Always "new session" for testing
    quipPool: {
      session_start: [(n) => `${n} ready`],
      idle: [(n) => `${n} vibes`],
      test_pass: [(n) => `${n} celebrates`],
      test_fail: [(n) => `${n} winces`],
      commit: [(n) => `${n} approves`],
      push: [(n) => `${n} waves`],
      danger: [(n) => `${n} hides`],
    },
    buildPrompt: (name, cats, ctx) => `${name} ${cats.join(',')} ${ctx}`,
    probabilities: {
      sessionStart: 1.0,
      idle: 1.0,
      testResult: 1.0,
      commit: 1.0,
      push: 1.0,
      danger: 1.0,
      stopIdle: 1.0,
    },
    ...overrides,
  }
}

describe('handleSessionStart', () => {
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('responds with quip and sprite on SessionStart', async () => {
    const config = makeConfig()
    await handleSessionStart(config, makeStdin({ hook_event_name: 'SessionStart' }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy ready')
    expect(output.systemMessage).toContain('SPRITE_ART')
  })

  it('responds empty when chance gate fails', async () => {
    const config = makeConfig({ probabilities: { ...makeConfig().probabilities, sessionStart: 0 } })
    await handleSessionStart(config, makeStdin({ hook_event_name: 'SessionStart' }))
    expect(spy.mock.calls[0]![0]).toBe('{}')
  })
})

describe('handleTestResult', () => {
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('responds for test commands', async () => {
    const config = makeConfig()
    await handleTestResult(config, makeStdin({
      tool_input: { command: 'npx vitest run' },
      tool_result: 'Tests: 5 passed',
    }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy')
  })

  it('ignores non-test commands', async () => {
    const config = makeConfig()
    await handleTestResult(config, makeStdin({
      tool_input: { command: 'ls -la' },
    }))
    expect(spy.mock.calls[0]![0]).toBe('{}')
  })
})

describe('handleGitCommit', () => {
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('responds for git commit', async () => {
    const config = makeConfig()
    await handleGitCommit(config, makeStdin({
      tool_input: { command: 'git commit -m "feat: stuff"' },
    }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy approves')
  })

  it('ignores non-commit commands', async () => {
    const config = makeConfig()
    await handleGitCommit(config, makeStdin({
      tool_input: { command: 'git status' },
    }))
    expect(spy.mock.calls[0]![0]).toBe('{}')
  })
})

describe('handleGitPush', () => {
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('responds for git push', async () => {
    const config = makeConfig()
    await handleGitPush(config, makeStdin({
      tool_input: { command: 'git push origin main' },
    }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy waves')
  })
})

describe('handleDangerousCommand', () => {
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('responds for rm -rf', async () => {
    const config = makeConfig()
    await handleDangerousCommand(config, makeStdin({
      tool_input: { command: 'rm -rf /tmp/stuff' },
    }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy hides')
  })

  it('responds for git push --force', async () => {
    const config = makeConfig()
    await handleDangerousCommand(config, makeStdin({
      tool_input: { command: 'git push --force origin main' },
    }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy')
  })

  it('ignores safe commands', async () => {
    const config = makeConfig()
    await handleDangerousCommand(config, makeStdin({
      tool_input: { command: 'npm install' },
    }))
    expect(spy.mock.calls[0]![0]).toBe('{}')
  })
})

describe('handleStopIdle', () => {
  let spy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  it('responds when chance gate passes', async () => {
    const config = makeConfig()
    await handleStopIdle(config, makeStdin({ reason: 'end_turn' }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy')
  })

  it('responds empty when chance gate fails', async () => {
    const config = makeConfig({ probabilities: { ...makeConfig().probabilities, stopIdle: 0 } })
    await handleStopIdle(config, makeStdin({ reason: 'end_turn' }))
    expect(spy.mock.calls[0]![0]).toBe('{}')
  })
})

describe('statusline output mode', () => {
  let spy: ReturnType<typeof vi.spyOn>
  let tempDir: string
  let stateFile: string

  beforeEach(async () => {
    spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const { mkdtempSync } = await import('node:fs')
    const { join } = await import('node:path')
    const { tmpdir } = await import('node:os')
    tempDir = mkdtempSync(join(tmpdir(), 'ccc-handler-sl-'))
    stateFile = join(tempDir, 'state.json')
  })

  afterAll(async () => {
    const { rmSync } = await import('node:fs')
    if (tempDir) rmSync(tempDir, { recursive: true, force: true })
  })

  const baseSprite = ['⣿⠛⣿', '⣿⣿⣿', '⠛⠀⠛']

  function makeStatuslineConfig(overrides?: Partial<HookConfig>): HookConfig {
    return makeConfig({
      outputMode: 'statusline',
      statuslineStateFile: stateFile,
      statuslineSprite: baseSprite,
      ...overrides,
    })
  }

  it('outputs {} when in statusline mode', async () => {
    const config = makeStatuslineConfig()
    await handleSessionStart(config, makeStdin({ hook_event_name: 'SessionStart' }))
    expect(spy.mock.calls[0]![0]).toBe('{}')
  })

  it('writes state file in statusline mode', async () => {
    const config = makeStatuslineConfig()
    await handleSessionStart(config, makeStdin({ hook_event_name: 'SessionStart' }))
    const { readFileSync } = await import('node:fs')
    const raw = readFileSync(stateFile, 'utf8')
    const state = JSON.parse(raw)
    expect(state.companionName).toBe('TestBuddy')
    expect(state.quip).toBeTruthy()
    expect(state.animation).toBeDefined()
    expect(state.animation.frames.length).toBeGreaterThanOrEqual(1)
  })

  it('writes state with resolved animation for command events', async () => {
    const config = makeStatuslineConfig()
    await handleGitCommit(config, makeStdin({
      tool_input: { command: 'git commit -m "feat: stuff"' },
    }))
    const { readFileSync } = await import('node:fs')
    const raw = readFileSync(stateFile, 'utf8')
    const state = JSON.parse(raw)
    expect(state.companionName).toBe('TestBuddy')
    expect(state.category).toBe('commit')
  })

  it('preserves systemMessage mode by default', async () => {
    const config = makeConfig() // no outputMode set
    await handleSessionStart(config, makeStdin({ hook_event_name: 'SessionStart' }))
    const output = JSON.parse(spy.mock.calls[0]![0] as string)
    expect(output.systemMessage).toContain('TestBuddy')
  })
})
