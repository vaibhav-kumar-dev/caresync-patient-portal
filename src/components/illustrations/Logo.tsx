import { useId } from 'react'

export function Logo({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id})`} />
      <path d="M32 47s-14-8.2-14-18.3A7.7 7.7 0 0 1 32 24a7.7 7.7 0 0 1 14 4.7C46 38.8 32 47 32 47z" fill="#fff" />
      <path d="M21 32h6l2.5-5 4 10 2.5-5H43" fill="none" stroke="#f2675a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
