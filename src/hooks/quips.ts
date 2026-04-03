import type { QuipPool } from '../types.js'

function pickRandom<T>(arr: T[]): T {
  if (arr.length === 0) throw new Error('Cannot pick from empty array')
  return arr[Math.floor(Math.random() * arr.length)]!
}

export type ContextCategory =
  | 'session_start'
  | 'user_prompt'
  | 'test_pass'
  | 'test_fail'
  | 'commit'
  | 'push'
  | 'danger'
  | 'idle'

export function classifyContext(context: string): ContextCategory {
  if (context.includes('session just started') || context.includes('greeting')) return 'session_start'
  if (context.includes('user typed') || context.includes('user just said')) return 'user_prompt'
  if (context.includes('passed') || context.includes('Tests:')) return 'test_pass'
  if (context.includes('FAIL') || context.includes('failed') || context.includes('error')) return 'test_fail'
  if (context.includes('git commit') || context.includes('committed')) return 'commit'
  if (context.includes('git push') || context.includes('pushed')) return 'push'
  if (context.includes('rm') || context.includes('force') || context.includes('reset')) return 'danger'
  return 'idle'
}

export function poolQuip(name: string, context: string, pool: QuipPool): string {
  const category = classifyContext(context)
  const entries = pool[category] ?? pool.idle ?? []
  if (entries.length === 0) return `${name} is here`
  return pickRandom(entries)(name)
}

export type QuipConfig = {
  quipPool: QuipPool
  buildPrompt: (name: string, categories: string[], context: string) => string
}

export async function generateQuip(
  name: string,
  categories: string[],
  context: string,
  config: QuipConfig,
): Promise<string> {
  const token = process.env.CLAUDE_CODE_OAUTH_TOKEN ?? process.env.ANTHROPIC_API_KEY
  if (!token) return poolQuip(name, context, config.quipPool)

  const prompt = config.buildPrompt(name, categories, context)

  try {
    const isOAuth = token.startsWith('sk-ant-oat')
    const headers: Record<string, string> = {
      'content-type': 'application/json',
      'anthropic-version': '2023-06-01',
    }

    if (isOAuth) {
      headers['authorization'] = `Bearer ${token}`
      headers['anthropic-beta'] = 'oauth-2025-04-20'
    } else {
      headers['x-api-key'] = token
    }

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 4000)

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 60,
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (!response.ok) return poolQuip(name, context, config.quipPool)

    const parsed = await response.json() as { content?: { text?: string }[] }
    const text = parsed?.content?.[0]?.text?.trim()
    if (text && text.length < 80) return text
  } catch {
    // fall through to pool
  }

  return poolQuip(name, context, config.quipPool)
}
