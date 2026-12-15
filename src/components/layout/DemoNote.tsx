import { ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/cn'

export function DemoNote({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-center gap-2.5 rounded-2xl border border-coral-200/80 bg-coral-50 px-3.5 py-2.5 text-xs leading-snug text-coral-800 dark:border-coral-400/20 dark:bg-coral-500/10 dark:text-coral-200',
        className,
      )}
    >
      <ShieldCheck className="size-4 shrink-0 text-coral-600 dark:text-coral-300" aria-hidden />
      <p>
        <strong className="font-bold">Demo app — not medical advice.</strong> All people, clinics and results are fictional. No real data is stored or sent; everything stays in this browser.
      </p>
    </div>
  )
}
