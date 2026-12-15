import { Download } from 'lucide-react'
import type { HealthRecord } from '../../data/types'
import { CLINIC, PATIENT, doctorById } from '../../data/clinic'
import { fmt } from '../../lib/date'
import { KIND_META } from './kinds'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { cn } from '../../lib/cn'

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Renders a demo report as an HTML document inside the preview drawer. */
export function RecordPreview({ record, onDownload }: { record: HealthRecord; onDownload: () => void }) {
  const doctor = record.doctorId ? doctorById(record.doctorId) : undefined
  const meta = KIND_META[record.kind]
  return (
    <div>
      <article className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-white/10 dark:bg-ink-850">
        <span className="pointer-events-none absolute top-10 -right-12 rotate-45 bg-coral-500/90 px-12 py-1 text-[10px] font-bold tracking-widest text-white uppercase" aria-hidden>
          Demo
        </span>
        <header className="flex items-start justify-between gap-4 border-b border-dashed border-slate-200 pb-4 dark:border-white/10">
          <div>
            <p className="text-xs font-bold tracking-wider text-brand-700 uppercase dark:text-brand-300">{CLINIC.name}</p>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{record.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{CLINIC.address}</p>
          </div>
        </header>
        <dl className="grid grid-cols-2 gap-3 py-4 text-xs">
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Patient</dt>
            <dd className="font-semibold text-slate-900 dark:text-white">
              {PATIENT.firstName} {PATIENT.lastName} · {PATIENT.id}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Date</dt>
            <dd className="font-semibold text-slate-900 dark:text-white">{fmt.long(new Date(record.date))}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">Type</dt>
            <dd className="font-semibold text-slate-900 dark:text-white">{meta.label}</dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-slate-400">{doctor ? 'Ordered by' : 'Source'}</dt>
            <dd className="font-semibold text-slate-900 dark:text-white">{doctor ? doctor.name : 'Uploaded by you'}</dd>
          </div>
        </dl>

        <p className="rounded-2xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-white/[0.04] dark:text-slate-200">{record.summary}</p>

        {record.rows && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[26rem] text-sm">
              <caption className="sr-only">Test results</caption>
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <th scope="col" className="py-2 pr-3 font-semibold">Test</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Result</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">Reference</th>
                  <th scope="col" className="py-2 font-semibold">Flag</th>
                </tr>
              </thead>
              <tbody>
                {record.rows.map((r) => (
                  <tr key={r.test} className="border-b border-slate-100 last:border-0 dark:border-white/5">
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-200">{r.test}</td>
                    <td className={cn('py-2.5 pr-3 font-bold tabular-nums', r.flag ? 'text-coral-700 dark:text-coral-300' : 'text-slate-900 dark:text-white')}>
                      {r.result} <span className="text-xs font-medium text-slate-400">{r.unit}</span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-500 tabular-nums dark:text-slate-400">{r.range}</td>
                    <td className="py-2.5">{r.flag ? <Badge tone="coral">{r.flag === 'high' ? 'High' : 'Low'}</Badge> : <span className="text-xs text-slate-400">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {record.fileSize !== undefined && (
          <div className="mt-4 grid place-items-center rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            File preview is not stored in this demo.
            {record.fileSize !== undefined && <span className="mt-1 text-xs">Original size: {formatSize(record.fileSize)}</span>}
          </div>
        )}

        {record.notes && (
          <ul className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
            {record.notes.map((n) => (
              <li key={n} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400" aria-hidden />
                {n}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-5 border-t border-dashed border-slate-200 pt-3 text-[11px] text-slate-400 dark:border-white/10">
          Fictional demo report generated by CareSync. Not a real medical record and not medical advice.
        </p>
      </article>
      <div className="mt-4 flex justify-end">
        <Button variant="secondary" onClick={onDownload} icon={<Download className="size-4" />}>
          Download PDF
        </Button>
      </div>
    </div>
  )
}
