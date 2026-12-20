function MeshIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true" className="h-4 w-4">
      <path d="M2 11.5c2.2-3.6 5-5.4 12-5.5" strokeLinecap="round" />
      <path d="M2 8.2c2.4-2.6 5.3-3.8 12-3.9M2 14c2-3.8 5-6 12-6.1" strokeLinecap="round" opacity="0.55" />
    </svg>
  )
}

/**
 * Switches the car between its livery and a CFD-style pressure plot. Sits
 * beside the sound control and, like it, is hidden below `sm`.
 */
export function SimToggle({ simView, onToggle }: { simView: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={simView}
      aria-label={simView ? "Show the car's livery" : "Show the car as an airflow simulation"}
      className={`font-label pointer-events-auto hidden items-center gap-2 text-[11px] tracking-[0.04em] uppercase transition-colors sm:flex sm:text-[13px] ${
        simView ? "text-[#5ee0c8] hover:text-[#8ff0dc]" : "text-text-muted hover:text-text"
      }`}
    >
      <MeshIcon />
      {simView ? "Sim on" : "Sim off"}
    </button>
  )
}
