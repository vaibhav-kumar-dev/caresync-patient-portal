/** Fixed decorative layers behind the whole app (aurora wash, grid, grain). */
export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <div className="backdrop__aurora" />
      <div className="backdrop__grid" />
      <div className="backdrop__grain" />
    </div>
  )
}
