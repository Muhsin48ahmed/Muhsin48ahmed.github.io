import { useEffect, useState } from 'react'
import { MoonIcon } from '@phosphor-icons/react/dist/csr/Moon'
import { SunIcon } from '@phosphor-icons/react/dist/csr/Sun'
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', hourCycle: 'h23' })
export function lightingAt(hour: number) {
  return hour < 6 || hour >= 19 ? 'night' : hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
}
type Mode = 'day' | 'night' | 'auto'
function preference(): Mode {
  try {
    const saved = localStorage.getItem('studio-theme')
    if (saved === 'day' || saved === 'night') return saved
  } catch {}
  return 'auto'
}
function apply(mode: Mode) {
  const phase = mode === 'auto' ? lightingAt(Number(clock.format(new Date()))) : mode
  const root = document.documentElement
  root.dataset.light = phase
  root.dataset.theme = phase === 'night' ? 'night' : 'day'
  root.dataset.auto = String(mode === 'auto')
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', phase === 'night' ? '#0b211f' : '#fcfaf4')
  window.dispatchEvent(new Event('studio-light'))
}
function choose(mode: Mode) {
  try {
    if (mode === 'auto') localStorage.removeItem('studio-theme')
    else localStorage.setItem('studio-theme', mode)
  } catch {}
  apply(mode)
}
function useLighting() {
  const [phase, set] = useState(document.documentElement.dataset.theme)
  const [auto, track] = useState(preference() === 'auto')
  useEffect(() => {
    function sync() {
      set(document.documentElement.dataset.theme)
      track(document.documentElement.dataset.auto === 'true')
    }
    window.addEventListener('studio-light', sync)
    sync()
    return () => window.removeEventListener('studio-light', sync)
  }, [])
  return { night: phase === 'night', auto }
}
export function ThemeSwitch() {
  const { night, auto } = useLighting()
  useEffect(() => {
    apply(preference())
  }, [])
  useEffect(() => {
    if (!auto) return
    const timer = setInterval(() => {
      if (document.documentElement.dataset.light !== lightingAt(Number(clock.format(new Date())))) apply('auto')
    }, 60000)
    return () => clearInterval(timer)
  }, [auto])
  const label = night ? 'Switch to day mode' : 'Switch to night mode'
  function toggle() {
    const change = () => choose(night ? 'day' : 'night')
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(change)
    else change()
  }
  return (
    <button className="theme-switch" title={label} aria-label={label} onClick={toggle}>
      {night ? <SunIcon size={20} /> : <MoonIcon size={19} />}
    </button>
  )
}
export function AutoLighting() {
  const { night, auto } = useLighting()
  return (
    <button
      className="auto-light"
      aria-pressed={auto}
      onClick={() => choose(auto ? (night ? 'night' : 'day') : 'auto')}
    >
      Nairobi lighting · {auto ? 'Auto' : 'Manual'}
    </button>
  )
}
