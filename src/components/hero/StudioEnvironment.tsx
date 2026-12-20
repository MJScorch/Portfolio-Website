import { EnvironmentPortal, Lightformer, useEnvironment } from "@react-three/drei"
import { useMemo } from "react"
import * as THREE from "three"

const HDRI_URL = "/hdri/studio.hdr"
const LOOK_AT: [number, number, number] = [0, 0.5, 0]

/**
 * Brightest value any HDRI texel may keep. The studio photo's lamps peak near
 * 3,300 against a median of ~0.01; reflected off a flat, low-poly panel, one
 * of them fills the whole panel and it tone-maps to flat white. At 24 the
 * lamps still light the car but can no longer swamp the paint.
 */
const HDRI_PEAK = 24

/** Scales every texel brighter than `max` down to it, keeping its hue. */
function clipHighlights(texture: THREE.Texture, max: number) {
  const data = (texture.image as { data: Uint16Array | Float32Array }).data
  const half = data instanceof Uint16Array
  const read = (i: number) => (half ? THREE.DataUtils.fromHalfFloat(data[i]) : data[i])
  const write = (i: number, value: number) => (data[i] = half ? THREE.DataUtils.toHalfFloat(value) : value)
  for (let i = 0; i < data.length; i += 4) {
    const r = read(i)
    const g = read(i + 1)
    const b = read(i + 2)
    const peak = Math.max(r, g, b)
    if (peak <= max) continue
    const scale = max / peak
    write(i, r * scale)
    write(i + 1, g * scale)
    write(i + 2, b * scale)
  }
  texture.needsUpdate = true
}

/**
 * The car's lighting and everything its paint reflects: the studio HDRI for
 * soft, warm fill, plus a set of light panels in the arrangement of a car
 * photography studio. The panels are what give the bodywork defined, mirror-
 * like streaks: a long softbox overhead, a thin horizon strip down each side,
 * broad panels fore and aft, and two ring lights for sparkle on the curves.
 * Everything is baked once into a 1024px cube map.
 */
export function StudioEnvironment() {
  const hdri = useEnvironment({ files: HDRI_URL })
  useMemo(() => clipHighlights(hdri, HDRI_PEAK), [hdri])

  return (
    <EnvironmentPortal map={hdri} resolution={1024} frames={1}>
      <Lightformer form="rect" intensity={4.8} position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[3.5, 14, 1]} />
      <Lightformer form="rect" intensity={3.2} position={[-8, 1.4, 0]} target={LOOK_AT} scale={[18, 0.5, 1]} />
      <Lightformer form="rect" intensity={3.2} position={[8, 1.4, 0]} target={LOOK_AT} scale={[18, 0.5, 1]} />
      <Lightformer form="rect" intensity={1.8} position={[0, 3, 9]} target={LOOK_AT} scale={[10, 4, 1]} />
      <Lightformer form="rect" intensity={1.2} position={[0, 3, -9]} target={LOOK_AT} scale={[10, 4, 1]} />
      <Lightformer form="ring" intensity={6} position={[6, 5, 6]} target={LOOK_AT} scale={2.2} />
      <Lightformer form="ring" intensity={4} position={[-6, 4, -5]} target={LOOK_AT} scale={1.6} />
    </EnvironmentPortal>
  )
}
