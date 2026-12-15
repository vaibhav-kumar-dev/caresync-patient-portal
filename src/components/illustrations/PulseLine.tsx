import { motion } from 'motion/react'

/** A thin ECG trace that draws itself in a loop: the app's "medical line" motif. */
export function PulseLine({ className }: { className?: string }) {
  const d = 'M0 20h38l5-9 6 19 7-26 6 24 4-8h40l5-9 6 19 7-26 6 24 4-8h41'
  return (
    <svg viewBox="0 0 200 40" className={className} aria-hidden preserveAspectRatio="none">
      <path d={d} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0, pathOffset: 0 }}
        animate={{ pathLength: [0, 0.35, 0.35], pathOffset: [0, 0.65, 1] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
      />
    </svg>
  )
}
