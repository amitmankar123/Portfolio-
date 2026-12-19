import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import CursorRing from './CursorRing'
import BlobCursor from './BlobCursor'
import { useIsTouch, useReducedMotionPref } from '../../hooks/useMediaQuery'
import { isLowEndDevice, supportsFluid } from '../../lib/device'

// The fluid sim (WebGL + shaders) is split into its own chunk
const FluidCanvas = lazy(() => import('./FluidCanvas'))

/**
 * <LiquidCursor /> — the site's signature effect.
 *  • Desktop + capable GPU  → WebGL fluid trails + dot/ring cursor
 *  • Low-end / reduced motion → gradient blob + dot/ring cursor
 *  • Touch devices           → nothing (native behaviour)
 */
export default function LiquidCursor() {
  const touch = useIsTouch()
  const reduced = useReducedMotionPref()
  const [mode, setMode] = useState<'fluid' | 'blob' | null>(null)

  useEffect(() => {
    if (touch) return setMode(null)
    setMode(!reduced && !isLowEndDevice() && supportsFluid() ? 'fluid' : 'blob')
  }, [touch, reduced])

  const fallback = useCallback(() => setMode('blob'), [])

  if (touch || !mode) return null

  return (
    <>
      {mode === 'fluid' ? (
        <Suspense fallback={null}>
          <FluidCanvas onFail={fallback} />
        </Suspense>
      ) : (
        <BlobCursor />
      )}
      <CursorRing />
    </>
  )
}
