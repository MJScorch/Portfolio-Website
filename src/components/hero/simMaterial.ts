import * as THREE from "three"

/**
 * "Sim view": paints the car like a CFD pressure plot instead of livery.
 *
 * It is not a real simulation. Surface pressure is approximated from how
 * squarely each surface faces the oncoming air (the car's nose points +Z, so
 * the air travels towards -Z): faces pointing into the flow read high, faces
 * running parallel to it read mid, and trailing faces read low. Upper surfaces
 * are pulled down a little, which is roughly how flow over a curved top
 * behaves. The value goes through Google's Turbo colour map with iso-pressure
 * contour lines, and a faint band sweeps nose to tail to suggest moving air.
 */

const VERTEX = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
varying vec2 vUv;

void main() {
  vUv = uv;
  vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
  vWorldPosition = worldPosition.xyz;
  vWorldNormal = normalize( mat3( modelMatrix ) * normal );
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`

const FRAGMENT = /* glsl */ `
uniform float uTime;
uniform sampler2D uMap;
uniform float uHasMap;
uniform float uAlphaCutoff;

varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
varying vec2 vUv;

// Google's Turbo colour map, polynomial fit (Mikhailov, 2019).
vec3 turbo( float t ) {
  const vec4 kRed = vec4( 0.13572138, 4.61539260, -42.66032258, 132.13108234 );
  const vec4 kGreen = vec4( 0.09140261, 2.19418839, 4.84296658, -14.18503333 );
  const vec4 kBlue = vec4( 0.10667330, 12.64194608, -60.58204836, 110.36276771 );
  const vec2 kRed2 = vec2( -152.94239396, 59.28637943 );
  const vec2 kGreen2 = vec2( 4.27729857, 2.82956604 );
  const vec2 kBlue2 = vec2( -89.90310912, 27.34824973 );
  t = clamp( t, 0.0, 1.0 );
  vec4 v4 = vec4( 1.0, t, t * t, t * t * t );
  vec2 v2 = v4.zw * v4.z;
  return vec3(
    dot( v4, kRed ) + dot( v2, kRed2 ),
    dot( v4, kGreen ) + dot( v2, kGreen2 ),
    dot( v4, kBlue ) + dot( v2, kBlue2 )
  );
}

void main() {
  if ( uAlphaCutoff > 0.0 && uHasMap > 0.5 && texture2D( uMap, vUv ).a < uAlphaCutoff ) discard;

  vec3 n = normalize( vWorldNormal );
  if ( !gl_FrontFacing ) n = -n;
  vec3 viewDir = normalize( cameraPosition - vWorldPosition );

  // Facing the oncoming air (+Z) is high pressure; upper surfaces see suction.
  float pressure = n.z - 0.45 * max( n.y, 0.0 );
  float t = clamp( 0.5 + 0.42 * pressure, 0.0, 1.0 );
  // Only the blue-to-green half of Turbo: a cool, lab-style plot, with
  // stagnation zones reaching lime rather than red.
  vec3 color = turbo( 0.05 + 0.46 * t );

  // Iso-pressure contour lines, anti-aliased with screen-space derivatives.
  float bands = t * 14.0;
  float line = 1.0 - clamp( abs( fract( bands - 0.5 ) - 0.5 ) / max( fwidth( bands ), 1e-4 ), 0.0, 1.0 );
  color *= 1.0 - 0.38 * line;

  // Keep the form readable: surfaces turned away from the camera dim a little.
  color *= 0.62 + 0.38 * abs( dot( n, viewDir ) );

  // A soft band of "air" sweeping from nose to tail.
  float sweep = fract( vWorldPosition.z * 0.55 + uTime * 0.45 );
  color += vec3( 0.55, 0.95, 1.0 ) * 0.22 * smoothstep( 0.9, 1.0, sweep );

  gl_FragColor = vec4( color, 1.0 );
}
`

/** Shared clock for every sim material, advanced by the scene each frame. */
export const simTime = { value: 0 }

const cache = new WeakMap<THREE.Material, THREE.ShaderMaterial>()

/** The sim-view counterpart of `original`, keeping its alpha cut-outs. */
export function simMaterialFor(original: THREE.Material): THREE.ShaderMaterial {
  const cached = cache.get(original)
  if (cached) return cached

  const map = (original as THREE.MeshStandardMaterial).map ?? null
  // Cut-out parts (mesh grilles, decals on clear cards) keep their silhouette;
  // fully transparent glass simply disappears, which suits the look.
  const alphaCutoff = original.alphaTest > 0 ? original.alphaTest : original.transparent ? 0.5 : 0

  const material = new THREE.ShaderMaterial({
    name: `sim:${original.name}`,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      uTime: simTime,
      uMap: { value: map },
      uHasMap: { value: map ? 1 : 0 },
      uAlphaCutoff: { value: alphaCutoff },
    },
  })
  cache.set(original, material)
  return material
}
