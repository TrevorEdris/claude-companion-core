import { readEvent, respond } from './event.js'
import { buildContext } from './context.js'
import { generateQuip, classifyContext, type QuipConfig } from './quips.js'
import { isNewSession, markShown } from './rate-limit.js'
import { writeState } from '../statusline/state.js'
import { resolveAnimation } from '../statusline/animation.js'
import type { AnimationMap, CompanionState } from '../types.js'

export type HookConfig = QuipConfig & {
  companionName: string
  categories: string[]
  renderSprite: (mode: 'minimal' | 'full', event: Record<string, unknown>) => string | null
  stateFileName: string
  sessionTtlMs: number
  probabilities: {
    sessionStart: number
    idle: number
    testResult: number
    commit: number
    push: number
    danger: number
    stopIdle: number
  }
  outputMode?: 'systemMessage' | 'statusline'
  statuslineStateFile?: string
  statuslineSprite?: string[]
  animationMap?: AnimationMap
}

function chanceGate(probability: number): boolean {
  return Math.random() <= probability
}

async function quipAndRespond(
  config: HookConfig,
  event: Record<string, unknown>,
): Promise<void> {
  const context = buildContext(event)
  const quip = await generateQuip(config.companionName, config.categories, context, config)

  if (config.outputMode === 'statusline' && config.statuslineStateFile && config.statuslineSprite) {
    const category = classifyContext(context)
    const animation = resolveAnimation(category, config.animationMap ?? {}, config.statuslineSprite)
    const state: CompanionState = {
      companionName: config.companionName,
      quip,
      category,
      timestamp: Date.now(),
      shiny: false,
      rarity: 'common',
      animation,
    }
    writeState(config.statuslineStateFile, state)
    return respond(null)
  }

  const sprite = config.renderSprite('minimal', event)
  respond(sprite ? `${quip}\n${sprite}` : quip)
}

type CommandHandlerOpts = {
  pattern: RegExp
  probabilityKey: keyof HookConfig['probabilities']
}

async function handleCommandEvent(
  config: HookConfig,
  stdin: AsyncIterable<string | Buffer> | undefined,
  opts: CommandHandlerOpts,
): Promise<void> {
  const event = await readEvent(stdin)
  const command = (event.tool_input as Record<string, unknown>)?.command as string | undefined
  if (!command) return respond(null)
  if (!opts.pattern.test(command)) return respond(null)
  if (!chanceGate(config.probabilities[opts.probabilityKey])) return respond(null)
  await quipAndRespond(config, event)
}

export async function handleSessionStart(config: HookConfig, stdin?: AsyncIterable<string | Buffer>): Promise<void> {
  const event = await readEvent(stdin)
  const hookEvent = (event.hook_event_name as string) ?? ''

  if (hookEvent === 'SessionStart') {
    markShown(config.stateFileName)
    if (!chanceGate(config.probabilities.sessionStart)) return respond(null)
    return quipAndRespond(config, event)
  }

  // UserPromptSubmit — rate limited idle appearance
  if (!isNewSession(config.stateFileName, config.sessionTtlMs)) {
    if (!chanceGate(config.probabilities.idle)) return respond(null)
    return quipAndRespond(config, event)
  }

  markShown(config.stateFileName)
  await quipAndRespond(config, event)
}

export async function handleTestResult(config: HookConfig, stdin?: AsyncIterable<string | Buffer>): Promise<void> {
  await handleCommandEvent(config, stdin, {
    pattern: /\b(vitest|jest|pytest|mocha|npm\s+test|pnpm\s+test)\b/i,
    probabilityKey: 'testResult',
  })
}

export async function handleGitCommit(config: HookConfig, stdin?: AsyncIterable<string | Buffer>): Promise<void> {
  await handleCommandEvent(config, stdin, {
    pattern: /\bgit\s+commit\b/i,
    probabilityKey: 'commit',
  })
}

export async function handleGitPush(config: HookConfig, stdin?: AsyncIterable<string | Buffer>): Promise<void> {
  await handleCommandEvent(config, stdin, {
    pattern: /\bgit\s+push\b/i,
    probabilityKey: 'push',
  })
}

export async function handleDangerousCommand(config: HookConfig, stdin?: AsyncIterable<string | Buffer>): Promise<void> {
  await handleCommandEvent(config, stdin, {
    pattern: /\brm\s+-rf\b|\bgit\s+reset\s+--hard\b|\bgit\s+push\s+--force\b|\bgit\s+push\s+-f\b/i,
    probabilityKey: 'danger',
  })
}

export async function handleStopIdle(config: HookConfig, stdin?: AsyncIterable<string | Buffer>): Promise<void> {
  const event = await readEvent(stdin)
  if (!chanceGate(config.probabilities.stopIdle)) return respond(null)
  await quipAndRespond(config, event)
}
