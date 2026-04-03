export { readEvent, respond } from './event.js'
export { buildContext } from './context.js'
export { poolQuip, generateQuip, classifyContext, type QuipConfig } from './quips.js'
export type { ContextCategory, SpriteAnimation, AnimationMap, CompanionState } from '../types.js'
export { isNewSession, markShown } from './rate-limit.js'
export {
  handleSessionStart,
  handleTestResult,
  handleGitCommit,
  handleGitPush,
  handleDangerousCommand,
  handleStopIdle,
  type HookConfig,
} from './handlers.js'
