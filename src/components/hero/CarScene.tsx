import { ContactShadows, PerformanceMonitor, PerspectiveCamera } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useCallback, useEffect, useState } from "react"
import * as THREE from "three"
import { CarControls } from "./CarControls"
import { CarEffects } from "./CarEffects"
import { CarModel } from "./CarModel"
import { ResponsiveFraming } from "./ResponsiveFraming"
import { StartLights } from "./StartLights"
import { StudioEnvironment } from "./StudioEnvironment"

/** Mounts only once everything in its Suspense boundary has resolved. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady])
  return null
}

export function CarScene({ simView = false }: { simView?: boolean }) {
  const [ready, setReady] = useState(false)
  const markReady = useCallback(() => setReady(true), [])
  // Resolution adapts to the device: post-processing cost scales with pixel
  // count, so a slow GPU drops towards 1x and a fast one climbs to 2x.
  const [dpr, setDpr] = useState(1.5)

  return (
    <div className="absolute inset-0">
      <Canvas
        dpr={dpr}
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
          <ContactShadows position={[0, 0, 0]} opacity={0.55} scale={14} blur={2.4} far={4} />
          <ReadySignal onReady={markReady} />
        </Suspense>
        <PerformanceMonitor onChange={({ factor }) => setDpr(Math.round((1 + factor) * 4) / 4)} />
        <CarEffects enabled={!simView} />
        <CarControls />
        <ResponsiveFraming />
      </Canvas>
      <StartLights ready={ready} />
    </div>
  )
}
