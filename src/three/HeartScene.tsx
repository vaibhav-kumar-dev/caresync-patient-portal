import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ExtrudeGeometry, MathUtils, Shape, type Group, type Mesh } from 'three'
import { createXrayMaterial } from './xrayMaterial'

export interface HeartSceneProps {
  bpm: number
  dark: boolean
  animate: boolean
  still: boolean
  onReady: () => void
}

function heartGeometry(): ExtrudeGeometry {
  const s = new Shape()
  s.moveTo(5, 5)
  s.bezierCurveTo(5, 5, 4, 0, 0, 0)
  s.bezierCurveTo(-6, 0, -6, 7, -6, 7)
  s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19)
  s.bezierCurveTo(12, 15.4, 16, 11, 16, 7)
  s.bezierCurveTo(16, 7, 16, 0, 10, 0)
  s.bezierCurveTo(7, 0, 5, 5, 5, 5)
  const g = new ExtrudeGeometry(s, { depth: 3, bevelEnabled: true, bevelThickness: 3.2, bevelSize: 2.6, bevelSegments: 8, curveSegments: 28 })
  g.center()
  g.rotateZ(Math.PI)
  g.scale(0.068, 0.068, 0.068)
  g.computeVertexNormals()
  return g
}

/** Two quick pulses per cycle ("lub-dub"), at the patient's latest resting heart rate. */
function beat(t: number, bpm: number): number {
  const p = (t * bpm) / 60 % 1
  return Math.exp(-(((p - 0.02) / 0.055) ** 2)) + 0.55 * Math.exp(-(((p - 0.24) / 0.06) ** 2))
}

function Heart({ bpm, dark, still }: { bpm: number; dark: boolean; still: boolean }) {
  const group = useRef<Group>(null)
  const orbiter = useRef<Mesh>(null)
  const geo = useMemo(() => heartGeometry(), [])
  const shell = useMemo(() => {
    const m = createXrayMaterial(dark)
    m.uniforms.uScan.value = -10
    m.uniforms.uOpacity.value = dark ? 0.9 : 0.35
    m.uniforms.uBase.value = 0
    return m
  }, [dark])
  useEffect(() => () => geo.dispose(), [geo])
  useEffect(() => () => shell.dispose(), [shell])

  useFrame((state, delta) => {
    const t = still ? 0.5 : state.clock.elapsedTime
    const g = group.current
    if (g) {
      g.scale.setScalar(1 + 0.085 * beat(t, bpm))
      g.rotation.y = still ? -0.35 : MathUtils.damp(g.rotation.y, Math.sin(t * 0.7) * 0.55 + state.pointer.x * 0.3, 4, delta)
      g.rotation.x = still ? 0.05 : Math.sin(t * 0.5) * 0.08
    }
    if (orbiter.current) {
      const a = t * 1.3
      orbiter.current.position.set(Math.cos(a) * 1.05, Math.sin(a) * 0.28, Math.sin(a) * 1.05 * 0.5)
    }
  })

  return (
    <>
      <group ref={group}>
        <mesh geometry={geo}>
          <meshPhysicalMaterial color={dark ? '#f2675a' : '#f0705f'} roughness={0.32} clearcoat={1} clearcoatRoughness={0.18} sheen={0.6} sheenColor="#ffd2ca" />
        </mesh>
        <mesh geometry={geo} material={shell} scale={1.07} />
      </group>
      <group rotation={[0.35, 0, -0.18]}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[1.05, 0.006, 6, 96]} />
          <meshBasicMaterial color={dark ? '#5eead4' : '#0b8599'} transparent opacity={0.6} />
        </mesh>
      </group>
      <mesh ref={orbiter}>
        <sphereGeometry args={[0.04, 12, 10]} />
        <meshBasicMaterial color={dark ? '#a7fff3' : '#0ea5b7'} toneMapped={false} />
      </mesh>
    </>
  )
}

export default function HeartScene({ bpm, dark, animate, still, onReady }: HeartSceneProps) {
  return (
    <Canvas
      frameloop={animate ? 'always' : 'demand'}
      dpr={[1, 1.5]}
      camera={{ position: [0, -0.15, 5.1], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={() => onReady()}
      aria-hidden
    >
      <ambientLight intensity={dark ? 0.5 : 0.9} />
      <directionalLight position={[-2, 3, 4]} intensity={2.2} />
      <pointLight position={[2.5, -1, -1.5]} intensity={6} color="#2dd4bf" />
      <pointLight position={[-2, 1, 2]} intensity={3} color="#ffb4a8" />
      <Heart bpm={bpm} dark={dark} still={still} />
    </Canvas>
  )
}
