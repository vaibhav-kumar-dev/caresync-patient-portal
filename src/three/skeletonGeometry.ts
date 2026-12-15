import {
  BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ConeGeometry, CylinderGeometry, Quaternion,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type V3 = [number, number, number]
const UP = new Vector3(0, 1, 0)

/** Collects primitive pieces and merges them into one geometry (one draw call). */
class Builder {
  parts: BufferGeometry[] = []

  /** A long bone between two points, with optional rounded knobs at each end. */
  bone(a: V3, b: V3, r: number, knob = 0, radial = 8) {
    const A = new Vector3(...a)
    const B = new Vector3(...b)
    const dir = B.clone().sub(A)
    const len = dir.length()
    const g = new CapsuleGeometry(r, Math.max(len - r * 2, 0.001), 3, radial)
    g.applyQuaternion(new Quaternion().setFromUnitVectors(UP, dir.normalize()))
    const mid = A.clone().add(B).multiplyScalar(0.5)
    g.translate(mid.x, mid.y, mid.z)
    this.parts.push(g)
    if (knob) {
      this.ball(a, r * knob)
      this.ball(b, r * knob)
    }
  }

  ball(p: V3, r: number, scale: V3 = [1, 1, 1], segs = 12) {
    const g = new SphereGeometry(r, segs, Math.max(6, Math.round(segs * 0.75)))
    g.scale(...scale)
    g.translate(...p)
    this.parts.push(g)
  }

  tube(points: V3[], r: number, segs = 28) {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
    this.parts.push(new TubeGeometry(curve, segs, r, 6, false))
  }

  merged(): BufferGeometry {
    const out = mergeGeometries(this.parts)
    this.parts.forEach((g) => g.dispose())
    return out
  }
}

/** Spine depth (z) at a given height: a gentle S-curve behind the rib cage. */
function spineZ(y: number): number {
  return -0.1 + 0.035 * Math.sin(((y - 0.05) / 1.0) * Math.PI * 1.15)
}

function skull(b: Builder) {
  b.ball([0, 1.57, -0.01], 0.235, [0.86, 0.95, 1.05], 22) // cranium
  b.ball([0, 1.405, 0.085], 0.12, [0.95, 0.72, 0.75], 14) // upper jaw / maxilla
  for (const s of [-1, 1]) {
    const socket = new TorusGeometry(0.056, 0.016, 8, 24)
    socket.scale(1, 0.85, 1)
    socket.translate(s * 0.086, 1.5, 0.195)
    b.parts.push(socket)
    b.tube([[s * 0.13, 1.47, 0.15], [s * 0.15, 1.43, 0.08], [s * 0.14, 1.42, 0.0]], 0.012, 10) // cheekbone
  }
  const nose = new ConeGeometry(0.026, 0.06, 3)
  nose.rotateZ(Math.PI)
  nose.translate(0, 1.43, 0.205)
  b.parts.push(nose)
  // mandible: a U-shaped jaw line
  b.tube(
    [[-0.115, 1.45, 0.0], [-0.11, 1.33, 0.05], [-0.06, 1.275, 0.15], [0, 1.262, 0.175], [0.06, 1.275, 0.15], [0.11, 1.33, 0.05], [0.115, 1.45, 0.0]],
    0.02,
    32,
  )
  // soft tooth lines
  for (const [y, r] of [[1.36, 0.095], [1.325, 0.085]] as const) {
    const t = new TorusGeometry(r, 0.01, 5, 18, Math.PI)
    t.rotateX(Math.PI / 2)
    t.scale(1, 1, 1.15)
    t.translate(0, y, 0.07)
    b.parts.push(t)
  }
}

function spine(b: Builder) {
  // cervical
  for (let i = 0; i < 5; i++) {
    const y = 1.24 - i * 0.04
    const g = new CylinderGeometry(0.036, 0.036, 0.026, 10)
    g.translate(0, y, -0.05)
    b.parts.push(g)
  }
  // thoracic + lumbar
  const count = 17
  for (let i = 0; i < count; i++) {
    const y = 1.03 - i * 0.056
    const z = spineZ(y)
    const r = 0.036 + (i / count) * 0.026
    const g = new CylinderGeometry(r, r, 0.036, 10)
    g.translate(0, y, z)
    b.parts.push(g)
    b.bone([0, y, z - r * 0.8], [0, y - 0.025, z - r - 0.05], 0.011, 0, 5) // spinous process
    if (i >= 12) {
      for (const s of [-1, 1]) b.bone([s * r, y, z], [s * (r + 0.06), y, z - 0.01], 0.01, 0, 5)
    }
  }
}

function ribs(b: Builder) {
  // sternum + clavicles
  b.ball([0, 0.97, 0.165], 0.04, [1, 0.8, 0.5])
  b.bone([0, 0.95, 0.17], [0, 0.63, 0.185], 0.022)
  for (const s of [-1, 1]) b.tube([[s * 0.03, 1.0, 0.16], [s * 0.18, 1.035, 0.11], [s * 0.36, 1.04, -0.02]], 0.017, 16)

  for (let i = 0; i < 10; i++) {
    const y = 0.99 - i * 0.058
    const grow = Math.sin(Math.min(1, (i + 1) / 6) * (Math.PI / 2))
    const w = (0.15 + 0.15 * grow) * (i > 7 ? 0.94 : 1)
    const z0 = spineZ(y)
    const front = Math.min(0.97, Math.max(0.64, y - 0.12 - i * 0.012))
    for (const s of [-1, 1]) {
      const pts: V3[] =
        i < 8
          ? [
              [s * 0.045, y, z0],
              [s * w * 0.72, y + 0.012, -0.135],
              [s * w, y - 0.05, -0.01],
              [s * w * 0.82, y - 0.12, 0.11],
              [s * 0.15 * (1 - i * 0.04), front - 0.03, 0.17],
              [s * 0.03, front, 0.185],
            ]
          : [
              [s * 0.045, y, z0],
              [s * w * 0.72, y + 0.01, -0.13],
              [s * w, y - 0.06, -0.02],
              [s * w * 0.88, y - 0.12, 0.06],
            ]
      b.tube(pts, 0.0135, i < 8 ? 34 : 22)
    }
  }
}

function pelvis(b: Builder) {
  const sacrum = new ConeGeometry(0.075, 0.2, 10)
  sacrum.rotateX(Math.PI)
  sacrum.translate(0, 0.0, -0.1)
  b.parts.push(sacrum)
  const ring = new TorusGeometry(0.13, 0.022, 8, 32)
  ring.rotateX(Math.PI / 2 - 0.5)
  ring.translate(0, -0.05, 0.0)
  b.parts.push(ring)
  for (const s of [-1, 1]) {
    const wing = new SphereGeometry(0.135, 18, 12)
    wing.scale(1, 0.85, 0.24)
    wing.rotateY(s * 0.62)
    wing.rotateZ(-s * 0.25)
    wing.translate(s * 0.17, 0.08, -0.03)
    b.parts.push(wing)
    const obt = new TorusGeometry(0.036, 0.01, 6, 16)
    obt.rotateY(s * 0.4)
    obt.translate(s * 0.08, -0.12, 0.05)
    b.parts.push(obt)
    b.ball([s * 0.17, -0.07, 0.0], 0.05) // hip socket
  }
}

function arm(b: Builder, s: number) {
  b.ball([s * 0.385, 1.0, -0.02], 0.052) // shoulder
  b.bone([s * 0.39, 0.96, -0.02], [s * 0.45, 0.49, -0.02], 0.026, 1.45) // humerus
  b.ball([s * 0.455, 0.455, -0.01], 0.033) // elbow
  b.bone([s * 0.44, 0.43, 0.0], [s * 0.5, -0.01, 0.05], 0.016, 1.3) // radius
  b.bone([s * 0.475, 0.43, -0.03], [s * 0.535, -0.01, 0.01], 0.015, 1.3) // ulna
  b.ball([s * 0.522, -0.045, 0.03], 0.034, [1.2, 0.8, 0.8]) // wrist
  for (let k = 0; k < 4; k++) {
    const o = k - 1.5
    const base: V3 = [s * (0.515 + o * 0.024), -0.075, 0.035]
    const mid: V3 = [s * (0.52 + o * 0.03), -0.19, 0.04]
    const tip: V3 = [s * (0.525 + o * 0.036), -0.29 + Math.abs(o) * 0.025, 0.05]
    b.bone(base, mid, 0.009, 1.3, 5)
    b.bone(mid, tip, 0.0075, 1.3, 5)
  }
  b.bone([s * 0.565, -0.06, 0.04], [s * 0.6, -0.15, 0.06], 0.009, 1.3, 5) // thumb
  b.bone([s * 0.6, -0.15, 0.06], [s * 0.62, -0.22, 0.07], 0.0075, 1.3, 5)
}

function leg(b: Builder, s: number) {
  b.bone([s * 0.17, -0.07, 0.0], [s * 0.235, -0.13, 0.0], 0.03) // femoral neck
  b.bone([s * 0.225, -0.13, 0.0], [s * 0.155, -0.9, 0.01], 0.032, 1.4) // femur
  b.ball([s * 0.155, -0.935, 0.07], 0.034, [1, 1.15, 0.7]) // kneecap
  b.ball([s * 0.155, -0.955, 0.0], 0.042, [1.15, 0.8, 1]) // knee
  b.bone([s * 0.152, -0.99, 0.01], [s * 0.145, -1.7, 0.0], 0.03, 1.35) // tibia
  b.bone([s * 0.205, -1.0, -0.02], [s * 0.19, -1.68, -0.02], 0.013, 1.4, 6) // fibula
  b.ball([s * 0.145, -1.735, 0.0], 0.036) // ankle
  b.ball([s * 0.145, -1.79, -0.05], 0.04, [0.9, 0.8, 1.3]) // heel
  for (let k = 0; k < 5; k++) {
    const a: V3 = [s * (0.115 + k * 0.017), -1.775, 0.02]
    const m: V3 = [s * (0.095 + k * 0.028), -1.82, 0.19]
    const t: V3 = [s * (0.09 + k * 0.03), -1.83, 0.25 - k * 0.012]
    b.bone(a, m, 0.011, 1.2, 5)
    b.bone(m, t, 0.0085, 1.2, 5)
  }
}

/** A stylised, anatomically-shaped skeleton (about 3.6 units tall, feet at y ≈ -1.84). */
export function buildSkeletonGeometry(): BufferGeometry {
  const b = new Builder()
  skull(b)
  spine(b)
  ribs(b)
  pelvis(b)
  for (const s of [-1, 1]) {
    arm(b, s)
    leg(b, s)
  }
  return b.merged()
}

/** A faint body silhouette around the skeleton, so it reads as a holographic person. */
export function buildBodyGeometry(): BufferGeometry {
  const b = new Builder()
  b.ball([0, 1.52, 0.0], 0.3, [0.85, 1.05, 0.95], 20)
  b.bone([0, 1.25, -0.02], [0, 1.08, -0.02], 0.09)
  b.ball([0, 0.72, 0.0], 0.42, [0.95, 0.9, 0.55], 24)
  b.ball([0, 0.15, 0.0], 0.33, [0.95, 0.8, 0.6], 20)
  for (const s of [-1, 1]) {
    b.bone([s * 0.39, 1.0, -0.02], [s * 0.46, 0.46, -0.01], 0.075, 0, 12)
    b.bone([s * 0.46, 0.46, -0.01], [s * 0.53, -0.04, 0.03], 0.058, 0, 12)
    b.ball([s * 0.54, -0.17, 0.04], 0.07, [0.9, 1.4, 0.6])
    b.bone([s * 0.19, -0.1, 0.0], [s * 0.16, -0.95, 0.01], 0.11, 0, 12)
    b.bone([s * 0.16, -0.95, 0.01], [s * 0.15, -1.72, 0.0], 0.075, 0, 12)
    b.ball([s * 0.14, -1.8, 0.08], 0.075, [0.9, 0.55, 1.9])
  }
  return b.merged()
}
