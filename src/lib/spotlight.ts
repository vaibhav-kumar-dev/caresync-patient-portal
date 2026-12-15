import { useEffect } from 'react'

/**
 * Feeds the pointer position into `--mx` / `--my` on whichever `.card` is under a mouse,
 * which the card utility turns into a soft cursor-following highlight. One listener for the app.
 */
export function useSpotlight(): void {
  useEffect(() => {
    let last: HTMLElement | null = null
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const el = (e.target as Element | null)?.closest<HTMLElement>('.card') ?? null
      if (last && last !== el) {
        last.style.removeProperty('--mx')
        last.style.removeProperty('--my')
      }
      last = el
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${e.clientX - r.left}px`)
      el.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
}
