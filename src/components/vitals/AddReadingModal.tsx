import { useState } from 'react'
import type { VitalKind } from '../../data/types'
import { VITALS, VITAL_ORDER } from '../../data/vitals'
import { useApp } from '../../store/AppStore'
import { useToast } from '../../store/Toasts'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { cn } from '../../lib/cn'

function localInputValue(d: Date): string {
  const off = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - off).toISOString().slice(0, 16)
}

interface Props {
  open: boolean
  initialKind: VitalKind
  onClose: () => void
  onSaved: (kind: VitalKind) => void
}

export function AddReadingModal({ open, initialKind, onClose, onSaved }: Props) {
  const { addReading } = useApp()
  const toast = useToast()
  const [kind, setKind] = useState<VitalKind>(initialKind)
  const [value, setValue] = useState('')
  const [value2, setValue2] = useState('')
  const [when, setWhen] = useState(() => localInputValue(new Date()))
  const [submitted, setSubmitted] = useState(false)
  const [lastOpen, setLastOpen] = useState(open)

  if (open !== lastOpen) {
    setLastOpen(open)
    if (open) {
      setKind(initialKind)
      setValue('')
      setValue2('')
      setWhen(localInputValue(new Date()))
      setSubmitted(false)
    }
  }

  const meta = VITALS[kind]
  const check = (raw: string, min: number, max: number) => {
    if (raw.trim() === '') return 'Required'
    const n = Number(raw)
    if (Number.isNaN(n)) return 'Enter a number'
    if (n < min || n > max) return `Must be between ${min} and ${max}`
    return ''
  }
  const err1 = check(value, meta.min, meta.max)
  const err2 = kind === 'bp' ? check(value2, 20, 160) : ''
  const errWhen = !when ? 'Required' : new Date(when) > new Date() ? 'Cannot be in the future' : ''
  const valid = !err1 && !err2 && !errWhen

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!valid) return
    addReading({
      kind,
      date: new Date(when).toISOString(),
      value: Math.round(Number(value) * 10 ** meta.decimals) / 10 ** meta.decimals,
      value2: kind === 'bp' ? Math.round(Number(value2)) : undefined,
    })
    toast({ title: `${meta.label} reading saved`, body: 'Stored in this browser only.' })
    onSaved(kind)
    onClose()
  }

  const show = (err: string) => submitted && err

  return (
    <Modal open={open} onClose={onClose} title="Add a reading" description="Log a measurement from home. Demo only — not reviewed by anyone.">
      <form onSubmit={save} noValidate className="space-y-4">
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200" id="kind-label">
            Measurement
          </span>
          <div role="radiogroup" aria-labelledby="kind-label" className="flex flex-wrap gap-2">
            {VITAL_ORDER.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={kind === k}
                onClick={() => setKind(k)}
                className={cn(
                  'focus-ring rounded-xl border px-3 py-2 text-sm font-semibold transition-colors',
                  kind === k
                    ? 'border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-400 dark:bg-brand-500/10 dark:text-brand-200'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-300',
                )}
              >
                {VITALS[k].label}
              </button>
            ))}
          </div>
        </div>
        <div className={cn('grid gap-3', kind === 'bp' && 'grid-cols-2')}>
          <Field id="v1" label={kind === 'bp' ? 'Systolic (mmHg)' : `Value (${meta.unit})`} error={show(err1)} hint={kind === 'bp' ? 'Top number' : meta.hint}>
            <input id="v1" inputMode="decimal" data-autofocus value={value} onChange={(e) => setValue(e.target.value)} className={cn('field', show(err1) && 'border-rose-400')} aria-invalid={!!show(err1)} aria-describedby="v1-msg" placeholder={kind === 'bp' ? '120' : String(meta.normal[0])} />
          </Field>
          {kind === 'bp' && (
            <Field id="v2" label="Diastolic (mmHg)" error={show(err2)} hint="Bottom number">
              <input id="v2" inputMode="numeric" value={value2} onChange={(e) => setValue2(e.target.value)} className={cn('field', show(err2) && 'border-rose-400')} aria-invalid={!!show(err2)} aria-describedby="v2-msg" placeholder="80" />
            </Field>
          )}
        </div>
        <Field id="when" label="Date & time" error={show(errWhen)}>
          <input id="when" type="datetime-local" value={when} max={localInputValue(new Date())} onChange={(e) => setWhen(e.target.value)} className={cn('field', show(errWhen) && 'border-rose-400')} aria-invalid={!!show(errWhen)} aria-describedby="when-msg" />
        </Field>
        <p className="rounded-2xl bg-slate-50 p-3 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
          Typical range shown on charts: {meta.normal[0]}–{meta.normal[1]} {meta.unit}
          {meta.normal2 && ` (diastolic ${meta.normal2[0]}–${meta.normal2[1]})`}. Illustrative only, not medical guidance.
        </p>
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save reading</Button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string | false; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      {children}
      <p id={`${id}-msg`} className={cn('mt-1 text-xs', error ? 'font-medium text-rose-600 dark:text-rose-400' : 'text-slate-400')}>
        {error || hint || ' '}
      </p>
    </div>
  )
}
