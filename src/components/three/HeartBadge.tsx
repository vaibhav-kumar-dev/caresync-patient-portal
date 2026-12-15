import { Suspense, lazy, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { HeartPulse } from 'lucide-react'
import { SceneBoundary } from './SceneBoundary'
import { hasWebGL, usePrefersReducedMotion, useSceneActive } from '../../lib/sceneActivity'
import { useIsDark } from '../../lib/theme'

const HeartScene = lazy(() => import('../../three/HeartScene'))

function StaticHeart() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <HeartPulse className="size-10 text-coral-500" aria-hidden />
    </div>
  )
}

/** A small beating 3D heart that keeps time with the latest resting heart rate. */
export function HeartBadge({ bpm }: { bpm: number }) {
  const box = useRef<HTMLDivElement>(null)
  const animate = useSceneActive(box)
  const still = usePrefersReducedMotion()
  const dark = useIsDark()
  const [ready, setReady] = useState(false)
  const [webgl] = useState(hasWebGL)

  return (
    <div className="card relative shrink-0 overflow-hidden p-0" role="img" aria-label={`Animated heart beating at ${bpm} beats per minute (latest reading)`}>
      <div ref={box} className="relative size-24 sm:size-32">
        <div className="absolute inset-4 rounded-full bg-coral-300/30 blur-2xl dark:bg-coral-500/20" aria-hidden />
        {(!ready || !webgl) && <StaticHeart />}
        {webgl && (
          <SceneBoundary fallback={<StaticHeart />}>
            <Suspense fallback={null}>
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.6 }}>
                <HeartScene bpm={bpm} dark={dark} animate={animate} still={still} onReady={() => setReady(true)} />
              </motion.div>
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <p className="absolute inset-x-0 bottom-2 text-center text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase tabular-nums dark:text-slate-400" aria-hidden>
        {bpm} bpm
      </p>
    </div>
  )
}
