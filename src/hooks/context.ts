export function buildContext(event: Record<string, unknown>): string {
  const parts: string[] = []
  const hookEvent = (event.hook_event_name as string) ?? ''

  if (hookEvent === 'SessionStart') {
    parts.push('A new coding session just started.')
  }

  if (typeof event.user_prompt === 'string') {
    parts.push(`The user typed: "${event.user_prompt.slice(0, 120)}"`)
  }

  if (typeof event.tool_name === 'string') {
    parts.push(`Tool used: ${event.tool_name}`)
  }

  const toolInput = event.tool_input as Record<string, unknown> | undefined
  if (typeof toolInput?.command === 'string') {
    parts.push(`Command: ${toolInput.command.slice(0, 120)}`)
  }

  if (event.tool_result != null) {
    const r = typeof event.tool_result === 'string'
      ? event.tool_result
      : JSON.stringify(event.tool_result)
    parts.push(`Output (truncated): ${r.slice(0, 200)}`)
  }

  if (typeof event.reason === 'string') {
    parts.push(`Stop reason: ${event.reason}`)
  }

  return parts.join('\n') || 'idle moment'
}
