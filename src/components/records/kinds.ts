import { ClipboardList, FileHeart, FlaskConical, ScanLine, Upload, type LucideIcon } from 'lucide-react'
import type { RecordKind } from '../../data/types'

export const KIND_META: Record<RecordKind, { label: string; plural: string; icon: LucideIcon; tone: string }> = {
  lab: { label: 'Lab result', plural: 'Lab results', icon: FlaskConical, tone: 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' },
  prescription: { label: 'Prescription', plural: 'Prescriptions', icon: ClipboardList, tone: 'bg-coral-50 text-coral-700 dark:bg-coral-500/10 dark:text-coral-300' },
  imaging: { label: 'Imaging', plural: 'Imaging', icon: ScanLine, tone: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300' },
  visit: { label: 'Visit note', plural: 'Visit notes', icon: FileHeart, tone: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300' },
  upload: { label: 'Your upload', plural: 'Uploads', icon: Upload, tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300' },
}
