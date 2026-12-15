import { RotateCcw } from 'lucide-react'
import type { Route } from '../../lib/router'
import type { Theme } from '../../lib/theme'
import { PATIENT } from '../../data/clinic'
import { Logo } from '../illustrations/Logo'
import { ThemeToggle } from './ThemeToggle'
import { IconButton } from '../ui/IconButton'
import { navItem } from './nav'

interface Props {
  route: Route
  theme: Theme
  onToggleTheme: () => void
  onReset: () => void
}

export function TopBar({ route, theme, onToggleTheme, onReset }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-[#f4f8fa]/70 backdrop-blur-xl backdrop-saturate-150 dark:border-white/5 dark:bg-ink-950/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="#/" className="focus-ring flex items-center gap-2.5 rounded-xl lg:hidden">
          <Logo className="size-8" />
          <span className="font-display text-2xl leading-none text-slate-900 dark:text-white">
            Care<em className="text-brand-600 dark:text-brand-300">Sync</em>
          </span>
        </a>
        <p className="hidden items-center gap-2 text-sm text-slate-500 lg:flex dark:text-slate-400">
          <span>Portal</span>
          <span aria-hidden className="text-slate-300 dark:text-slate-600">/</span>
          <span className="font-display text-xl text-slate-900 italic dark:text-white">{navItem(route).label}</span>
        </p>
        <p className="ml-6 hidden items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-700 xl:flex dark:border-emerald-400/15 dark:bg-emerald-500/10 dark:text-emerald-300">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          Care team online
        </p>
        <div className="ml-auto flex items-center gap-1">
          <IconButton label="Reset demo data" onClick={onReset} className="hidden sm:grid lg:hidden">
            <RotateCcw className="size-5" />
          </IconButton>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <span
            className="ml-1 grid size-9 place-items-center rounded-full bg-gradient-to-br from-coral-300 to-coral-500 text-sm font-semibold text-white ring-2 ring-white/90 shadow-md shadow-coral-500/20 dark:ring-ink-900"
            aria-label={`Signed in as ${PATIENT.firstName} ${PATIENT.lastName} (demo patient)`}
            role="img"
          >
            {PATIENT.firstName[0]}
            {PATIENT.lastName[0]}
          </span>
        </div>
      </div>
    </header>
  )
}
