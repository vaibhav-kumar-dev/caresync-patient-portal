import { Suspense, lazy, useRef, useState } from 'react'
import { motion } from 'motion/react'
import type { Hotspot, HotspotId } from './hotspots'
import { SceneBoundary } from './SceneBoundary'
import { SkeletonLineArt } from '../illustrations/SkeletonLineArt'
import { hasWebGL, isSmallScreen, usePrefersReducedMotion, useSceneActive } from '../../lib/sceneActivity'
import { useIsDark } from '../../lib/theme'

// three.js + react-three-fiber live in this lazy chunk so the portal paints first.
const SkeletonScene = lazy(() => import('../../three/SkeletonScene'))

interface Props {
  hotspots: Hotspot[]
  active: HotspotId | null
  onSelect: (id: HotspotId) => void
}

function Placeholder({ pulse }: { pulse: boolean }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="absolute size-64 rounded-full bg-brand-300/25 blur-3xl dark:bg-brand-500/20" />
      <SkeletonLineArt className={pulse ? 'relative h-[78%] animate-pulse opacity-50' : 'relative h-[78%] opacity-70'} />
    </div>
  )
}

/** The Home hero's holographic x-ray skeleton, with graceful fallbacks. */
export function XrayHero({ hotspots, active, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const animate = useSceneActive(box)
  const still = usePrefersReducedMotion()
  const dark = useIsDark()
  const [ready, setReady] = useState(false)
  const [webgl] = useState(hasWebGL)
  const [small] = useState(isSmallScreen)

  return (
    <div ref={box} className="absolute inset-0">
      {(!ready || !webgl) && <Placeholder pulse={webgl} />}
      {webgl && (
        <SceneBoundary fallback={<Placeholder pulse={false} />}>
          <Suspense fallback={null}>
            <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.9, ease: 'easeOut' }}>
              <SkeletonScene
                hotspots={hotspots}
                active={active}
                onSelect={onSelect}
                dark={dark}
                animate={animate}
                still={still}
                small={small}
                onReady={() => setReady(true)}
              />
            </motion.div>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}
