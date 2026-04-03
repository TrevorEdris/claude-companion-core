import type { ContextCategory, SpriteAnimation, AnimationMap } from '../types.js'
import { invertSprite } from './braille.js'

export function defaultAnimation(baseSprite: string[]): SpriteAnimation {
  return {
    frames: [baseSprite, invertSprite(baseSprite)],
    intervalMs: 300,
    durationMs: 2000,
  }
}

export function resolveAnimation(
  category: ContextCategory,
  animationMap: AnimationMap,
  baseSprite: string[],
): SpriteAnimation {
  return animationMap[category] ?? animationMap.idle ?? defaultAnimation(baseSprite)
}
