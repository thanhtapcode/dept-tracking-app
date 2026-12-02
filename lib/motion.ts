/** Shared motion values. Everything except sheets stays under 300ms. */
export const easeOut = [0.22, 1, 0.36, 1] as const

export const SCREEN_DURATION = 0.2
export const COUNT_DURATION = 0.28
const ITEM_DURATION = 0.18
const ITEM_STAGGER = 0.02
const ITEM_STAGGER_CAP = 5

/** Props for a list item that fades in a little after the one above it. */
export function itemMotion(index = 0) {
  return {
    initial: { opacity: 0, y: 6 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: ITEM_DURATION,
      delay: Math.min(index, ITEM_STAGGER_CAP) * ITEM_STAGGER,
      ease: easeOut,
    },
  }
}
