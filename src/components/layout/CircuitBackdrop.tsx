import { useEffect, useMemo, useSyncExternalStore } from "react"
import { monzaGeometry } from "../../data/monza"

const LANDSCAPE = "(min-aspect-ratio: 1/1)"

function subscribeOrientation(onChange: () => void) {
  const query = window.matchMedia(LANDSCAPE)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/**
 * Publishes scroll state to CSS without re-rendering React: --scroll is the
 * raw offset, and --track runs 0→1 from halfway down the hero to the bottom
 * of the page. index.css uses --track to trace the lap in red as you scroll,
 * and winds it back as you scroll up.
 */
function useScrollState() {
  useEffect(() => {
    const root = document.documentElement
    let frame = 0
    const write = () => {
      frame = 0
      const y = window.scrollY
      const start = window.innerHeight * 0.5
      const end = Math.max(start + 1, root.scrollHeight - window.innerHeight)
      root.style.setProperty("--scroll", String(y))
      root.style.setProperty("--track", Math.min(1, Math.max(0, (y - start) / (end - start))).toFixed(4))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(write)
    }
    write()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
}

/**
 * Fixed layers behind and in front of the page: a red glow that sits behind
 * the car, drifting light, Monza traced in red as you scroll, film grain and
 * a vignette. All of it is decoration, hidden from assistive tech.
 */
export function CircuitBackdrop() {
  useScrollState()
  const landscape = useSyncExternalStore(subscribeOrientation, () => window.matchMedia(LANDSCAPE).matches)
  const track = useMemo(() => monzaGeometry(landscape ? "landscape" : "portrait"), [landscape])

  return (
    <>
      <div aria-hidden="true" className="backdrop-back">
        <div className="backdrop-glow" />
        <div className="backdrop-orb" />
        <svg className="backdrop-circuit" viewBox={track.viewBox} preserveAspectRatio="xMidYMid meet">
          <path className="backdrop-circuit__outline" d={track.d} pathLength={1} />
          <path className="backdrop-circuit__drawn" d={track.d} pathLength={1} />
          <path className="backdrop-circuit__head" d={track.d} pathLength={1} />
          <line className="backdrop-circuit__start" {...track.startLine} />
        </svg>
      </div>
      <div aria-hidden="true" className="backdrop-front">
        <div className="backdrop-grain" />
        <div className="backdrop-vignette" />
      </div>
    </>
  )
}
