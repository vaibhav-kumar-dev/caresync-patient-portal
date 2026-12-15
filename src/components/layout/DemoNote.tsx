import { ShieldCheck } from 'lucide-react'
import { cn } from '../../lib/cn'

export function DemoNote({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-center gap-2.5 rounded-full border border-coral-200/70 bg-coral-50/70 px-3.5 py-2 text-xs leading-snug text-coral-800 backdrop-blur-md dark:border-coral-400/15 dark:bg-coral-500/[0.08] dark:text-coral-200',
        className,
      )}
    >
      <ShieldCheck className="size-4 shrink-0 text-coral-600 dark:text-coral-300" aria-hidden />
      <p>
        <strong className="font-semibold">Demo app — not medical advice.</strong>{' '}
        <span className="sm:hidden">Fictional data, kept in this browser only.</span>
        <span className="hidden sm:inline">All people, clinics and results are fictional. No real data is stored or sent; everything stays in this browser.</span>
      </p>
    </div>
  )
}
