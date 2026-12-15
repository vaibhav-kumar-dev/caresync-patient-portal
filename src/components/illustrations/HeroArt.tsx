import { motion } from 'motion/react'

/** Calm home-screen scene: a heart with a pulse line, leaves and soft clouds. */
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 160" className={className} aria-hidden>
      <defs>
        <linearGradient id="hero-heart" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffa699" />
          <stop offset="1" stopColor="#f2675a" />
        </linearGradient>
      </defs>
      <circle cx="120" cy="84" r="62" fill="#ffffff" opacity="0.14" />
      <circle cx="120" cy="84" r="44" fill="#ffffff" opacity="0.14" />
      <motion.g animate={{ x: [0, 6, 0] }} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M24 46a12 12 0 0 1 22-6 10 10 0 0 1 16 8H22a6 6 0 0 1 2-2z" fill="#ffffff" opacity="0.55" />
      </motion.g>
      <motion.g animate={{ x: [0, -8, 0] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M168 28a10 10 0 0 1 18-5 8 8 0 0 1 13 7h-34a5 5 0 0 1 3-2z" fill="#ffffff" opacity="0.5" />
      </motion.g>
      {/* leaves */}
      <path d="M58 140c-4-26 8-44 26-50-2 22-10 40-26 50z" fill="#5eead4" opacity="0.85" />
      <path d="M58 140c6-18 14-32 26-50" stroke="#0f766e" strokeWidth="2" fill="none" opacity="0.5" />
      <path d="M182 140c4-22-6-38-22-44 2 19 8 35 22 44z" fill="#99f6e4" opacity="0.8" />
      {/* heart */}
      <motion.g
        style={{ transformOrigin: '120px 88px' }}
        animate={{ scale: [1, 1.06, 1, 1.04, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M120 132s-46-26-46-58a24 24 0 0 1 46-10 24 24 0 0 1 46 10c0 32-46 58-46 58z" fill="url(#hero-heart)" />
        <path d="M92 60a14 14 0 0 1 12-8" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6" />
      </motion.g>
      <motion.path
        d="M78 92h22l7-14 10 26 8-18 5 6h20"
        fill="none"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.3 }}
      />
      <circle cx="40" cy="120" r="5" fill="#fff" opacity="0.5" />
      <circle cx="196" cy="70" r="4" fill="#fff" opacity="0.6" />
    </svg>
  )
}
