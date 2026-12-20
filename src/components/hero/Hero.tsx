import { useState } from "react"
import type { BackgroundAudio } from "../../hooks/useBackgroundAudio"
import { SoundToggle } from "../audio/SoundToggle"
import { ProfileLinks } from "../shared/ProfileLinks"
import { CarScene } from "./CarScene"
import { SimToggle } from "./SimToggle"

export function Hero({ audio }: { audio: BackgroundAudio }) {
  const [simView, setSimView] = useState(false)

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden">
      <CarScene simView={simView} />

      {/* Scrim that lets the car pass into shadow behind the name — unchanged. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-bg via-bg/55 to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-10 sm:px-12 sm:pb-20">
        <div className="mx-auto max-w-[1100px]">
          <p className="font-label animate-fade-up mb-3 text-[10px] tracking-[0.04em] text-text-dim uppercase sm:mb-4 sm:text-[13px] [animation-delay:0.1s]">
            Bachelor of Mathematics · University of Waterloo
          </p>
          <h1 className="font-signature animate-fade-up text-[clamp(64px,13vw,168px)] leading-[1.05] font-normal text-text [animation-delay:0.25s]">
            Matthew Scorziello
          </h1>
          {/* Links left, car controls right — the controls are desktop-only, so
              on a phone this collapses back to just the links. */}
          <div className="animate-fade-up mt-5 flex items-end justify-between gap-6 sm:mt-6 [animation-delay:0.4s]">
            <ProfileLinks className="pointer-events-auto min-w-0 flex-1" />
            <div className="flex shrink-0 items-center gap-6">
              <SimToggle simView={simView} onToggle={() => setSimView((on) => !on)} />
              <SoundToggle soundOn={audio.soundOn} onToggle={audio.toggle} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
