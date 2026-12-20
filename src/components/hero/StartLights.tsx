import { useProgress } from "@react-three/drei"
import { useEffect, useRef, useState } from "react"

const PODS = 5

/** Gap before the first light, so the gantry is seen dark before it starts. */
const FIRST_LIGHT_MS = 450

/** Fastest a light can follow the one before it. F1 uses a full second; this is quicker so the page never feels slow. */
const LIGHT_MS = 620

/** After the fifth light the hold is random, as it is on a real grid. */
const HOLD_MIN_MS = 350
const HOLD_MAX_MS = 1100

/** How long the black ground takes to clear once the lights go out. */
const REVEAL_MS = 700

type Phase = "counting" | "out" | "done"

/**
 * F1 start lights in place of a progress bar.
 *
 * The lights are pure CSS, so they draw immediately while the car loads behind
 * them. Each light stands for a fifth of the download: it comes on no sooner
 * than LIGHT_MS after the previous one, and no sooner than the load has passed
 * its share. A fast or cached load therefore always plays the full sequence at
 * the set pace, and a slow one holds on the light it has reached instead of
 * racing ahead. Lights out waits for `ready` (the model and its lighting are
 * actually mounted), then the overlay clears to reveal the car.
 */
export function StartLights({ ready }: { ready: boolean }) {
  const { progress } = useProgress()
  const [lit, setLit] = useState(0)
  const [phase, setPhase] = useState<Phase>("counting")

  // The pacing loop reads these through refs so it never restarts its timers.
  const progressRef = useRef(progress)
  const readyRef = useRef(ready)
  useEffect(() => {
    progressRef.current = progress
    readyRef.current = ready
  }, [progress, ready])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let count = 0
    let cancelled = false

    const step = () => {
      if (cancelled) return
      if (count < PODS) {
        const threshold = ((count + 1) / PODS) * 100
        if (readyRef.current || progressRef.current >= threshold) {
          count += 1
          setLit(count)
          timer = setTimeout(step, count < PODS ? LIGHT_MS : 0)
        } else {
          // The load has not reached this light yet; check again shortly.
          timer = setTimeout(step, 80)
        }
        return
      }
      if (!readyRef.current) {
        timer = setTimeout(step, 80)
        return
      }
      const hold = HOLD_MIN_MS + Math.random() * (HOLD_MAX_MS - HOLD_MIN_MS)
      timer = setTimeout(() => {
        if (cancelled) return
        setPhase("out")
        timer = setTimeout(() => !cancelled && setPhase("done"), REVEAL_MS)
      }, LIGHT_MS + hold)
    }

    timer = setTimeout(step, FIRST_LIGHT_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [])

  if (phase === "done") return null

  const lightsOut = phase === "out"

  return (
    <div
      role="status"
      aria-label={lightsOut ? "Loaded" : "Loading the 3D model"}
      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-bg pb-[18vh] transition-opacity ease-out"
      style={{ opacity: lightsOut ? 0 : 1, transitionDuration: `${REVEAL_MS}ms` }}
    >
      <div className="start-gantry" aria-hidden="true">
        <div className="start-gantry__beam" />
        {Array.from({ length: PODS }, (_, pod) => {
          const on = !lightsOut && pod < lit
          return (
            <div key={pod} className="start-gantry__pod">
              {/* Top pair stays dark: on the real gantry those are the other
                  signals. The bottom pair is the start sequence. */}
              <span className="start-lamp" />
              <span className="start-lamp" />
              <span className={on ? "start-lamp start-lamp--on" : "start-lamp"} />
              <span className={on ? "start-lamp start-lamp--on" : "start-lamp"} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
