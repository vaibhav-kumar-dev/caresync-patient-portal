import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { EmptyArt } from '../illustrations/EmptyArt'

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center px-6 py-12 text-center"
    >
      <EmptyArt className="h-28 w-40" />
      <h3 className="mt-5 font-display text-2xl text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-xs text-sm text-slate-500 dark:text-slate-400">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  )
}
