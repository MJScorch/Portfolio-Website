import { RevealOnScroll } from "../shared/RevealOnScroll"
import { Section } from "../shared/Section"
import { FilmShelf } from "./FilmShelf"

export function Writing() {
  return (
    <Section id="writing" index={2} title="Writing">
      <RevealOnScroll>
        <FilmShelf />
      </RevealOnScroll>
    </Section>
  )
}
