import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Billboard, Html } from '@react-three/drei'
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, MathUtils, NormalBlending, RingGeometry,
  type Group, type Mesh, type MeshBasicMaterial,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Hotspot, HotspotId } from '../components/three/hotspots'
import { buildBodyGeometry, buildSkeletonGeometry } from './skeletonGeometry'
import { createXrayMaterial } from './xrayMaterial'
import { createDiscMaterial } from './discMaterial'

type V3 = [number, number, number]

export interface SkeletonSceneProps {
  hotspots: Hotspot[]
  active: HotspotId | null
  onSelect: (id: HotspotId) => void
  dark: boolean
  /** Continuous animation on/off (off-screen, hidden tab or reduced motion). */
  animate: boolean
  /** Reduced motion: render one calm still frame. */
  still: boolean
  small: boolean
  onReady: () => void
}

const SPOTS: Record<HotspotId, { position: V3; tone: 'coral' | 'teal' | 'sky'; rate: number }> = {
  head: { position: [-0.17, 1.64, 0.06], tone: 'teal', rate: 0.45 },
  heart: { position: [0.07, 0.79, 0.09], tone: 'coral', rate: 1.15 },
  lungs: { position: [-0.15, 0.86, 0.04], tone: 'sky', rate: 0.3 },
  elbow: { position: [-0.455, 0.455, 0.0], tone: 'teal', rate: 0.5 },
  abdomen: { position: [-0.04, 0.38, 0.08], tone: 'teal', rate: 0.5 },
  knee: { position: [-0.155, -0.94, 0.07], tone: 'teal', rate: 0.5 },
}

const TONES = {
  coral: { dark: '#ff9d8f', light: '#e2574a' },
  teal: { dark: '#7ff5e6', light: '#0b8599' },
  sky: { dark: '#9ad9ff', light: '#0284c7' },
}

const STILL_TIME = 2.2

/** Height of the scan band at time t: sweeps from the feet to the skull and back. */
function scanAt(t: number, still: boolean): number {
  return still ? 0.78 : 0.0 + 1.82 * Math.sin(t * 0.55)
}

function useTime(still: boolean) {
  return (elapsed: number) => (still ? STILL_TIME : elapsed)
}

function LookAtOrigin() {
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    camera.lookAt(0, 0.05, 0)
  }, [camera])
  return null
}

/** Rotates slowly and leans toward the pointer (anywhere on the page). */
function Rig({ children, still }: { children: React.ReactNode; still: boolean }) {
  const group = useRef<Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const time = useTime(still)

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const t = time(state.clock.elapsedTime)
    // a slow turntable sway that keeps the figure readable from the front
    const target = -0.2 + Math.sin(t * 0.21) * 0.75 + pointer.current.x * 0.35
    g.rotation.y = still ? target : MathUtils.damp(g.rotation.y, target, 3, delta)
    g.rotation.x = still ? 0 : MathUtils.damp(g.rotation.x, pointer.current.y * 0.07, 3, delta)
    g.position.y = still ? 0 : Math.sin(t * 0.8) * 0.025
  })

  return <group ref={group}>{children}</group>
}

function Figure({ dark, still }: { dark: boolean; still: boolean }) {
  const skeleton = useMemo(() => buildSkeletonGeometry(), [])
  const body = useMemo(() => buildBodyGeometry(), [])
  const boneMat = useMemo(() => createXrayMaterial(dark), [dark])
  const bodyMat = useMemo(() => {
    const m = createXrayMaterial(dark)
    m.uniforms.uOpacity.value = dark ? 0.13 : 0.08
    m.uniforms.uBase.value = 0.0
    return m
  }, [dark])
  const time = useTime(still)

  useEffect(() => () => {
    skeleton.dispose()
    body.dispose()
  }, [skeleton, body])
  useEffect(() => () => {
    boneMat.dispose()
    bodyMat.dispose()
  }, [boneMat, bodyMat])

  useFrame((state) => {
    const y = scanAt(time(state.clock.elapsedTime), still)
    boneMat.uniforms.uScan.value = y
    bodyMat.uniforms.uScan.value = y
  })

  return (
    <>
      <mesh geometry={body} material={bodyMat} renderOrder={1} />
      <mesh geometry={skeleton} material={boneMat} renderOrder={2} />
    </>
  )
}

