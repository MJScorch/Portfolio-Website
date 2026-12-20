import { useThree } from "@react-three/fiber"
import { useEffect } from "react"

/** The car renders at most this often, whatever the display's refresh rate. */
const MAX_FPS = 60

/** Longest step the scene clock takes, so a pause never makes animation jump. */
const MAX_STEP = 1 / 30

/**
 * Drives the canvas (which runs with frameloop="never") at a steady 60 fps
 * while `active`, and not at all otherwise.
 *
 * On a 120 Hz display the car's frame takes most of the 8 ms budget, so it
 * would hit some refreshes and miss others, which reads as judder. An even
 * 60 fps is smooth for a slowly turning car and leaves the GPU half free for
 * the rest of the page.
 */
export function FrameLoop({ active }: { active: boolean }) {
  const advance = useThree((state) => state.advance)

  useEffect(() => {
    if (!active) return
    // Within a quarter frame of the target counts as due, so a 60 Hz display
    // renders every refresh and a 120 Hz one every other refresh.
    const interval = (1000 / MAX_FPS) * 0.75
    let frame = 0
    let last = 0
    let time = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (last && now - last < interval) return
      time += last ? Math.min((now - last) / 1000, MAX_STEP) : 0
      last = now
      advance(time)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, advance])

  return null
}
