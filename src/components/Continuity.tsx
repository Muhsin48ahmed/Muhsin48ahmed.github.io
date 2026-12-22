import { monogram } from '../world/monogram'
import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Nairobi',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
export function Skyline() {
  const [time, tick] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => tick(clock.format(new Date())), 10000)
    return () => clearInterval(timer)
  }, [])
  const hour = Number(time.slice(0, 2)) + Number(time.slice(3)) / 60
  const day = Math.max(0, Math.sin(((hour - 6) * Math.PI) / 12))
  const dawn = Math.max(0, 1 - Math.abs(hour - 6) / 1.25)
  const dusk = Math.max(0, 1 - Math.abs(hour - 18) / 1.6)
  return (
    <figure
      className="nairobi"
      style={{
        background:
          'linear-gradient(transparent,rgba(116,203,199,' +
          day * 0.35 +
          '),rgba(244,164,87,' +
          (0.08 + dusk * 0.55 + dawn * 0.36) +
          '))',
      }}
    >
      <figcaption>
        Nairobi · <time>{time}</time> EAT
      </figcaption>
      <svg viewBox="0 0 720 120" aria-hidden="true">
        <defs>
          <pattern id="woven" width="24" height="10" patternUnits="userSpaceOnUse">
            <path
              d="M0 5 6 0 12 5 6 10Z M12 5 18 0 24 5 18 10Z"
              stroke="currentColor"
              fill="none"
              strokeWidth=".7"
            />
          </pattern>
        </defs>
        <path
          d="M0 95Q35 71 85 78T145 67Q191 55 221 60T310 52L370 78H720V120H0Z"
          fill="currentColor"
          opacity=".09"
        />
        <rect y="110" width="720" height="10" fill="url(#woven)" />
        <circle
          cx={200 + (450 * ((hour + 6) % 12)) / 12}
          cy={76 - day * 54}
          r="10"
          fill={day ? '#ffcf81' : '#ece8d0'}
        />
        <g fill="currentColor">
          {Array.from({ length: 49 }, (_, i) => (
            <rect
              key={i}
              x={15 * i}
              y={90 + 17 * Math.cos(i * 5.3)}
              width={14}
              height={50}
              opacity={0.18 + (i % 4) * 0.08}
            />
          ))}
          <path d="M0 112H159V94H207V73H235V92H295V59H310V85H332V44H344V84H365V63H383V95H411V31H440V84H462V69H499V93H523V37L542 7L557 34V85H583V61H606V96H670V109H720V120H0Z" />
          <ellipse cx="425" cy="30" rx="24" ry="5" />
          <path
            d="M425 6v22M386 100q0-32-29-30m29 26q2-35 16-29"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
          <ellipse cx="379" cy="69" rx="36" ry="6" />
        </g>
        <path
          stroke="var(--sky-ink,#16352f)"
          d="M415 37v43m5-43v43m5-43v43m5-43v43m5-43v43M542 14l-5 64"
          strokeDasharray="3 2"
        />
        <path
          stroke="#ffd289"
          opacity={1 - day}
          strokeWidth="3"
          d="M332 53h12M413 44h24M413 66h24M530 50h19M530 58h19M585 73h19M212 83h16"
          strokeDasharray="2 4"
        />
      </svg>
    </figure>
  )
}

export function Continuity() {
  const mark = useRef<SVGSVGElement>(null)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    const el = mark.current,
      contact = document.querySelector<HTMLElement>('#contact')
    if (!el || !contact || reduced) return
    const sections = Array.from(document.querySelectorAll('main section[id]')).filter((s) =>
      ['hero', 'projects', 'about', 'journey', 'honours', 'contact'].includes(s.id),
    )
    const rings = el.querySelectorAll('ellipse')
    const autograph = contact.querySelector<SVGPathElement>('.autograph path[pathLength]')
    const ribbons = Array.from(contact.querySelectorAll<SVGPathElement>('.ribbon-sign path'))
    const length = autograph?.getTotalLength?.() ?? 0
    const samples = length
      ? ribbons.map((_, i) => [0, 1].map((k) => autograph!.getPointAtLength((length * (i + k)) / ribbons.length)))
      : []
    let lastFinish = -1
    let frame = 0
    function paint() {
      frame = 0
      const h = innerHeight
      const phase = sections
        .slice(1)
        .reduce((v, s) => v + Math.min(1, Math.max(0, 1 - s.getBoundingClientRect().top / h)), 0)
      const remaining = document.documentElement.scrollHeight - h - scrollY
      const finish = Math.min(
        1,
        Math.max(0, 1 - Math.min(remaining, contact!.getBoundingClientRect().top) / (0.66 * h)),
      )
      const target = contact!.querySelector('.autograph')?.getBoundingClientRect()
      const x = target && finish ? (target.left - innerWidth + 35) * finish : 0
      const y = target && finish ? (target.top + target.height / 2 - h * 0.5) * finish : 0
      el!.style.transform =
        'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + (phase * 100 + scrollY * 0.018) + 'deg)'
      el!.style.opacity = String(0.68 * (1 - finish ** 3))
      rings.forEach((ring, i) =>
        ring.setAttribute('transform', 'rotate(' + i * (10 + 9 * Math.sin(phase * 2)) + ' 24 24)'),
      )
      if (lastFinish === finish) return
      lastFinish = finish
      contact!.style.setProperty('--finish', String(finish))
      if (!samples.length) return
      const blend = Math.min(1, Math.max(0, (finish - 0.12) / 0.76))
      const f = blend * blend * (3 - 2 * blend)
      ribbons.forEach((line, i) => {
        const angle = (i / ribbons.length) * 2 * Math.PI,
          twist = angle * 1.5 + f * 2.4
        const centerX = 150 + Math.cos(angle) * (51 + Math.sin(twist) * 17)
        const centerY = 40 + Math.sin(angle) * 24
        const dx = Math.sin(twist) * 17,
          dy = Math.cos(twist) * 14
        const [a, b] = samples[i]!
        const mark = monogram(i / ribbons.length)
        const mix = (x: number, y: number, m: number) =>
          f < 0.42 ? x + ((m - x) * f) / 0.42 : m + (y - m) * Math.max(0, (f - 0.58) / 0.42)
        line.setAttribute(
          'd',
          'M' +
            mix(centerX - dx, a!.x, 150 + mark.x - 4 * Math.cos(mark.angle)) +
            ' ' +
            mix(centerY - dy, a!.y, 40 - mark.y + 4 * Math.sin(mark.angle)) +
            'L' +
            mix(centerX + dx, b!.x, 150 + mark.x + 4 * Math.cos(mark.angle)) +
            ' ' +
            mix(centerY + dy, b!.y, 40 - mark.y - 4 * Math.sin(mark.angle)),
        )
      })
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    queue()
    const observer = window.ResizeObserver && new ResizeObserver(queue)
    observer?.observe(document.body)
    window.addEventListener('resize', queue)
    window.addEventListener('scroll', queue, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', queue)
      window.removeEventListener('scroll', queue)
      contact.style.removeProperty('--finish')
    }
  }, [reduced])
  return reduced ? null : (
    <svg
      ref={mark}
      className="thread"
      aria-hidden="true"
      viewBox="0 0 48 48"
      stroke="currentColor"
      strokeWidth=".85"
      fill="none"
    >
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse key={i} cx="24" cy="24" rx="10" ry="21" />
      ))}
    </svg>
  )
}
