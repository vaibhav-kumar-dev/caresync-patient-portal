export const DAY_MS = 86_400_000

export function startOfDay(d: Date): Date {
  const c = new Date(d)
  c.setHours(0, 0, 0, 0)
  return c
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d)
  c.setDate(c.getDate() + n)
  return c
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

/** Local YYYY-MM-DD key (not UTC) so a day never shifts across time zones. */
export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function fromDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Combine a YYYY-MM-DD key and an HH:MM time into an ISO timestamp. */
export function combine(key: string, time: string): string {
  const d = fromDayKey(key)
  const [h, min] = time.split(':').map(Number)
  d.setHours(h, min, 0, 0)
  return d.toISOString()
}

export const fmt = {
  weekday: (d: Date) => d.toLocaleDateString(undefined, { weekday: 'long' }),
  short: (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
  medium: (d: Date) => d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
  long: (d: Date) => d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
  monthYear: (d: Date) => d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
  time: (d: Date) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
}

/** Format an HH:MM slot in the user's locale clock (12h or 24h). */
export function formatSlot(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return fmt.time(d)
}

export function relativeDay(d: Date, now = new Date()): string {
  const diff = Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / DAY_MS)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1 && diff < 7) return `In ${diff} days`
  if (diff < -1 && diff > -7) return `${-diff} days ago`
  return fmt.short(d)
}