function Marker({
  spot, active, onSelect, dark, still,
}: { spot: Hotspot; active: boolean; onSelect: (id: HotspotId) => void; dark: boolean; still: boolean }) {
  const meta = SPOTS[spot.id]
  const color = TONES[meta.tone][dark ? 'dark' : 'light']
  const halo = useRef<Mesh>(null)
  const core = useRef<Mesh>(null)
  const time = useTime(still)
  const phase = useMemo(() => Object.keys(SPOTS).indexOf(spot.id) * 0.17, [spot.id])

  useFrame((state) => {
    const t = time(state.clock.elapsedTime)
    const p = (t * meta.rate + phase) % 1
    if (halo.current) {
      halo.current.scale.setScalar(1 + p * 1.8)
      ;(halo.current.material as MeshBasicMaterial).opacity = (1 - p) * (active ? 0.95 : 0.6)
    }
    if (core.current) core.current.scale.setScalar((active ? 1.45 : 1) * (1 + 0.12 * Math.sin(t * 5 + phase * 10)))
  })

  return (
    <group position={meta.position}>
      <mesh ref={core} renderOrder={3}>
        <sphereGeometry args={[0.03, 16, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.95} depthWrite={false} />
      </mesh>
      <Billboard>
        <mesh ref={halo} renderOrder={3}>
          <ringGeometry args={[0.046, 0.058, 40]} />
          <meshBasicMaterial color={color} toneMapped={false} transparent depthWrite={false} side={DoubleSide} blending={dark ? AdditiveBlending : NormalBlending} />
        </mesh>
      </Billboard>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          onSelect(spot.id)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => (document.body.style.cursor = '')}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(spot.id)
        }}
      >
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      {active && (
        <Html zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="flex -translate-y-1/2 items-center">
            <span className="h-px w-7 bg-gradient-to-r from-transparent to-current opacity-70" style={{ color }} />
            <div className="rounded-2xl border border-white/70 bg-white/80 px-2.5 py-1.5 whitespace-nowrap sm:px-3 sm:py-2 shadow-[0_10px_30px_-12px_rgba(8,47,73,0.45)] backdrop-blur-md dark:border-white/10 dark:bg-ink-900/80">
              <p className="text-[9px] font-semibold tracking-[0.14em] text-slate-500 uppercase sm:text-[10px] dark:text-slate-400">
                <span className="hidden sm:inline">{spot.area} · </span>
                {spot.metric}
              </p>
              <p className="font-display text-xl leading-tight text-slate-900 sm:text-2xl dark:text-white">{spot.value}</p>
              <p className={spot.status === 'in' ? 'text-[11px] font-medium text-emerald-600 dark:text-emerald-300' : 'text-[11px] font-medium text-amber-600 dark:text-amber-300'}>
                {spot.status === 'in' ? 'In typical range' : spot.status === 'high' ? 'Above typical range' : 'Below typical range'}
              </p>
            </div>
          </div>
        </Html>
      )}
    </group>
  )
}

function ScanDisc({ dark, still }: { dark: boolean; still: boolean }) {
  const ref = useRef<Mesh>(null)
  const mat = useMemo(() => createDiscMaterial(dark ? '#5eead4' : '#0ea5b7', dark ? 0.6 : 0.5, dark), [dark])
  const time = useTime(still)
  useEffect(() => () => mat.dispose(), [mat])
  useFrame((state) => {
    if (ref.current) ref.current.position.y = scanAt(time(state.clock.elapsedTime), still)
  })
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} material={mat} renderOrder={4}>
      <planeGeometry args={[1.7, 1.7]} />
    </mesh>
  )
}

function Pedestal({ dark, still }: { dark: boolean; still: boolean }) {
  const dashes = useRef<Mesh>(null)
  const time = useTime(still)
  const disc = useMemo(() => createDiscMaterial(dark ? '#2dd4bf' : '#0b8599', dark ? 0.55 : 0.4, dark, 0.22), [dark])
  const dashGeo = useMemo(() => {
    const parts = Array.from({ length: 36 }, (_, i) => new RingGeometry(1.04, 1.06, 4, 1, (i / 36) * Math.PI * 2, (Math.PI * 2) / 72))
    const g = mergeGeometries(parts)
    parts.forEach((p) => p.dispose())
    return g
  }, [])
  const color = dark ? '#5eead4' : '#0b8599'
  useEffect(() => () => {
    disc.dispose()
    dashGeo.dispose()
  }, [disc, dashGeo])
  useFrame((state) => {
    if (dashes.current) dashes.current.rotation.z = time(state.clock.elapsedTime) * 0.15
  })
  return (
    <group position={[0, -1.9, 0]} rotation-x={-Math.PI / 2}>
      <mesh material={disc}>
        <planeGeometry args={[1.8, 1.8]} />
      </mesh>
      <mesh ref={dashes} geometry={dashGeo}>
        <meshBasicMaterial color={color} transparent opacity={dark ? 0.6 : 0.45} depthWrite={false} side={DoubleSide} />
      </mesh>
      <mesh>
        <ringGeometry args={[1.22, 1.228, 96]} />
        <meshBasicMaterial color={color} transparent opacity={dark ? 0.35 : 0.25} depthWrite={false} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function Dust({ dark, still }: { dark: boolean; still: boolean }) {
  const ref = useRef<Group>(null)
  const time = useTime(still)
  const geo = useMemo(() => {
    const n = 140
    const pos = new Float32Array(n * 3)
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2
      const r = 0.5 + rand() * 1.1
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = -1.9 + rand() * 3.9
      pos[i * 3 + 2] = Math.sin(a) * r
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(pos, 3))
    return g
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = time(state.clock.elapsedTime) * -0.06
  })
  return (
    <group ref={ref}>
      <points geometry={geo}>
        <pointsMaterial color={dark ? '#99f6e4' : '#0b8599'} size={0.022} sizeAttenuation transparent opacity={dark ? 0.7 : 0.45} depthWrite={false} />
      </points>
    </group>
  )
}

export default function SkeletonScene({ hotspots, active, onSelect, dark, animate, still, small, onReady }: SkeletonSceneProps) {
  return (
    <Canvas
      frameloop={animate ? 'always' : 'demand'}
      dpr={[1, small ? 1.25 : 1.5]}
      camera={{ position: [0, 0.45, small ? 7.5 : 8.1], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={() => onReady()}
      aria-hidden
    >
      <LookAtOrigin />
      <Rig still={still}>
        <Figure dark={dark} still={still} />
        {hotspots.map((s) => (
          <Marker key={s.id} spot={s} active={s.id === active} onSelect={onSelect} dark={dark} still={still} />
        ))}
      </Rig>
      <ScanDisc dark={dark} still={still} />
      <Pedestal dark={dark} still={still} />
      <Dust dark={dark} still={still} />
    </Canvas>
  )
}
