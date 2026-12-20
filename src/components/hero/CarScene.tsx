import { ContactShadows, PerspectiveCamera } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { useCanvasActive } from "../../hooks/useCanvasActive"
import { CarControls } from "./CarControls"
import { CarEffects } from "./CarEffects"
import { CarModel } from "./CarModel"
import { FrameLoop } from "./FrameLoop"
import { ResponsiveFraming } from "./ResponsiveFraming"
import { StartLights } from "./StartLights"
import { StudioEnvironment } from "./StudioEnvironment"

/**
 * Sharpest pixel ratio the car renders at. Ambient occlusion scales with
 * pixel count: on an M4, 1.75x renders in about 12 ms, well inside the 60 fps
 * budget, while 2x takes about 14 ms and looks no different.
 */
const MAX_DPR: [number, number] = [1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75]

/** Mounts only once everything in its Suspense boundary has resolved. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady])
  return null
}

export function CarScene({ simView = false }: { simView?: boolean }) {
  const [ready, setReady] = useState(false)
  const markReady = useCallback(() => setReady(true), [])
  const container = useRef<HTMLDivElement>(null)
  const active = useCanvasActive(container)

  return (
    <div ref={container} className="absolute inset-0">
      <Canvas
        frameloop="never"
        dpr={MAX_DPR}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          // Matches the post-processing tone map, for frames drawn without it.
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: 1.15,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
      >
        <PerspectiveCamera makeDefault position={[3.2, 1.5, 3.4]} fov={38} />
        {/* StudioEnvironment provides essentially all the light. The direct
            lamps stay faint: on clear-coated paint a strong one adds a second,
            hard specular lobe on top of the environment reflection. */}
        <ambientLight intensity={0.05} />
        <directionalLight position={[5, 8, 3]} intensity={0.18} />
        <Suspense fallback={null}>
          <CarModel simView={simView} />
          <StudioEnvironment />
          {/* The car never moves over the floor (only the camera orbits), so
              the shadow is drawn once instead of re-rendered every frame. */}
          <ContactShadows position={[0, 0, 0]} opacity={0.55} scale={14} blur={2.4} far={4} frames={1} />
          <ReadySignal onReady={markReady} />
        </Suspense>
        <CarEffects enabled={!simView} />
        <FrameLoop active={active} />
        <CarControls />
        <ResponsiveFraming />
      </Canvas>
      <StartLights ready={ready} />
    </div>
  )
}
