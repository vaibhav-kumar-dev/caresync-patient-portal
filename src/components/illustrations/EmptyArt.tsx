export function EmptyArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 112" className={className} aria-hidden>
      <ellipse cx="80" cy="100" rx="58" ry="7" className="fill-slate-200 dark:fill-white/5" />
      <rect x="40" y="18" width="80" height="78" rx="16" className="fill-white stroke-slate-200 dark:fill-ink-850 dark:stroke-white/10" strokeWidth="2" />
      <rect x="62" y="10" width="36" height="16" rx="8" className="fill-brand-100 dark:fill-brand-500/20" />
      <rect x="54" y="40" width="52" height="6" rx="3" className="fill-slate-100 dark:fill-white/10" />
      <rect x="54" y="54" width="38" height="6" rx="3" className="fill-slate-100 dark:fill-white/10" />
      <rect x="54" y="68" width="44" height="6" rx="3" className="fill-slate-100 dark:fill-white/10" />
      <circle cx="122" cy="30" r="12" className="fill-coral-100 dark:fill-coral-500/20" />
      <path d="M117 30h10M122 25v10" className="stroke-coral-500" strokeWidth="3" strokeLinecap="round" />
      <circle cx="34" cy="76" r="7" className="fill-brand-200 dark:fill-brand-500/30" />
    </svg>
  )
}
