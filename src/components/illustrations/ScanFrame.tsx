/** Thin corner brackets and readouts around the 3D viewer, like an imaging monitor. */
export function ScanFrame() {
  const corner = 'absolute size-5 border-brand-500/50 dark:border-brand-300/40'
  return (
    <div className="pointer-events-none absolute inset-4 z-10 text-[10px] font-semibold tracking-[0.16em] text-brand-700/70 uppercase dark:text-brand-200/60" aria-hidden>
      <span className={`${corner} top-0 left-0 rounded-tl-lg border-t border-l`} />
      <span className={`${corner} top-0 right-0 rounded-tr-lg border-t border-r`} />
      <span className={`${corner} bottom-0 left-0 rounded-bl-lg border-b border-l`} />
      <span className={`${corner} right-0 bottom-0 rounded-br-lg border-r border-b`} />
      <span className="absolute top-2 left-7">Body scan · live</span>
      <span className="absolute top-2 right-7 tabular-nums">Demo</span>
      <span className="absolute bottom-2 left-7">Illustrative · not a diagnosis</span>
    </div>
  )
}
