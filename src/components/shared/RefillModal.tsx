import { useState } from 'react'
import { Check, Pill } from 'lucide-react'
import { MEDICATIONS } from '../../data/seed'
import { daysLeft } from '../../lib/health'
import { useApp } from '../../store/AppStore'
import { useToast } from '../../store/Toasts'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { cn } from '../../lib/cn'

export function RefillModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { refillRequested, requestRefill } = useApp()
  const toast = useToast()
  const [picked, setPicked] = useState<string[]>([])
  const [error, setError] = useState('')

  const close = () => {
    setPicked([])
    setError('')
    onClose()
  }

  const submit = () => {
    if (!picked.length) {
      setError('Choose at least one medication to refill.')
      return
    }
    picked.forEach(requestRefill)
    toast({ title: 'Refill request saved', body: 'Demo only — no pharmacy is contacted.' })
    close()
  }

  return (
    <Modal open={open} onClose={close} title="Request a refill" description="Pick the medications you are running low on.">
      <fieldset>
        <legend className="sr-only">Medications</legend>
        <div className="space-y-2">
          {MEDICATIONS.map((m) => {
            const requested = refillRequested.includes(m.id)
            const checked = picked.includes(m.id)
            const left = daysLeft(m)
            return (
              <label
                key={m.id}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition',
                  checked ? 'border-brand-400 bg-brand-50/60 dark:border-brand-400/60 dark:bg-brand-500/10' : 'border-slate-200 hover:border-slate-300 dark:border-white/10',
                  requested && 'cursor-not-allowed opacity-60',
                )}
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  disabled={requested}
                  checked={checked}
                  onChange={(e) => {
                    setError('')
                    setPicked((p) => (e.target.checked ? [...p, m.id] : p.filter((x) => x !== m.id)))
                  }}
                />
                <span className="grid size-10 place-items-center rounded-xl" style={{ backgroundColor: `${m.color}1f`, color: m.color }}>
                  <Pill className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">{m.name}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">{m.dose}</span>
                </span>
                {requested ? (
                  <Badge tone="green">Requested</Badge>
                ) : left <= 7 ? (
                  <Badge tone="coral">{left} days left</Badge>
                ) : (
                  <Badge>{left} days left</Badge>
                )}
                <span
                  className={cn(
                    'grid size-6 place-items-center rounded-lg border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500',
                    checked ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-300 dark:border-white/20',
                  )}
                  aria-hidden
                >
                  {checked && <Check className="size-4" strokeWidth={3} />}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button onClick={submit}>Send refill request</Button>
      </div>
    </Modal>
  )
}
