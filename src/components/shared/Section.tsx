import type { ReactNode } from "react"
import { RevealOnScroll } from "./RevealOnScroll"

/**
 * The single section pattern every below-the-fold block uses: a fading
 * hairline rule, a numbered title row that optionally carries an action on the
 * right, then content on a frosted glass panel. New sections (a films & books
 * catalogue, for example) should reuse this rather than inventing their own
 * layout.
 */
export function Section({
  id,
  index,
  title,
  action,
  children,
}: {
  id: string
  index: number
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  const number = String(index).padStart(2, "0")

  return (
    <section id={id} className="relative py-24">
      <span aria-hidden="true" className="section-rule" />
      <div className="relative mx-auto max-w-[860px] px-8">
        <RevealOnScroll className="relative mb-12 flex items-baseline justify-between gap-6">
          <h2 className="font-display text-[clamp(28px,4vw,42px)] leading-none font-[750] tracking-[-0.01em] text-text uppercase italic [font-stretch:118%]">
            <span
              aria-hidden="true"
              className="mr-[0.9em] inline-block align-[0.9em] font-label text-[13px] font-normal tracking-[0.12em] text-signal not-italic"
            >
              {number}
            </span>
            {title}
          </h2>
          {action}
        </RevealOnScroll>
        <div className="glass-panel relative">{children}</div>
      </div>
    </section>
  )
}
