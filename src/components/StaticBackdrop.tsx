/** Shown instead of the 3D world when WebGL is unavailable or the scene crashes. */
export function StaticBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 bg-ink"
    />
  )
}
