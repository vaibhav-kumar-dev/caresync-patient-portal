import { AnimatePresence, motion } from 'motion/react'
import { useNow } from '../../lib/useNow'

function Unit({ value, label }: { value: number; label: string }) {
  const text = String(value).padStart(2, '0')
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white/10 px-2.5 py-2 ring-1 ring-white/10 backdrop-blur-sm sm:px-3.5">
      <span className="relative h-8 overflow-hidden font-display text-3xl leading-8 tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="block"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="mt-0.5 text-[10px] font-semibold tracking-wider uppercase opacity-80">{label}</span>
    </div>
  )
}

export function Countdown({ to }: { to: string }) {
  const now = useNow(1000)
  const ms = Math.max(0, new Date(to).getTime() - now.getTime())
  const s = Math.floor(ms / 1000)
  return (
    <div className="flex gap-2" role="timer" aria-label="Time until appointment">
      <Unit value={Math.floor(s / 86400)} label="days" />
      <Unit value={Math.floor((s % 86400) / 3600)} label="hrs" />
      <Unit value={Math.floor((s % 3600) / 60)} label="min" />
      <Unit value={s % 60} label="sec" />
    </div>
  )
}
