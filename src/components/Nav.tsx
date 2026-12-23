import { useLayoutEffect, useRef, useState } from 'react'
import { ListIcon } from '@phosphor-icons/react/dist/csr/List'
import { XIcon } from '@phosphor-icons/react/dist/csr/X'
import { GlobeIcon } from '@phosphor-icons/react/dist/csr/Globe'
import { portfolio } from '../content/portfolio'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { SECTIONS, sectionForStop } from '../content/sections'
import { getViewMode } from '../content/viewMode'
import { useWorld } from '../world/store'
import { Guide } from './Guide'
import { ThemeSwitch } from './Lighting'
import { SoundToggle } from './SoundToggle'
import { ViewSwitch } from './ViewSwitch'

export function Nav({ name, journeyCount }: { name: string; journeyCount: number }) {
  const active = useWorld((s) => sectionForStop(s.activeStop, journeyCount))
  const header = useRef<HTMLElement>(null)
  const links = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const projectOpen = useWorld((s) => s.focusedProject !== null)
  useLayoutEffect(() => {
    const bar = header.current
    if (!bar || open || projectOpen || getViewMode() === 'classic') return
    let anchor = scrollY
    let touch = false
    const start = () => {
      anchor = scrollY
      touch = true
    }
    const scroll = () => {
      const delta = scrollY - anchor
      if (scrollY < 140 || delta < -10) {
        bar.removeAttribute('data-away')
        anchor = scrollY
      } else if (touch && delta > 44 && !document.querySelector('dialog[open]')) {
        bar.setAttribute('data-away', '')
        anchor = scrollY
      }
    }
    const end = () => {
      touch = false
    }
    window.addEventListener('touchstart', start, { passive: true })
    window.addEventListener('touchend', end)
    window.addEventListener('touchcancel', end)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      bar.removeAttribute('data-away')
      window.removeEventListener('touchstart', start)
      window.removeEventListener('touchend', end)
      window.removeEventListener('touchcancel', end)
      window.removeEventListener('scroll', scroll)
    }
  }, [open, projectOpen])
  useLayoutEffect(() => {
    const list = links.current
    if (!list || getViewMode() === 'classic') return
    function magnet(link: HTMLElement | null, offset = 0) {
      if (!link?.offsetWidth) link = null
      list!.style.setProperty('--indicator', (link ? link.offsetLeft + offset - 12 : 0) + 'px')
      list!.style.setProperty('--span', (link ? link.offsetWidth + 24 : 0) + 'px')
    }
    const home = () => magnet(list.querySelector('a[aria-current]'))
    const move = (event: PointerEvent) => {
      const link = (event.target as Element).closest('a')
      if (!link) return home()
      const b = link.getBoundingClientRect()
      magnet(link, (event.clientX - b.left - b.width / 2) * 0.16)
    }
    home()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(home)
    observer?.observe(list)
    list.addEventListener('pointermove', move)
    list.addEventListener('pointerleave', home)
    return () => {
      observer?.disconnect()
      list.removeEventListener('pointermove', move)
      list.removeEventListener('pointerleave', home)
    }
  }, [active])
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header ref={header} className="site-header" inert={projectOpen} data-home={active === 'hero'}>
      <nav
        aria-label="Main"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') {
            const box = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--glint', ((e.clientX - box.left) / box.width) * 100 + '%')
          }
        }}
        onPointerLeave={(e) => e.currentTarget.style.removeProperty('--glint')}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            setOpen(false)
            toggle.current?.focus()
          }
        }}
      >
        {getViewMode() !== 'classic' && (
          <svg aria-hidden="true" className="glass-map" width="0" height="0">
            <filter id="liquid-glass" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency=".009 .05" numOctaves="1" result="ripples" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="ripples"
                scale="6"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </svg>
        )}
        <a className="hero-brand" href="#hero" onClick={() => setOpen(false)}>
          <GlobeIcon size={22} aria-hidden="true" />
          <span className="sr-only">
            {initials} — {name}, back to top
          </span>
          {portfolio.profile.location}
        </a>
        <button
          ref={toggle}
          className="menu-toggle"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="main-links"
          onClick={() => setOpen(!open)}
        >
          {open ? <XIcon size={28} /> : <ListIcon size={28} />}
        </button>
        <ul ref={links} id="main-links" data-open={open}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setOpen(false)}
                aria-label={label}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="nav-actions">
          {getViewMode() === 'classic' ? (
            <ViewSwitch />
          ) : (
            <>
              <Guide />
              <ThemeSwitch />
              <SoundToggle />
            </>
          )}
          <a
            href="#contact"
            className="talk"
            aria-current={active === 'contact' ? 'location' : undefined}
            onClick={() => setOpen(false)}
          >
            Get in touch <ArrowUpRightIcon size={18} />
          </a>
        </div>
        {getViewMode() !== 'classic' && <span className="reading" aria-hidden="true" />}
      </nav>
    </header>
  )
}
