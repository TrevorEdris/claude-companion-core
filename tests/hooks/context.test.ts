import { describe, it, expect } from 'vitest'
import { buildContext } from '../../src/hooks/context.js'

describe('buildContext', () => {
  it('extracts SessionStart', () => {
    const ctx = buildContext({ hook_event_name: 'SessionStart' })
    expect(ctx).toContain('session just started')
  })

  it('extracts user prompt', () => {
    const ctx = buildContext({ user_prompt: 'fix the bug' })
    expect(ctx).toContain('fix the bug')
  })

  it('extracts tool name', () => {
    const ctx = buildContext({ tool_name: 'Bash' })
    expect(ctx).toContain('Bash')
  })

  it('extracts command from tool input', () => {
    const ctx = buildContext({ tool_input: { command: 'npm test' } })
    expect(ctx).toContain('npm test')
  })

  it('extracts tool result', () => {
    const ctx = buildContext({ tool_result: 'All tests passed' })
    expect(ctx).toContain('All tests passed')
  })

  it('extracts stop reason', () => {
    const ctx = buildContext({ reason: 'end_turn' })
    expect(ctx).toContain('end_turn')
  })

  it('returns idle for empty event', () => {
    const ctx = buildContext({})
    expect(ctx).toBe('idle moment')
  })

  it('truncates long user prompts', () => {
    const longPrompt = 'x'.repeat(200)
    const ctx = buildContext({ user_prompt: longPrompt })
    expect(ctx.length).toBeLessThan(250)
  })
})
