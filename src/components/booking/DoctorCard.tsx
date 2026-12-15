import { motion } from 'motion/react'
import { Briefcase, CalendarClock, Languages, Star, Video } from 'lucide-react'
import type { Doctor } from '../../data/types'
import { nextAvailable } from '../../data/availability'
import { relativeDay } from '../../lib/date'
import { DoctorAvatar } from '../illustrations/DoctorAvatar'
import { Badge } from '../ui/Badge'
import { cn } from '../../lib/cn'

export function DoctorCard({ doctor, selected, onSelect }: { doctor: Doctor; selected: boolean; onSelect: () => void }) {
  const next = nextAvailable(doctor)
  return (
    <motion.button
      type="button"
      layout
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        'focus-ring card flex w-full flex-col gap-4 p-4 text-left transition-shadow hover:shadow-lg sm:p-5',
        selected && 'ring-2 ring-brand-500 dark:ring-brand-400',
      )}
    >
      <div className="flex items-start gap-4">
        <DoctorAvatar doctor={doctor} className="size-16" />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-slate-900 dark:text-white">{doctor.name}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{doctor.title}</p>
          <p className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-slate-800 dark:text-slate-100">
            <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
            {doctor.rating.toFixed(1)}
            <span className="font-normal text-slate-500 dark:text-slate-400">({doctor.reviews} demo reviews)</span>
          </p>
        </div>
      </div>
      <dl className="grid gap-2 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <Briefcase className="size-3.5 text-slate-400" aria-hidden />
          <dt className="sr-only">Experience</dt>
          <dd>{doctor.experience} years experience</dd>
        </div>
        <div className="flex items-center gap-2">
          <Languages className="size-3.5 text-slate-400" aria-hidden />
          <dt className="sr-only">Languages</dt>
          <dd>{doctor.languages.join(', ')}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-white/5">
        <Badge tone="brand">
          <CalendarClock className="size-3" aria-hidden />
          {next ? `Next: ${relativeDay(next)}` : 'No openings'}
        </Badge>
        {doctor.video && (
          <Badge tone="coral">
            <Video className="size-3" aria-hidden /> Video visits
          </Badge>
        )}
      </div>
    </motion.button>
  )
}
