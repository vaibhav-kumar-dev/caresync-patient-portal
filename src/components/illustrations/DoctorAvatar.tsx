import type { Doctor } from '../../data/types'
import { cn } from '../../lib/cn'

/** Friendly flat-style portrait drawn from simple shapes (no external images). */
export function DoctorAvatar({ doctor, className }: { doctor: Doctor; className?: string }) {
  const { skin, hair, coat, bg } = doctor.palette
  return (
    <svg viewBox="0 0 80 80" className={cn('shrink-0 rounded-2xl', className)} role="img" aria-label={`Illustration of ${doctor.name}`}>
      <rect width="80" height="80" rx="20" fill={bg} />
      <circle cx="64" cy="14" r="8" fill="#fff" opacity="0.45" />
      {doctor.hairStyle === 'long' && <path d="M22 40c0-14 8-24 18-24s18 10 18 24v22H22z" fill={hair} />}
      {/* shoulders + coat */}
      <path d="M14 80c0-14 11-22 26-22s26 8 26 22z" fill={coat} />
      <path d="M14 80c0-14 11-22 26-22s26 8 26 22" fill="none" stroke="#0f172a" strokeOpacity="0.08" />
      <path d="M33 59l7 10 7-10" fill="#0ea5b7" opacity="0.9" />
      <rect x="35" y="49" width="10" height="11" rx="4" fill={skin} />
      {/* stethoscope */}
      <path d="M30 62c0 8 4 11 10 11s10-3 10-11" fill="none" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      <circle cx="50" cy="73" r="2.4" fill="#f2675a" />
      {/* head */}
      <ellipse cx="40" cy="37" rx="13" ry="14.5" fill={skin} />
      {doctor.hairStyle === 'short' && <path d="M27 35c-1-11 6-17 13-17s15 5 13 17c-3-6-8-9-13-9s-10 3-13 9z" fill={hair} />}
      {doctor.hairStyle === 'long' && <path d="M27 36c0-11 6-16 13-16s13 5 13 16c-4-5-9-8-13-8s-9 3-13 8z" fill={hair} />}
      {doctor.hairStyle === 'bun' && (
        <>
          <circle cx="40" cy="17" r="6" fill={hair} />
          <path d="M27 36c0-11 6-16 13-16s13 5 13 16c-3-6-8-8-13-8s-10 2-13 8z" fill={hair} />
        </>
      )}
      {doctor.hairStyle === 'curly' && (
        <g fill={hair}>
          <circle cx="30" cy="28" r="6" />
          <circle cx="37" cy="23" r="6.5" />
          <circle cx="45" cy="23" r="6.5" />
          <circle cx="51" cy="29" r="6" />
          <circle cx="28" cy="34" r="4" />
          <circle cx="53" cy="35" r="4" />
        </g>
      )}
      {doctor.hairStyle === 'bald' && <path d="M28 31c2-7 7-10 12-10s10 3 12 10c-3-3-7-4-12-4s-9 1-12 4z" fill={hair} opacity="0.8" />}
      {/* face */}
      <circle cx="35" cy="38" r="1.6" fill="#1e293b" />
      <circle cx="45" cy="38" r="1.6" fill="#1e293b" />
      <path d="M36 44c2 2.2 6 2.2 8 0" fill="none" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="32" cy="42.5" r="2" fill="#f2675a" opacity="0.25" />
      <circle cx="48" cy="42.5" r="2" fill="#f2675a" opacity="0.25" />
    </svg>
  )
}
