export function Footer() {
  return (
    <footer className="border-t border-line py-10">
      <div className="mx-auto flex max-w-[860px] flex-col gap-4 px-8 text-[13px] text-text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span>© 2026 Matthew Scorziello · University of Waterloo</span>
          {/* Attribution required by the model and recording licences. */}
          <span>
            3D model:{" "}
            <a
              href="https://sketchfab.com/3d-models/2006-ferrari-f2006-03caa91b72504f9c975b12c1944ebeb2"
              target="_blank"
              rel="noopener"
              className="underline decoration-line underline-offset-2 transition-colors hover:text-text"
            >
              “2006 Ferrari F2006”
            </a>{" "}
            by Dave Love,{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener license"
              className="underline decoration-line underline-offset-2 transition-colors hover:text-text"
            >
              CC BY 4.0
            </a>
            , textures repaired and materials adjusted
          </span>
          <span>
            Music: Cavalleria Rusticana Intermezzo, Harid Conservatory Philharmonia / Arthur Weisberg, CC BY-NC-ND 4.0
          </span>
        </div>
        <a
          href="https://www.biblegateway.com/passage/?search=Matthew%205%3A14-16&version=DRA"
          target="_blank"
          rel="noopener"
          className="shrink-0 transition-colors hover:text-text"
        >
          Matthew 5:14-16
        </a>
      </div>
    </footer>
  )
}
