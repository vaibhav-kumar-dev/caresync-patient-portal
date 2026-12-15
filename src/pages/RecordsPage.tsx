import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, Search, Upload } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { useToast } from '../store/Toasts'
import { doctorById } from '../data/clinic'
import type { HealthRecord, RecordKind } from '../data/types'
import { fmt } from '../lib/date'
import { PageHeader } from '../components/ui/PageHeader'
import { Segmented } from '../components/ui/Segmented'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { EmptyState } from '../components/ui/EmptyState'
import { KIND_META } from '../components/records/kinds'
import { RecordPreview } from '../components/records/RecordPreview'
import { UploadModal } from '../components/records/UploadModal'

type Filter = 'all' | RecordKind
const FILTERS: Filter[] = ['all', 'lab', 'prescription', 'imaging', 'visit', 'upload']

export function RecordsPage() {
  const { records } = useApp()
  const toast = useToast()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState<HealthRecord | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), 550)
    if (sessionStorage.getItem('caresync:intent') === 'upload') {
      sessionStorage.removeItem('caresync:intent')
      setUploading(true)
    }
    return () => window.clearTimeout(t)
  }, [])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: records.length }
    for (const r of records) c[r.kind] = (c[r.kind] ?? 0) + 1
    return c
  }, [records])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return records
      .filter((r) => filter === 'all' || r.kind === filter)
      .filter((r) => !q || `${r.title} ${r.summary} ${doctorById(r.doctorId ?? '')?.name ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [records, filter, query])

  return (
    <div>
      <PageHeader
        title="Records"
        subtitle="Lab results, prescriptions and visit notes. Fictional reports for demo use."
        actions={
          <Button onClick={() => setUploading(true)} icon={<Upload className="size-4" />}>
            Upload report
          </Button>
        }
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented
          label="Record type"
          size="sm"
          value={filter}
          onChange={setFilter}
          options={FILTERS.filter((f) => f === 'all' || counts[f]).map((f) => ({
            value: f,
            label: f === 'all' ? 'All' : KIND_META[f].plural,
            count: counts[f] ?? 0,
          }))}
        />
        <label className="relative block md:w-64">
          <span className="sr-only">Search records</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records" className="field py-2.5 pl-10" type="search" />
        </label>
      </div>

      <div className="card mt-4 overflow-hidden">
        {loading ? (
          <ul aria-label="Loading records" className="divide-y divide-slate-100 dark:divide-white/5">
            {Array.from({ length: 5 }, (_, i) => (
              <li key={i} className="flex items-center gap-4 p-4 sm:px-6">
                <div className="skeleton size-11 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3.5 w-1/2 rounded-full" />
                  <div className="skeleton h-3 w-3/4 rounded-full" />
                </div>
              </li>
            ))}
          </ul>
        ) : list.length === 0 ? (
          <EmptyState title="No records match" body="Try another filter or search term, or upload a report." action={<Button variant="secondary" onClick={() => { setFilter('all'); setQuery('') }}>Clear filters</Button>} />
        ) : (
          <motion.ul layout className="divide-y divide-slate-100 dark:divide-white/5">
            <AnimatePresence initial={true} mode="popLayout">
              {list.map((r, i) => {
                const meta = KIND_META[r.kind]
                const Icon = meta.icon
                const doctor = r.doctorId ? doctorById(r.doctorId) : undefined
                const flagged = r.rows?.filter((x) => x.flag).length ?? 0
                return (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 8) * 0.04 } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  >
                    <button onClick={() => setOpen(r)} className="focus-ring group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-slate-50 sm:px-6 dark:hover:bg-white/[0.03]">
                      <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${meta.tone}`}>
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="truncate font-bold text-slate-900 dark:text-white">{r.title}</span>
                          {flagged > 0 && <Badge tone="coral">{flagged} flagged</Badge>}
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-slate-500 dark:text-slate-400">{r.summary}</span>
                        <span className="mt-1 block text-xs text-slate-400">
                          {fmt.medium(new Date(r.date))} · {meta.label}
                          {doctor && ` · ${doctor.name}`}
                        </span>
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-1 dark:text-slate-600" aria-hidden />
                    </button>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} description={open ? `${KIND_META[open.kind].label} · ${fmt.medium(new Date(open.date))}` : undefined} variant="right">
        {open && <RecordPreview record={open} onDownload={() => toast({ title: 'Download not available in the demo', body: 'Reports are rendered on screen only.', tone: 'info' })} />}
      </Modal>

      <UploadModal open={uploading} onClose={() => setUploading(false)} />
    </div>
  )
}
