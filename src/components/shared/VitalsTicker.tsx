import { PulseLine } from '../illustrations/PulseLine'

/** A slow, monitor-style strip of the latest numbers. Purely decorative repetition is hidden from screen readers. */
export function VitalsTicker({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-4 pr-4 text-sm whitespace-nowrap text-slate-600 dark:text-slate-300">
          <span>{t}</span>
          <PulseLine className="h-4 w-14 text-brand-500/70 dark:text-brand-300/70" />
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-label="Latest numbers" className="card marquee-mask overflow-hidden py-3">
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  )
}
