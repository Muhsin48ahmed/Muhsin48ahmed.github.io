import { useEffect, useRef, useState } from 'react'

export function smooth(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

// The difference between the sticky frame and its track is the distance already travelled.
// A manual selection holds until the visitor moves back through the opposite end.
export function useDeskTransition(enabled: boolean, ready: boolean) {
  const track = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const manual = useRef<number | null>(null)
  const [progress, set] = useState(0)
  const schedule = useRef(() => {})
  function choose(film: boolean) {
    manual.current = Number(film)
    if (!enabled) set(Number(film))
    else schedule.current()
  }
  useEffect(() => {
    const wrapper = track.current,
      stage = frame.current
    if (!enabled || !ready || !wrapper || !stage) return
    let raf = 0,
      value = 0,
      previous = 0,
      last = 0
    function tick(now: number) {
      raf = 0
      const distance = wrapper!.offsetHeight - stage!.offsetHeight
      const offset = stage!.getBoundingClientRect().top - wrapper!.getBoundingClientRect().top
      const travel = distance > 0 ? Math.max(0, Math.min(1, offset / distance)) : 0
      if (
        (manual.current === 1 && travel < 0.05 && previous >= 0.05) ||
        (manual.current === 0 && travel > 0.95 && previous <= 0.95)
      )
        manual.current = null
      previous = travel
      const goal = manual.current ?? smooth(0.14, 0.8, travel)
      const ease = 1 - Math.exp(-Math.min(50, now - last) / (manual.current === null ? 82 : 166))
      last = now
      value += (goal - value) * ease
      if (Math.abs(goal - value) < 0.002) value = goal
      else raf = requestAnimationFrame(tick)
      set(value)
    }
    function wake() {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    schedule.current = wake
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(wake)
    observer?.observe(wrapper)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    wake()
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
    }
  }, [enabled, ready])
  return { track, frame, progress, choose }
}
