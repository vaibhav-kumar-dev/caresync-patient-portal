import { AdditiveBlending, Color, DoubleSide, NormalBlending, ShaderMaterial } from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uGrid;
  varying vec2 vUv;
  void main() {
    float r = length(vUv - 0.5) * 2.0;
    if (r > 1.0) discard;
    float ring = smoothstep(0.86, 0.9, r) * (1.0 - smoothstep(0.9, 0.95, r));
    float fill = (1.0 - smoothstep(0.0, 0.92, r)) * 0.2;
    vec2 g = step(vec2(0.93), fract(vUv * 16.0));
    float grid = min(g.x + g.y, 1.0) * uGrid * (1.0 - smoothstep(0.45, 0.9, r));
    gl_FragColor = vec4(uColor, (ring + fill + grid) * uOpacity);
  }
`

/** A flat holographic disc: soft fill, bright rim and an optional fine grid. */
export function createDiscMaterial(color: string, opacity: number, dark: boolean, grid = 0.14): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: { uColor: { value: new Color(color) }, uOpacity: { value: opacity }, uGrid: { value: grid } },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: dark ? AdditiveBlending : NormalBlending,
  })
}
