import { cn } from '../../lib/cn'

/** Thin-line skeleton drawing: the loading placeholder and no-WebGL fallback for the 3D hero. */
export function SkeletonLineArt({ className }: { className?: string }) {
  const ribs = [0, 1, 2, 3, 4, 5]
  return (
    <svg viewBox="0 0 200 400" className={cn('text-brand-700 dark:text-brand-300', className)} aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="100" cy="38" rx="24" ry="28" />
      <circle cx="91" cy="40" r="5.5" />
      <circle cx="109" cy="40" r="5.5" />
      <path d="M80 50c2 12 10 20 20 20s18-8 20-20" />
      <path d="M100 70v150" strokeDasharray="3 3" />
      <path d="M76 86c16-6 32-6 48 0" />
      {ribs.map((i) => {
        const y = 92 + i * 13
        const w = 26 + Math.min(i, 3) * 4
        return (
          <g key={i}>
            <path d={`M98 ${y}c-${w * 0.7} -4 -${w} 8 -${w * 0.8} 18c4 6 12 6 18 4`} />
            <path d={`M102 ${y}c${w * 0.7} -4 ${w} 8 ${w * 0.8} 18c-4 6 -12 6 -18 4`} />
          </g>
        )
      })}
      <path d="M100 205c-18 0-30 10-32 22 8 8 22 10 32 4 10 6 24 4 32-4-2-12-14-22-32-22z" />
      <path d="M76 88l-10 66 -6 58" />
      <path d="M124 88l10 66 6 58" />
      <circle cx="66" cy="154" r="3" />
      <circle cx="134" cy="154" r="3" />
      <path d="M86 230l-6 80 -2 70" />
      <path d="M114 230l6 80 2 70" />
      <circle cx="80" cy="310" r="4" />
      <circle cx="120" cy="310" r="4" />
      <path d="M78 380h-12M122 380h12" />
    </svg>
  )
}
