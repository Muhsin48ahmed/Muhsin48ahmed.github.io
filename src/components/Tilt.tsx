import { useState, useEffect } from 'react'
export function Tilt() {
  const [on, toggle] = useState(false)
  const [blocked, deny] = useState(false)
  useEffect(() => {
    if (!on) return
    const el = document.querySelector<HTMLElement>('#hero .art-stage')
    let start: { beta: number; gamma: number } | undefined
    const move = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null || !el) return
      start ??= { beta: e.beta, gamma: e.gamma }
      const limit = (n: number) => Math.max(-7, Math.min(7, n * 0.28))
      el.style.transform =
        'perspective(850px) rotateY(' + limit(e.gamma - start.gamma) + 'deg) rotateX(' + limit(start.beta - e.beta) + 'deg)'
    }
    window.addEventListener('deviceorientation', move)
    return () => {
      window.removeEventListener('deviceorientation', move)
      el?.style.removeProperty('transform')
    }
  }, [on])
  if (!window.DeviceOrientationEvent || !window.matchMedia?.('(pointer: coarse)').matches) return null
  return (
    <button
      className="motion-tilt"
      aria-pressed={on}
      disabled={blocked}
      onClick={async () => {
        const sensor = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<string>
        }
        try {
          if (!on && sensor.requestPermission && (await sensor.requestPermission()) !== 'granted')
            return deny(true)
          toggle(!on)
        } catch {
          deny(true)
        }
      }}
    >
      {blocked ? 'Tilt unavailable' : on ? 'Tilt off' : 'Tilt'}
    </button>
  )
}
