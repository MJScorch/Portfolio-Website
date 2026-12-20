import { EffectComposer, N8AO, SMAA, Sharpness, ToneMapping } from "@react-three/postprocessing"
import { ToneMappingMode } from "postprocessing"

/** Phones get the cheapest AO preset. */
const COARSE_POINTER = window.matchMedia("(pointer: coarse)").matches

/**
 * Screen-space finishing, modelled on the model's Sketchfab viewer setup:
 * ambient occlusion so crevices, wheel wells and the underside fall into
 * shadow, Khronos Neutral tone mapping (keeps Ferrari red crimson where ACES
 * pushes it to orange), and a light sharpen. Skipped in sim view, whose
 * colours are final as drawn.
 *
 * Edges are smoothed with SMAA rather than multisampling: ambient occlusion
 * over a multisampled buffer cost three to four times as much per frame.
 */
export function CarEffects({ enabled = true }: { enabled?: boolean }) {
  if (!enabled) return null
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={0.4} distanceFalloff={1} intensity={2} quality={COARSE_POINTER ? "performance" : "medium"} halfRes />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Sharpness sharpness={0.2} />
      <SMAA />
    </EffectComposer>
  )
}
