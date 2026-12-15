import { motion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import type { Route } from '../../lib/router'
import { NAV } from './nav'
import { Logo } from '../illustrations/Logo'
import { PulseLine } from '../illustrations/PulseLine'
import { cn } from '../../lib/cn'

interface Props {
  route: Route
  unread: number
  onReset: () => void
}

export function Sidebar({ route, unread, onReset }: Props) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-[17rem] shrink-0 p-3 lg:block">
      <div className="card flex h-full flex-col px-4 py-6">
        <a href="#/" className="focus-ring flex items-center gap-3 rounded-xl px-2">
          <Logo className="size-9" />
          <span>
            <span className="block font-display text-[1.7rem] leading-none text-slate-900 dark:text-white">
              Care<em className="text-brand-600 dark:text-brand-300">Sync</em>
            </span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase dark:text-slate-400">Patient portal · demo</span>
          </span>
        </a>
        <nav aria-label="Main" className="mt-9 flex flex-col gap-0.5">
          {NAV.map((item, i) => {
            const active = item.route === route
            const Icon = item.icon
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'focus-ring group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active ? 'text-brand-800 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-2xl border border-brand-200/70 bg-gradient-to-r from-brand-100/80 to-white/40 shadow-[0_8px_20px_-12px_rgba(14,165,183,0.6)] dark:border-brand-400/20 dark:from-brand-500/20 dark:to-transparent"
                    transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                  />
                )}
                <span className={cn('relative w-5 text-[10px] font-semibold tabular-nums', active ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400 dark:text-slate-500')}>
                  {String(i + 1).padStart(2, '0')}
                </span>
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
        <div className="mt-auto space-y-4">
          <div className="rounded-2xl border border-brand-200/50 bg-brand-50/50 p-3 dark:border-white/5 dark:bg-white/[0.03]">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-brand-700 uppercase dark:text-brand-300">Sync status</p>
            <PulseLine className="mt-1 h-8 w-full text-brand-500 dark:text-brand-300" />
            <p className="text-xs text-slate-500 dark:text-slate-400">Saved in this browser</p>
          </div>
          <button
            onClick={onReset}
            className="focus-ring flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:bg-white/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
          >
            <RotateCcw className="size-[18px]" aria-hidden />
            Reset demo data
          </button>
        </div>
      </div>
    </aside>
  )
}
