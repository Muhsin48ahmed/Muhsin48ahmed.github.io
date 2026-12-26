import { canAnimateProject, watchProjectTransition } from './projectTransition'
import { SoundToggle } from './SoundToggle'
import { soundscape } from '../audio/soundscape'
import { flushSync } from 'react-dom'
import type { Shot } from '../world/showroom'
import { useEffect, useRef, useState } from 'react'
import type { Project } from '../content/types'
import { useWorld } from '../world/store'
import { ProjectWorld } from './ProjectWorld'
import { ProjectDetails } from './ProjectDetails'

/** Keep keyboard navigation inside the active project. */
export function ProjectModal({ projects }: { projects: Project[] }) {
  const index = useWorld((s) => s.focusedProject)
  const focusProject = useWorld((s) => s.focusProject)
  const [trip, setTrip] = useState<Omit<Shot, 'step'>>({ hour: 19, zone: 'inner' })
  const drag = useRef(0)
  const closeButton = useRef<HTMLButtonElement>(null)

  const [copied, notify] = useState('')
  const initialized = useRef(false)
  useEffect(() => {
    const read = () => {
      const slug = new URL(location.href).searchParams.get('project')
      const next = projects.findIndex((p) => p.exhibit === slug)
      if (next !== -1 || initialized.current) focusProject(next === -1 ? null : next)
    }
    read()
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [projects, focusProject])
  useEffect(() => {
    notify('')
    const url = new URL(location.href)
    const current = url.searchParams.get('project')
    if (index === null) {
      if (initialized.current && current) {
        url.searchParams.delete('project')
        history.replaceState(history.state, '', url)
      }
    } else if (projects[index]) {
      url.searchParams.set('project', projects[index]!.exhibit)
      if (!current) history.pushState(history.state, '', url)
      else history.replaceState(history.state, '', url)
    }
    initialized.current = true
  }, [index, projects])
  function dismiss() {
    const art = document.querySelector<HTMLElement>(
      '.exhibition .card[data-origin] .exhibit-art, .list .card[data-origin] .art',
    )
    const origin = art?.closest('button')
    const close = () => {
      focusProject(null)
      origin?.removeAttribute('data-origin')
      requestAnimationFrame(() => origin?.focus({ preventScroll: true }))
    }
    if (
      !art ||
      origin?.closest<HTMLElement>('[data-exhibit]')?.dataset.exhibit !== projects[index ?? -1]?.exhibit ||
      !canAnimateProject() ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return close()
    const transition = document.startViewTransition(() => {
      flushSync(close)
      art.style.viewTransitionName = 'project-art'
    })
    watchProjectTransition(transition)
    void transition.finished.finally(() => art.style.removeProperty('view-transition-name'))
  }

  useEffect(() => {
    if (index === null) return
    closeButton.current?.focus()
    const id = projects[index]?.exhibit
    if (id) {
      soundscape.scene(id)
      soundscape.project(id)
    }
    const step = (delta: number) => focusProject((index + delta + projects.length) % projects.length)
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return
      if (event.key === 'Tab') {
        const root = closeButton.current?.closest('.cinema')
        const stops = Array.from(
          root?.querySelectorAll<HTMLElement>(
            'a[href],button:not([disabled]),summary,select,input,video[controls],[tabindex="0"]',
          ) ?? [],
        ).filter((el) => el.getClientRects().length)
        const from = event.shiftKey ? stops[0] : stops.at(-1)
        if (document.activeElement === from) {
          event.preventDefault()
          ;(event.shiftKey ? stops.at(-1) : stops[0])?.focus()
        }
        return
      }
      if (event.key === 'Escape') dismiss()
      if ((event.target as HTMLElement)?.matches?.('input, select, textarea, video')) return
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      soundscape.scene('home')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [index, projects.length, focusProject])

  const project = index === null ? undefined : projects[index]
  if (index === null || !project) return null
  const step = (delta: number) => focusProject((index + delta + projects.length) % projects.length)

  return (
    <div
      className="sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss()
      }}
    >
      <div
        key={index}
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-dialog-title"
        className="project-sheet cinema"
        data-case={project.exhibit}
      >
        <div className="flex items-center justify-between">
          <span
            className="sheet-grip"
            aria-hidden="true"
            onPointerDown={(e) => {
              drag.current = e.clientY
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
              const distance = Math.max(0, e.clientY - drag.current)
              e.currentTarget.closest<HTMLElement>('.cinema')?.style.setProperty('--pull', distance + 'px')
            }}
            onPointerUp={(e) => {
              if (e.clientY - drag.current > 64) dismiss()
            }}
            onLostPointerCapture={(e) =>
              e.currentTarget.closest<HTMLElement>('.cinema')?.style.removeProperty('--pull')
            }
          />
          <p className="eyebrow">
            {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {project.category}
          </p>
          <button
            className="share-case"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(location.href)
                notify('Link copied')
              } catch {
                window.prompt('Copy this project link', location.href)
              }
            }}
          >
            {copied || 'Copy link'}
          </button>
          <SoundToggle />
          <button
            ref={closeButton}
            type="button"
            onClick={dismiss}
            aria-label="Close project"
            className="grid size-9 place-items-center rounded-full border border-line text-body hover:text-type"
          >
            ✕
          </button>
        </div>
        <div className="case-body">
          <ProjectWorld project={project} conditions={project.lab === 'surge' ? trip : undefined} />
          <div className="case-copy">
            <ProjectDetails onTrip={setTrip} immersive project={project} titleId="project-dialog-title" />
            <div className="mt-8 flex justify-between border-t border-line pt-4 text-sm font-medium">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous project"
                className="text-body hover:text-type"
              >
                ← Previous
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next project"
                className="text-body hover:text-type"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
