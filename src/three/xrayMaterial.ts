import { AdditiveBlending, Color, NormalBlending, ShaderMaterial, type IUniform } from 'three'

export interface XrayUniforms {
  [uniform: string]: IUniform
  uColor: IUniform<Color>
  uScanColor: IUniform<Color>
  uScan: IUniform<number>
  uOpacity: IUniform<number>
  uBase: IUniform<number>
}

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vWorldY;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorldY = world.y;
    vec4 mv = viewMatrix * world;
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uScanColor;
  uniform float uScan;
  uniform float uOpacity;
  uniform float uBase;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vWorldY;
  void main() {
    float facing = abs(dot(normalize(vNormal), normalize(vView)));
    float rim = pow(1.0 - facing, 2.2);
    float band = exp(-pow((vWorldY - uScan) * 11.0, 2.0));
    float wake = exp(-pow((vWorldY - uScan) * 2.6, 2.0)) * 0.35;
    vec3 col = uColor * (uBase + rim * 1.35 + wake) + uScanColor * band * 1.4;
    float alpha = clamp(uBase * 0.9 + rim * 0.9 + band * 0.75 + wake * 0.3, 0.0, 1.0) * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`

/**
 * Holographic x-ray look: bright fresnel rims, a faint body and a glowing scan band
 * that follows `uScan` (world-space height). Additive glow on dark, ink-like lines on light.
 */
export function createXrayMaterial(dark: boolean): ShaderMaterial & { uniforms: XrayUniforms } {
  const uniforms: XrayUniforms = {
    uColor: { value: new Color(dark ? '#4fe3cf' : '#0e7490') },
    uScanColor: { value: new Color(dark ? '#d5fff9' : '#06b6d4') },
    uScan: { value: 0 },
    uOpacity: { value: 1 },
    uBase: { value: dark ? 0.1 : 0.16 },
  }
  return new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: dark ? AdditiveBlending : NormalBlending,
  }) as ShaderMaterial & { uniforms: XrayUniforms }
}
