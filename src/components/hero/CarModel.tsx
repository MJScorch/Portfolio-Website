import { useGLTF } from "@react-three/drei"
import { useFrame, type ThreeElement } from "@react-three/fiber"
import { useEffect, useLayoutEffect, useRef } from "react"
import * as THREE from "three"
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion"
import { simMaterialFor, simTime } from "./simMaterial"

const MODEL_URL = "/models/f2006.glb"

/** Bodywork panels that should read as glossy automotive paint. */
const PAINTED_PANELS = new Set(["WCCARBODY.021", "WCEXTRA0.023", "WCEXTRA1.023", "WCWING.023"])

/** Tyre sidewall and tread. */
const TYRES = new Set(["side.023", "tread.023"])

/** Wheel rims, spokes and hub — dark anodised, not bare metal. */
const RIMS = new Set(["F248_RIM.003", "F248_RIM_BLUR.003", "FERSPOKES_BLUR.003", "FE2HUB.003"])

/**
 * How bright the environment reflection (before Fresnel) on the painted panels
 * may get: REFLECTION_CEILING_FACE_ON where a panel faces the camera, rising
 * to REFLECTION_CEILING_SLANTED where it is seen at a slant. Between the two
 * FACING thresholds (cosine of the view angle) the ceiling blends smoothly.
 * Each ceiling also has a knee at 40% of it, below which nothing changes.
 *
 * Why: the studio HDRI's light sources peak around 3,300 against a median of
 * ~0.01. The body is a low-poly game mesh, so long panels like the nose sides
 * are nearly flat and reflect one direction across their whole area. When that
 * direction lands on a light, the reflection is so strong that even the 4%
 * Fresnel of paint and clearcoat outweighs the dimly lit red underneath, and
 * the entire panel tone-maps to flat white (decals included).
 *
 * Real paint seen head-on reflects only ~4%, so a face-on panel that reads as
 * white is the artefact; that is where the ceiling is lowest. At a slant,
 * strong reflections are natural, so glare such as the softbox highlight on
 * the nose seen from the front is mostly kept. Diffuse lighting is untouched.
 */
const REFLECTION_CEILING_FACE_ON = 1.5
const REFLECTION_CEILING_SLANTED = 6
const FACING_SLANTED = 0.35
const FACING_FACE_ON = 0.75

const COMPRESS_REFLECTIONS_GLSL = /* glsl */ `
vec3 compressReflection( vec3 c, float ceiling ) {
  float knee = ceiling * 0.4;
  float peak = max( c.r, max( c.g, c.b ) );
  if ( peak <= knee ) return c;
  float excess = peak - knee;
  float squeezed = knee + excess / ( 1.0 + excess / ( ceiling - knee ) );
  return c * ( squeezed / peak );
}
`

/**
 * Soft-limits the image-based reflection (base specular and clearcoat) right
 * after three.js samples it, preserving hue. Values below the knee are
 * unchanged; above it they ease towards the view-dependent ceiling instead of
 * clipping.
 */
function limitReflections(material: THREE.MeshPhysicalMaterial) {
  material.onBeforeCompile = (shader) => {
    const patched = shader.fragmentShader
      .replace("void main() {", `${COMPRESS_REFLECTIONS_GLSL}\nvoid main() {`)
      .replace(
        "#include <lights_fragment_maps>",
        `#include <lights_fragment_maps>
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
  float reflectionFacing = saturate( dot( geometryNormal, geometryViewDir ) );
  float reflectionCeiling = mix(
    ${REFLECTION_CEILING_SLANTED.toFixed(2)},
    ${REFLECTION_CEILING_FACE_ON.toFixed(2)},
    smoothstep( ${FACING_SLANTED.toFixed(2)}, ${FACING_FACE_ON.toFixed(2)}, reflectionFacing )
  );
  radiance = compressReflection( radiance, reflectionCeiling );
  #ifdef USE_CLEARCOAT
    clearcoatRadiance = compressReflection( clearcoatRadiance, reflectionCeiling );
  #endif
#endif`,
      )
    if (import.meta.env.DEV && !patched.includes("radiance = compressReflection(")) {
      console.warn("limitReflections: three.js shader chunk changed; reflections are not being limited")
    }
    shader.fragmentShader = patched
  }
  // Keep the patched program separate from any unpatched physical material.
  material.customProgramCacheKey = () => "limit-reflections"
}

/** Loads the F2006 and centers it on X/Z with its lowest point sitting on y = 0, regardless of how the source mesh was authored. */
export function CarModel({ simView = false, ...props }: ThreeElement<typeof THREE.Group> & { simView?: boolean }) {
  const { scene } = useGLTF(MODEL_URL)
  const groupRef = useRef<THREE.Group>(null!)
  /** Each mesh's own material, so sim view can be switched off again. */
  const liveryRef = useRef(new Map<THREE.Mesh, THREE.Material | THREE.Material[]>())
  const reducedMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const center = box.getCenter(new THREE.Vector3())
    groupRef.current.position.set(-center.x, -box.min.y, -center.z)

    // The export carries no KHR_materials_clearcoat, and every surface was
    // authored fairly rough (paint ~0.37, tyres ~0.78-0.89). That rough a
    // surface scatters the studio HDRI into a flat wash instead of mirroring
    // its softbox as a defined streak — which is exactly what reads as
    // "matte red with a light on it" rather than waxed paint.
    //
    // The HDRI itself is well suited to this (a dark studio with a bright
    // umbrella and ceiling light, ~1900:1 dynamic range), so the fix is to
    // make the surfaces smooth enough to actually reflect it. Only gloss
    // properties are touched — all exported maps, colours and factors stay.
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const material = obj.material as THREE.MeshPhysicalMaterial

      if (PAINTED_PANELS.has(material.name)) {
        // Clearcoat carries the wet, waxed depth. Roughness is deliberately
        // not pushed to a mirror finish — below ~0.2 the softbox reflection
        // blows whole panels out to white at glancing angles. Darkening the
        // colour multiplier deepens the red towards the reference crimson,
        // which the specular would otherwise wash toward orange.
        material.clearcoat = 1
        material.clearcoatRoughness = 0.06
        material.roughness = 0.24
        material.color.setScalar(0.82)
        limitReflections(material)
        material.needsUpdate = true
        return
      }

      if (TYRES.has(material.name)) {
        // Blacker and wetter, like scrubbed race rubber. Darkening via the
        // material colour keeps the Bridgestone lettering legible instead of
        // crushing it, since it multiplies the existing texture.
        material.color.setScalar(0.42)
        material.roughness = 0.42
        material.needsUpdate = true
        return
      }

      if (RIMS.has(material.name)) {
        // The rim textures are already near-black (RGB ~30), but at the
        // authored roughness of 0.76 they scatter the studio environment
        // into a flat grey wash. Tightening them keeps the rims reading
        // black with a defined highlight rather than uniformly lit grey.
        material.color.setScalar(0.55)
        material.roughness = 0.45
        material.needsUpdate = true
      }
    })
  }, [scene])

  useEffect(() => {
    const livery = liveryRef.current
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      if (!livery.has(obj)) livery.set(obj, obj.material)
      const own = livery.get(obj)!
      obj.material = simView ? (Array.isArray(own) ? own.map(simMaterialFor) : simMaterialFor(own)) : own
    })
  }, [scene, simView])

  useFrame((_, delta) => {
    if (simView && !reducedMotion) simTime.value += delta
  })

  return (
    <group {...props}>
      <group ref={groupRef}>
        <primitive object={scene} />
      </group>
    </group>
  )
}

useGLTF.preload(MODEL_URL)
