import App from "./App"
import { useBackgroundAudio } from "./hooks/useBackgroundAudio"

/** Owns the audio so it lives above the page and starts muted on load. */
export function Root() {
  const audio = useBackgroundAudio("/audio/cavalleria-intermezzo.mp3")
  return <App audio={audio} />
}
