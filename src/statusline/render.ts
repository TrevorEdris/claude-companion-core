import type { CompanionState } from '../types.js'

export type StatusLineOpts = {
  now?: number
  fallback?: string
}

function selectFrame(state: CompanionState, now: number): string[] {
  const { animation, timestamp } = state
  const elapsed = now - timestamp
  const isAnimating = animation.durationMs > 0 && elapsed < animation.durationMs

  if (!isAnimating || animation.frames.length <= 1) {
    return animation.frames[0] ?? ['', '', '']
  }

  const frameIndex = Math.floor(elapsed / animation.intervalMs) % animation.frames.length
  return animation.frames[frameIndex] ?? animation.frames[0]!
}

function selectQuip(state: CompanionState, now: number): string {
  const elapsed = now - state.timestamp
  const isAnimating = state.animation.durationMs > 0 && elapsed < state.animation.durationMs

  if (isAnimating) return state.quip
  return state.idleQuip ?? ''
}

export function renderStatusLine(state: CompanionState | null, opts?: StatusLineOpts): string {
  if (!state) {
    const fallback = opts?.fallback ?? ''
    return `${fallback}\n\n`
  }

  const now = opts?.now ?? Date.now()
  const frame = selectFrame(state, now)
  const quip = selectQuip(state, now)

  const line0 = frame[0] ?? ''
  const line1 = frame[1] ?? ''
  const line2 = frame[2] ?? ''

  return [
    `${line0}  ${state.companionName}`,
    `${line1}  ${quip}`,
    line2,
  ].join('\n')
}
