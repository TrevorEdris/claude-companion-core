import { describe, it, expect, vi, beforeEach } from 'vitest'
import { readEvent, respond } from '../../src/hooks/event.js'

describe('readEvent', () => {
  it('parses JSON from stdin', async () => {
    const mockStdin = {
      [Symbol.asyncIterator]: async function* () {
        yield '{"hook_event_name":"SessionStart"}'
      },
    }
    const event = await readEvent(mockStdin as any)
    expect(event).toEqual({ hook_event_name: 'SessionStart' })
  })

  it('returns empty object for invalid JSON', async () => {
    const mockStdin = {
      [Symbol.asyncIterator]: async function* () {
        yield 'not json'
      },
    }
    const event = await readEvent(mockStdin as any)
    expect(event).toEqual({})
  })

  it('concatenates multiple chunks', async () => {
    const mockStdin = {
      [Symbol.asyncIterator]: async function* () {
        yield '{"key":'
        yield '"value"}'
      },
    }
    const event = await readEvent(mockStdin as any)
    expect(event).toEqual({ key: 'value' })
  })
})

describe('respond', () => {
  it('outputs systemMessage JSON for non-null message', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    respond('test message')
    expect(spy).toHaveBeenCalledWith(JSON.stringify({ systemMessage: 'test message' }))
    spy.mockRestore()
  })

  it('outputs empty object for null message', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {})
    respond(null)
    expect(spy).toHaveBeenCalledWith('{}')
    spy.mockRestore()
  })
})
