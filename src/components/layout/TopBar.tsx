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
    <header className="sticky top-0 z-30 border-b border-slate-200/60 bg-slate-50/80 backdrop-blur-xl dark:border-white/5 dark:bg-ink-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-10">
        <a href="#/" className="focus-ring flex items-center gap-2.5 rounded-xl lg:hidden">
          <Logo className="size-8" />
          <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">CareSync</span>
        </a>
        <p className="hidden text-sm font-semibold text-slate-500 lg:block dark:text-slate-400">
          {navItem(route).label}
        </p>
        <div className="ml-auto flex items-center gap-1">
          <IconButton label="Reset demo data" onClick={onReset} className="hidden sm:grid lg:hidden">
            <RotateCcw className="size-5" />
          </IconButton>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <span
            className="ml-1 grid size-9 place-items-center rounded-full bg-gradient-to-br from-coral-300 to-coral-500 text-sm font-bold text-white ring-2 ring-white dark:ring-ink-900"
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
