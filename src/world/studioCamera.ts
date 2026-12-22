/** A common camera path for DOM surfaces and independent WebGL renderers.
 * Positive on approach, zero at centre, negative on departure. */
export function studioCamera(bounds: Pick<DOMRect, 'top' | 'height'>, still = false) {
  const distance = still ? 0 : (2 * bounds.top + bounds.height - innerHeight) / (innerHeight + bounds.height)
  const travel = Math.max(-1, Math.min(1, distance))
  const pitch = travel * Math.abs(travel)
  return { travel, pitch, zoom: 1 - 0.17 * travel ** 2 }
}
