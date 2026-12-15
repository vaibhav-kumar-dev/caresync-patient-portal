import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { uid } from '../lib/random'

type Tone = 'success' | 'info' | 'warning'
interface Toast {
  id: string
  title: string
  body?: string
  tone: Tone
}

const Ctx = createContext<(t: Omit<Toast, 'id' | 'tone'> & { tone?: Tone }) => void>(() => {})

const ICONS = { success: CircleCheck, info: Info, warning: TriangleAlert }
const TONES = {
  success: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400',
  info: 'text-brand-600 bg-brand-50 dark:bg-brand-500/10 dark:text-brand-300',
  warning: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const dismiss = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const push = useCallback(
    (t: Omit<Toast, 'id' | 'tone'> & { tone?: Tone }) => {
      const toast: Toast = { tone: 'success', ...t, id: uid('toast') }
      setToasts((list) => [...list.slice(-2), toast])
      window.setTimeout(() => dismiss(toast.id), 3800)
    },
    [dismiss],
  )

  return (
    <Ctx.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:right-6 lg:left-auto lg:items-end"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const Icon = ICONS[t.tone]
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="card pointer-events-auto flex w-full max-w-sm items-start gap-3 p-3.5 pr-2 shadow-xl dark:bg-ink-850"
                role="status"
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${TONES[t.tone]}`}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.title}</p>
                  {t.body && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t.body}</p>}
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="focus-ring rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/5"
                >
                  <X className="size-4" />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  return useContext(Ctx)
}
