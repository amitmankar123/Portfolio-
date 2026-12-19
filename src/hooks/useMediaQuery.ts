import { useSyncExternalStore } from 'react'
import { canUseRichEffects } from '../lib/device'

export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const useIsTouch = () => useMediaQuery('(hover: none), (pointer: coarse)')
export const useReducedMotionPref = () => useMediaQuery('(prefers-reduced-motion: reduce)')

/** Desktop pointer + motion allowed + decent hardware. */
export function useRichEffects() {
  const touch = useIsTouch()
  const reduced = useReducedMotionPref()
  return !touch && !reduced && canUseRichEffects()
}
