import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import type { Route } from '../../lib/router'
import { NAV } from './nav'
import { Logo } from '../illustrations/Logo'
import { cn } from '../../lib/cn'

interface Props {
  route: Route
  unread: number
  onReset: () => void
}

export function Sidebar({ route, unread, onReset }: Props) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-200/70 bg-white/70 px-4 py-6 backdrop-blur lg:flex dark:border-white/5 dark:bg-ink-900/60">
      <a href="#/" className="focus-ring flex items-center gap-3 rounded-xl px-2">
        <Logo className="size-9" />
        <span>
          <span className="block text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">CareSync</span>
          <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">Patient portal · demo</span>
        </span>
      </a>
      <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
        {NAV.map((item) => {
          const active = item.route === route
          const Icon = item.icon
          return (
            <a
              key={item.route}
              href={`#${item.route}`}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'focus-ring group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors',
                active ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-2xl bg-brand-50 dark:bg-brand-500/10"
                  transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                />
              )}
              <Icon className="relative size-[18px] transition-transform group-hover:scale-110" aria-hidden />
              <span className="relative">{item.label}</span>
              {item.route === '/messages' && unread > 0 && (
                <span className="relative ml-auto grid min-w-5 place-items-center rounded-full bg-coral-500 px-1.5 text-[11px] font-bold text-white">
                  {unread}
                </span>
              )}
            </a>
          )
        })}
      </nav>
      <div className="mt-auto space-y-3">
        <button
          onClick={onReset}
          className="focus-ring flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
        >
          <RotateCcw className="size-[18px]" aria-hidden />
          Reset demo data
        </button>
      </div>
    </aside>
  )
}
