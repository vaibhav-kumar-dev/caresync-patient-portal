import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleCheck, FileUp, UploadCloud } from 'lucide-react'
import type { RecordKind } from '../../data/types'
import { useApp } from '../../store/AppStore'
import { useToast } from '../../store/Toasts'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { cn } from '../../lib/cn'

const MAX = 10 * 1024 * 1024
const OK_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

interface PickedFile {
  name: string
  size: number
}

export function UploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addRecord } = useApp()
  const toast = useToast()
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<PickedFile | null>(null)
  const [category, setCategory] = useState<RecordKind>('lab')
  const [error, setError] = useState('')
  const [progress, setProgress] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  function reset() {
    setFile(null)
    setError('')
    setProgress(null)
    setCategory('lab')
  }

  const finish = () => {
    if (!file) return
    addRecord({
      kind: category,
      title: file.name,
      date: new Date().toISOString(),
      summary: 'Uploaded by you. In this demo the file itself never leaves your browser; only its name and size are kept.',
      fileSize: file.size,
    })
    toast({ title: 'Upload complete', body: `${file.name} added to Records (demo).` })
    reset()
    onClose()
  }
  const finishRef = useRef(finish)
  finishRef.current = finish

  useEffect(() => {
    if (progress === null) return
    if (progress >= 100) {
      const done = window.setTimeout(() => finishRef.current(), 700)
      return () => window.clearTimeout(done)
    }
    const t = window.setTimeout(() => setProgress((p) => Math.min(100, (p ?? 0) + 6 + Math.random() * 14)), 160)
    return () => window.clearTimeout(t)
  }, [progress])

  const pick = (f: File | undefined) => {
    if (!f) return
    if (!OK_TYPES.includes(f.type)) return setError('Please choose a PDF, PNG or JPG file.')
    if (f.size > MAX) return setError('Files must be 10 MB or smaller.')
    setError('')
    setFile({ name: f.name, size: f.size })
  }

  const close = () => {
    if (progress !== null && progress < 100) return
    reset()
    onClose()
  }

  const uploading = progress !== null
  const pct = Math.round(progress ?? 0)

  return (
    <Modal open={open} onClose={close} title="Upload a report" description="Simulated upload: the file is never sent anywhere, only its name is kept in this browser.">
      <AnimatePresence mode="wait" initial={false}>
        {!uploading ? (
          <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                pick(e.dataTransfer.files[0])
              }}
              className={cn(
                'flex flex-col items-center rounded-3xl border-2 border-dashed px-6 py-8 text-center transition-colors',
                dragging ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-slate-200 dark:border-white/10',
              )}
            >
              <motion.span animate={{ y: dragging ? -6 : 0 }} className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
                <UploadCloud className="size-7" aria-hidden />
              </motion.span>
              {file ? (
                <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                  <FileUp className="mr-1 inline size-4 text-brand-600" aria-hidden />
                  {file.name}
                </p>
              ) : (
                <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold">Drag a file here</span> or choose one
                </p>
              )}
              <p className="mt-1 text-xs text-slate-400">PDF, PNG or JPG · up to 10 MB</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
                  Choose file
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setError(''); setFile({ name: 'sample-thyroid-panel.pdf', size: 248_000 }) }}>
                  Use a sample file
                </Button>
              </div>
              <input ref={input} type="file" accept=".pdf,.png,.jpg,.jpeg" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => pick(e.target.files?.[0])} />
            </div>
            {error && (
              <p role="alert" className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}
            <label htmlFor="cat" className="mt-5 mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Category
            </label>
            <select id="cat" value={category} onChange={(e) => setCategory(e.target.value as RecordKind)} className="field">
              <option value="lab">Lab report</option>
              <option value="imaging">Imaging report</option>
              <option value="prescription">Prescription</option>
            <option value="upload">Other document</option>
            </select>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={close}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (!file) return setError('Choose a file or use the sample file first.')
                  setProgress(0)
                }}
              >
                Upload
              </Button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="progress" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="py-4">
            <div className="flex items-center gap-3">
              <span className={cn('grid size-11 place-items-center rounded-2xl transition-colors', pct >= 100 ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300')}>
                {pct >= 100 ? <CircleCheck className="size-6" aria-hidden /> : <FileUp className="size-6" aria-hidden />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{file?.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
                  {pct >= 100 ? 'Upload complete' : `Uploading… ${pct}%`}
                </p>
              </div>
            </div>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
              <motion.div
                className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-brand-400 to-teal-500"
                animate={{ width: `${pct}%` }}
                transition={{ ease: 'easeOut', duration: 0.25 }}
              >
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  )
}
