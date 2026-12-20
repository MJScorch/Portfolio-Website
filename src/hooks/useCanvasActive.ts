import { useEffect, useState, type RefObject } from "react"

/** How long after the last scroll event the car starts rendering again. */
const SCROLL_SETTLE_MS = 150

/**
 * Whether the hero canvas should keep rendering: only while it is on screen
 * and the page is not being scrolled.
 *
 * A car frame (ambient occlusion, multisampling) keeps the GPU busy enough
 * that the browser misses the frames it needs to paint a fast scroll. Holding
 * the last frame while scrolling hands the GPU to the scroll; the car simply
 * slides with the page and carries on turning once the page comes to rest.
 */
export function useCanvasActive(ref: RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = useState(true)
  const [scrolling, setScrolling] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  useEffect(() => {
    let timer = 0
    const onScroll = () => {
      setScrolling(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setScrolling(false), SCROLL_SETTLE_MS)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.clearTimeout(timer)
    }
  }, [])

  return inView && !scrolling
}
