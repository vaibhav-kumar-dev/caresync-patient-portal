import { motion } from 'motion/react'

const DOTS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2
  return { x: Math.cos(angle) * 78, y: Math.sin(angle) * 78, color: i % 3 === 0 ? '#f2675a' : i % 3 === 1 ? '#0ea5b7' : '#5eead4' }
})

/** Animated check mark with a ring and a small burst of dots. */
export function SuccessBurst() {
  return (
    <div className="relative grid size-40 place-items-center" aria-hidden>
      {DOTS.map((d, i) => (
        <motion.span
          key={i}
          className="absolute size-2.5 rounded-full"
          style={{ backgroundColor: d.color }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
          animate={{ x: d.x, y: d.y, opacity: [0, 1, 0], scale: [0.4, 1, 0.6] }}
          transition={{ duration: 1.1, delay: 0.35, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className="absolute size-28 rounded-full bg-brand-100 dark:bg-brand-500/20"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
      />
      <svg viewBox="0 0 80 80" className="relative size-24">
        <g transform="rotate(-90 40 40)">
          <motion.circle
            cx="40" cy="40" r="30" fill="none" stroke="#0ea5b7" strokeWidth="5" strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, ease: 'easeInOut', delay: 0.1 }}
          />
        </g>
        <motion.path
          d="M27 41l9 9 18-19" fill="none" stroke="#0ea5b7" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut', delay: 0.55 }}
        />
      </svg>
    </div>
  )
}
