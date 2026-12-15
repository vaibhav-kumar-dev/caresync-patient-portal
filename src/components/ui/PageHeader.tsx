import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { NAV } from '../layout/nav'
import { currentRoute } from '../../lib/router'

interface Props {
  title: string
  subtitle?: string
  actions?: ReactNode
  /** Optional decorative element shown beside the title (e.g. the 3D heart on Vitals). */
  visual?: ReactNode
}

export function PageHeader({ title, subtitle, actions, visual }: Props) {
  const route = currentRoute()
  const index = NAV.findIndex((n) => n.route === route)
  const label = NAV[index]?.label ?? title
  return (
    <motion.header
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="flex min-w-0 items-end gap-4">
        <div className="min-w-0">
          <p className="eyebrow flex items-center gap-3">
            <span className="tabular-nums">{String(Math.max(index, 0) + 1).padStart(2, '0')}</span>
            <span className="h-px w-8 bg-current opacity-40" aria-hidden />
            <span>{label}</span>
          </p>
          <h1 className="mt-3 font-display text-[2.75rem] leading-[0.95] tracking-[-0.01em] text-slate-900 sm:text-6xl dark:text-white">{title}</h1>
          {subtitle && <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
        {visual}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </motion.header>
  )
}
