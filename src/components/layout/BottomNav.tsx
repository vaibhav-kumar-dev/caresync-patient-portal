import { useState } from 'react'
import { motion } from 'motion/react'
import { Ellipsis, RotateCcw } from 'lucide-react'
import type { Route } from '../../lib/router'
import { navigate } from '../../lib/router'
import { navItem, type NavItem } from './nav'
import { Modal } from '../ui/Modal'
import { cn } from '../../lib/cn'

const PRIMARY: Route[] = ['/', '/appointments', '/book', '/medications']
const MORE: Route[] = ['/vitals', '/records', '/messages']

interface Props {
  route: Route
  unread: number
  onReset: () => void
}

export function BottomNav({ route, unread, onReset }: Props) {
  const [moreOpen, setMoreOpen] = useState(false)
  const moreActive = MORE.includes(route)

  const tab = (item: NavItem) => {
    const active = item.route === route
    const Icon = item.icon
    const isBook = item.route === '/book'
    return (
      <a
        key={item.route}
        href={`#${item.route}`}
        aria-current={active ? 'page' : undefined}
        className="focus-ring relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold"
      >
        {isBook ? (
          <span className="-mt-6 grid size-13 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-600/30 ring-4 ring-[#f4f8fa] transition active:scale-95 dark:ring-ink-950">
            <Icon className="size-6" aria-hidden />
          </span>
        ) : (
          <span className="relative grid h-7 w-12 place-items-center">
            {active && (
              <motion.span layoutId="bottom-active" className="absolute inset-0 rounded-full bg-brand-100 dark:bg-brand-500/15" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
            )}
            <Icon className={cn('relative size-5', active ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400')} aria-hidden />
          </span>
        )}
        <span className={active ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'}>{item.short}</span>
      </a>
    )
  }

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/70 bg-white/70 px-2 backdrop-saturate-150 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden dark:border-white/5 dark:bg-ink-900/75"
      >
        <div className="mx-auto flex max-w-md items-end">
          {PRIMARY.slice(0, 2).map((r) => tab(navItem(r)))}
          {tab(navItem('/book'))}
          {tab(navItem('/medications'))}
          <button
            onClick={() => setMoreOpen(true)}
            aria-label="More sections"
            className="focus-ring relative flex flex-1 flex-col items-center gap-1 rounded-2xl py-1.5 text-[11px] font-semibold"
          >
            <span className="relative grid h-7 w-12 place-items-center">
              {moreActive && (
                <motion.span layoutId="bottom-active" className="absolute inset-0 rounded-full bg-brand-100 dark:bg-brand-500/15" />
              )}
              <Ellipsis className={cn('relative size-5', moreActive ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400')} aria-hidden />
              {unread > 0 && <span className="absolute top-0 right-2 size-2.5 rounded-full bg-coral-500 ring-2 ring-white dark:ring-ink-900" />}
            </span>
            <span className={moreActive ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400'}>More</span>
          </button>
        </div>
      </nav>
      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <div className="grid grid-cols-3 gap-3">
          {MORE.map((r) => {
            const item = navItem(r)
            const Icon = item.icon
            return (
              <button
                key={r}
                onClick={() => {
                  setMoreOpen(false)
                  navigate(r)
                }}
                className="focus-ring card flex flex-col items-center gap-2 p-4 text-sm font-semibold text-slate-700 active:scale-95 dark:text-slate-200"
              >
                <span className="relative grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                  <Icon className="size-5" aria-hidden />
                  {r === '/messages' && unread > 0 && (
                    <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-coral-500 px-1 text-[10px] font-bold text-white">{unread}</span>
                  )}
                </span>
                {item.short}
              </button>
            )
          })}
        </div>
        <button
          onClick={() => {
            setMoreOpen(false)
            onReset()
          }}
          className="focus-ring mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 dark:border-white/10 dark:text-slate-300"
        >
          <RotateCcw className="size-4" aria-hidden />
          Reset demo data
        </button>
      </Modal>
    </>
  )
}
