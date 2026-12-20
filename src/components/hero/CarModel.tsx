import { useGLTF } from "@react-three/drei"
import { useFrame, useThree, type ThreeElement } from "@react-three/fiber"
import { useEffect, useLayoutEffect, useRef } from "react"
import * as THREE from "three"
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion"
import { simMaterialFor, simTime } from "./simMaterial"

const MODEL_URL = "/models/f2006.glb"

/**
 * Surface settings per material, taken from the model's own Sketchfab viewer
 * setup. The Blender export that produced the .glb dropped or mangled most of
 * them: every normal map was exported at scale 0 (switched off), every
 * metalness at 0, and Sketchfab's *gloss* values were written out as
 * *roughness* (so a 0.755-gloss rim became 0.755-rough). Values here are
 * three.js terms: roughness = 1 - gloss.
 *
 * - `specular` is three's specularIntensity: 1 = the standard 4% dielectric
 *   reflectance, 2 = Sketchfab's "Specular F0 = 1" (8%).
 * - `blend` marks the motion-blur cards (spinning-rim and spoke textures),
 *   which Sketchfab draws alpha-blended over the static wheel.
 */
interface Surface {
  metalness?: number
  roughness?: number
  normal?: number
  clearcoat?: number
  specular?: number
  blend?: boolean
  /** Multiplies the exported base colour, e.g. to darken rubber. */
  tint?: number
}

/** Bodywork panels: metallic-flake red under a glossy clear coat. */
const PAINT: Surface = { metalness: 0.3, roughness: 0.2, normal: 1, clearcoat: 1, specular: 2 }

const SURFACES: Record<string, Surface> = {
  "WCCARBODY.021": PAINT,
  "WCEXTRA0.023": PAINT,
  "WCWING.023": PAINT,
  "WCEXTRA1.023": { metalness: 0, roughness: 0.3, normal: 0, specular: 2 },
  "tread.023": { roughness: 0.4, normal: 1, specular: 0.8, tint: 0.7 },
  "side.023": { roughness: 0.4, normal: 1, specular: 1.2, tint: 0.7 },
  "F248_RIM.003": { metalness: 1, roughness: 0.245, normal: 0 },
  "F248_RIM_BLUR.003": { roughness: 0.755, normal: 0, blend: true },
  "FERSPOKES_BLUR.003": { roughness: 0.755, specular: 1, blend: true },
  "FERSHIELD_2_Blur.003": { blend: true },
  "WCWINDOW.011": { metalness: 1, roughness: 0, specular: 2, blend: true },
  "WGLASS.005": { metalness: 1, roughness: 0.41 },
  "MIRROR.017": { metalness: 1, roughness: 0, specular: 0.8, tint: 1 },
  "CARBFBDNOSPEC.023": { roughness: 0.3, specular: 0.6 },
  "FER06WHEEL.003": { roughness: 0.553, specular: 0.6 },
}

const TEXTURE_SLOTS = ["map", "normalMap", "roughnessMap", "metalnessMap", "specularIntensityMap", "specularColorMap"] as const

/** Loads the F2006 and centers it on X/Z with its lowest point sitting on y = 0, regardless of how the source mesh was authored. */
export function CarModel({ simView = false, ...props }: ThreeElement<typeof THREE.Group> & { simView?: boolean }) {
  const { scene } = useGLTF(MODEL_URL)
  const maxAnisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy())
  const groupRef = useRef<THREE.Group>(null!)
  /** Each mesh's own material, so sim view can be switched off again. */
  const liveryRef = useRef(new Map<THREE.Mesh, THREE.Material | THREE.Material[]>())
  const reducedMotion = usePrefersReducedMotion()

  useLayoutEffect(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const center = box.getCenter(new THREE.Vector3())
    groupRef.current.position.set(-center.x, -box.min.y, -center.z)

    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return
      const material = obj.material as THREE.MeshPhysicalMaterial

      // Sharp textures at grazing angles: without anisotropic filtering the
      // decals and tyre lettering smear as soon as a panel turns away.
      for (const slot of TEXTURE_SLOTS) {
        const texture = material[slot]
        if (texture) texture.anisotropy = maxAnisotropy
      }

      const surface = SURFACES[material.name]
      if (!surface) return
      if (surface.metalness !== undefined) material.metalness = surface.metalness
      if (surface.roughness !== undefined) material.roughness = surface.roughness
      // Without stored tangents three derives them in the shader, and glTF's
      // normal-map convention then needs Y negated (GLTFLoader does the same).
      if (surface.normal !== undefined && material.normalMap) {
        const ySign = obj.geometry.hasAttribute("tangent") ? 1 : -1
        material.normalScale.set(surface.normal, surface.normal * ySign)
      }
      if (surface.specular !== undefined && material.isMeshPhysicalMaterial) material.specularIntensity = surface.specular
      if (surface.clearcoat !== undefined && material.isMeshPhysicalMaterial) {
        material.clearcoat = surface.clearcoat
        material.clearcoatRoughness = 0.04
      }
      if (surface.tint !== undefined) material.color.setScalar(surface.tint)
      if (surface.blend) {
        material.transparent = true
        material.depthWrite = false
      }
      material.needsUpdate = true
    })
  }, [scene, maxAnisotropy])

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
