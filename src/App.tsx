import { useEffect } from 'react'
import { useSoundEvents } from './audio/useSoundEvents'
import { About, Recognition } from './components/About'
import { Opening } from './components/Studio'
import { Contact } from './components/Contact'
import { Hero } from './components/Hero'
import { Journey } from './components/Journey'
import { Nav } from './components/Nav'
import { ProjectModal } from './components/ProjectModal'
import { Projects } from './components/Projects'
import { ScreeningRoom } from './components/ScreeningRoom'
import { portfolio } from './content/portfolio'
import { SECTIONS, cameraStopIds } from './content/sections'
import { Continuity } from './components/Continuity'
import { getViewMode } from './content/viewMode'
import { useLenis } from './hooks/useLenis'
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion'
import { usePortraitTransition } from './hooks/usePortraitTransition'
import { useReveal } from './hooks/useReveal'
import { studioCamera } from './world/studioCamera'
import { useWorld } from './world/store'

export default function App() {
  const { profile, stats, skillGroups, journey, projects, awards } = portfolio
  const classic = getViewMode() === 'classic'
  const projectOpen = useWorld((s) => s.focusedProject !== null)
  const reduced = usePrefersReducedMotion()
  // A fragment can resolve before React has mounted its destination.
  useEffect(() => {
    if (location.hash !== '#about' || window.scrollY !== 0) return
    const frame = requestAnimationFrame(() => {
      if (location.hash === '#about' && window.scrollY === 0)
        document.getElementById('about')?.scrollIntoView?.({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  useLenis(!reduced)
  useReveal()
  usePortraitTransition(!classic && !reduced)
  useSoundEvents()
  useEffect(() => {
    document.documentElement.dataset.view = classic ? 'classic' : 'immersive'
    useWorld.getState().markLoaded()
    const stops = cameraStopIds(journey.length)
    const sections = SECTIONS.map(({ id }) => document.getElementById(id)!)
    const header = document.querySelector('.site-header')
    const stages =
      classic || reduced
        ? []
        : Array.from(document.querySelectorAll<HTMLElement>('.map, .calling, #honours > div'))
    let lastY = scrollY,
      lastTime = performance.now()
    let settle: number | undefined
    const main = document.querySelector('main')
    function sync() {
      if (!classic && !reduced && scrollY !== lastY) {
        const now = performance.now()
        const speed = (scrollY - lastY) / Math.max(16, now - lastTime)
        main?.style.setProperty('--sweep', Math.max(-1.8, Math.min(1.8, -speed * 0.72)) + 'deg')
        lastY = scrollY
        lastTime = now
        clearTimeout(settle)
        settle = window.setTimeout(() => main?.style.removeProperty('--sweep'), 95)
      }
      if (!classic) {
        const about = sections.find((section) => section.id === 'about')!.getBoundingClientRect().top
        const contact = sections.at(-1)!.getBoundingClientRect().top
        const sun = Math.min(1, Math.max(0, (innerHeight - about) / innerHeight))
        const dusk = Math.min(1, Math.max(0, (innerHeight - contact) / innerHeight))
        main?.style.setProperty('--sun', String(sun))
        main?.style.setProperty('--dusk', String(dusk))
        const range = Math.max(1, document.documentElement.scrollHeight - innerHeight)
        const poses = stages.map((el) => studioCamera(el.getBoundingClientRect()))
        stages.forEach((el, i) => el.style.setProperty('--pitch', poses[i]!.pitch.toFixed(4)))
        header
          ?.querySelector<HTMLElement>('.reading')
          ?.style.setProperty('--read', String(Math.min(1, scrollY / range)))
      }
      header?.toggleAttribute('data-scrolled', scrollY > 40)
      const active = sections.filter((el) => el.getBoundingClientRect().top <= innerHeight * 0.32).at(-1)
      // The short contact panel can fill most of a phone screen without reaching
      // the usual heading threshold, especially while the gallery finishes loading.
      const contactTop = sections.at(-1)!.getBoundingClientRect().top
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      const id = atEnd || contactTop <= innerHeight * 0.55 ? 'contact' : active?.id
      useWorld.getState().setActiveStop(stops.indexOf(id === 'journey' ? 'journey-0' : (id ?? 'hero')))
    }
    sync()
    const layout = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync)
    layout?.observe(document.body)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      stages.forEach((el) => el.style.removeProperty('--pitch'))
      clearTimeout(settle)
      main?.style.removeProperty('--sweep')
      layout?.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [classic, journey.length, reduced])
  return (
    <>
      {!classic && !reduced && <Opening />}
      <a href="#projects" className="skip-work">
        Skip to projects
      </a>
      <Nav name={profile.name} journeyCount={journey.length} />
      <main inert={projectOpen}>
        {!classic && <Continuity />}
        <Hero profile={profile} />
        <Projects items={projects} />
        <About profile={profile} skillGroups={skillGroups} stats={stats} />
        <Journey items={journey} />
        <Recognition awards={awards} />
        <Contact profile={profile} />
      </main>
      {!classic && <ScreeningRoom />}
      {!classic && <ProjectModal projects={projects} />}
    </>
  )
}
