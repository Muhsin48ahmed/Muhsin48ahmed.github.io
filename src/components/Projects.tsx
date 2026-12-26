import { isSite } from '../content/types'
import { primePreview } from '../hooks/previewHandoff'
import { previewImage } from '../media/cover'
import { paths, useAudience } from './audience'
import { estimateSurge } from '../world/surgeModel'
import { Comparison } from './Comparison'
import { flushSync } from 'react-dom'
import { readDeviceHints } from '../world/quality'
import { useGallery } from '../hooks/useGallery'
import { projectFilms, storyFilms } from './StudioFootage'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import type { Project } from '../content/types'
import { getViewMode } from '../content/viewMode'
import { useWorld } from '../world/store'
import { ProjectDetails } from './ProjectDetails'
import { SectionHeader } from './SectionHeader'

const rainyHours = Array.from(
  { length: 24 },
  (_, hour) => estimateSurge({ hour, isRaining: true, zone: 'inner' }).probability,
)
function RainEstimate() {
  return (
    <span className="rain-estimate">
      <span>Westlands · 19:00 EAT</span>
      <strong>
        {Math.round(100 * rainyHours[19]!)}% <small>surge estimate</small>
      </strong>
      <span className="rain-bars">
        {rainyHours.map((score, hour) => (
          <i key={hour} style={{ height: score * 275 + '%' }} />
        ))}
      </span>
    </span>
  )
}

const slug = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

// Alternate reveal delays so nearby cards appear in sequence.
const STAGGER_MS = 120
const STAGGER_GROUP_SIZE = 2

/** Classic view: every project's full write-up, charts and lab inline. */
function ProjectCards({ items }: { items: Project[] }) {
  return (
    <section tabIndex={-1} id="projects" aria-labelledby="projects-title" className="relative py-28">
      <div className="mx-auto w-full max-w-[1520px]">
        <SectionHeader id="projects" title="Selected work" />
        <div className="gap-5 lg:columns-2">
          {items.map((project, i) => (
            <article
              key={project.title}
              id={project.featured ? `work-${project.featured}` : undefined}
              data-reveal
              aria-labelledby={`project-${slug(project.title)}`}
              style={{ '--reveal-delay': (i % STAGGER_GROUP_SIZE) * STAGGER_MS } as React.CSSProperties}
              className="panel mb-5 break-inside-avoid p-6 sm:p-8"
            >
              {project.cover && (
                <img
                  className="mb-6 aspect-[1.6] w-full rounded-lg object-cover"
                  alt=""
                  src={project.cover}
                  loading="lazy"
                />
              )}
              <p className="eyebrow">
                {String(i + 1).padStart(2, '0')} · {project.category}
              </p>
              <ProjectDetails project={project} titleId={`project-${slug(project.title)}`} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Projects({ items }: { items: Project[] }) {
  return getViewMode() === 'classic' ? <ProjectCards items={items} /> : <ProjectScreens items={items} />
}

function ProjectScreens({ items }: { items: Project[] }) {
  const focusProject = useWorld((s) => s.focusProject)
  const hoverProject = useWorld((s) => s.hoverProject)
  const projectOpen = useWorld((s) => s.focusedProject !== null)
  const [list, setList] = useState(false)
  const [horizontal, wide] = useState(false)
  const role = useAudience((s) => s.role)
  const order = role ? paths[role].order : []
  const rank = (p: Project) => (order.includes(p.exhibit) ? order.indexOf(p.exhibit) : 99)
  const sorted = role ? [...items].sort((a, b) => rank(a) - rank(b)) : items
  const [current, setCurrent] = useState(0)
  function move(n: number) {
    collection.current?.children[n]?.scrollIntoView({
      behavior: reduced ? 'instant' : 'smooth',
      block: 'nearest',
      inline: 'center',
    })
  }
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const suppress = useRef(0)
  const collection = useRef<HTMLUListElement>(null)
  const reduced = usePrefersReducedMotion()
  // Keep the selected source stable across orientation changes and swipes.
  const [{ isMobile, slowNetwork, saveData }] = useState(readDeviceHints)
  useGallery(collection, list || horizontal, reduced, projectOpen)
  useEffect(() => {
    const rail = collection.current
    if (!horizontal || !rail || !window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target.querySelector('video')
          const active = entry.isIntersecting && entry.intersectionRatio >= 0.55
          if (active) {
            setCurrent(Array.from(rail.children).indexOf(entry.target))
            // Prime the adjacent frames before a horizontal swipe brings them into view.
            for (const neighbor of slowNetwork
              ? []
              : [entry.target.previousElementSibling, entry.target.nextElementSibling]) {
              const preview = neighbor?.querySelector('video')
              if (preview && !preview.src) preview.src = preview.dataset.src!
            }
          }
          if (!video) continue
          if (active && !projectOpen) {
            if (!video.src) video.src = video.dataset.src!
            video.loop = true
            void video.play().catch(() => {})
          } else video.pause()
        }
      },
      { threshold: 0.55 },
    )
    Array.from(rail.children).forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [horizontal, role, projectOpen, reduced, slowNetwork])

  useEffect(() => {
    const gallery = collection.current
    if (horizontal || list || !gallery || !window.IntersectionObserver) return
    let closed = false
    let dispose: (() => void) | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        import('../world/exhibits')
          .then(({ mountExhibits }) => {
            if (!closed) dispose = mountExhibits(gallery, reduced)
          })
          .catch(() => {
            /* Project artwork remains visible if WebGL isn't available. */
          })
      },
      { rootMargin: '300px' },
    )
    observer.observe(gallery)
    return () => {
      closed = true
      observer.disconnect()
      dispose?.()
    }
  }, [list, reduced, horizontal, role])

  return (
    <section tabIndex={-1} id="projects" className="gallery" aria-labelledby="projects-title">
      <div className="row">
        <SectionHeader id="projects" title="Selected work" />
        <div className="work-tools">
          <Comparison items={items} />
          <button data-guide="Paths">{role ? role + ' path' : 'Choose a path'} ↗</button>
          <button
            aria-pressed={horizontal}
            onClick={() => {
              setList(false)
              setCurrent(0)
              wide(!horizontal)
            }}
          >
            {horizontal ? 'Vertical' : 'Horizontal'} view
          </button>
          <button
            onClick={() => {
              wide(false)
              setList(!list)
            }}
          >
            {list ? 'Gallery' : 'List'} view
          </button>
        </div>
      </div>
      {horizontal && (
        <div className="quick-actions rail-controls">
          <button disabled={!current} aria-label="Previous exhibit" onClick={() => move(current - 1)}>
            ←
          </button>
          <span>
            {current + 1} / {items.length}
          </span>
          <button
            disabled={current === items.length - 1}
            aria-label="Next exhibit"
            onClick={() => move(current + 1)}
          >
            →
          </button>
        </div>
      )}
      {!list && <p className="swipe-tip">Swipe sideways to browse · Tap to open</p>}
      <ul
        key={horizontal ? 'rail' : 'vertical'}
        ref={collection}
        data-lenis-prevent-horizontal={horizontal ? '' : undefined}
        className={horizontal ? 'filmstrip' : 'collection ' + (list ? 'list' : 'exhibition')}
        onKeyDown={(e) => {
          if (horizontal && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            const n = current + (e.key === 'ArrowRight' ? 1 : -1)
            collection.current?.children[n]?.querySelector('button')?.focus({ preventScroll: true })
            move(n)
          }
        }}
      >
        {sorted.map((project, position) => {
          const i = items.indexOf(project)
          const { exhibit, title, cover, charts } = project
          const chapter = storyFilms[exhibit]
          const movie = chapter ?? projectFilms[exhibit]
          const preview = isMobile || slowNetwork ? movie?.phone : movie?.preview
          const screens = exhibit === 'bakery' || isSite(exhibit)
          return (
            <li
              key={title}
              data-exhibit={exhibit}
              data-film={movie ? true : undefined}
              data-demo={movie?.demo || undefined}
              data-chapter={chapter ? exhibit : undefined}
              id={'work-' + (project.featured ?? exhibit)}
            >
              <button
                className="card"
                onTouchStart={(e) => {
                  const t = e.touches[0]
                  swipe.current =
                    !horizontal && !list && t && e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
                }}
                onTouchMove={(e) => {
                  const start = swipe.current,
                    t = e.touches[0]
                  if (!start || !t) return
                  const dx = t.clientX - start.x
                  if (Math.abs(t.clientY - start.y) > Math.abs(dx) + 10) swipe.current = null
                  if (!reduced)
                    e.currentTarget.style.setProperty(
                      '--tilt',
                      (swipe.current ? Math.max(-6, Math.min(6, dx / 18)) : 0) + 'deg',
                    )
                }}
                onTouchCancel={(e) => {
                  swipe.current = null
                  e.currentTarget.style.removeProperty('--tilt')
                }}
                onTouchEnd={(e) => {
                  e.currentTarget.style.removeProperty('--tilt')
                  const start = swipe.current,
                    t = e.changedTouches[0]
                  swipe.current = null
                  if (!start || !t) return
                  const dx = t.clientX - start.x
                  if (Math.abs(dx) < 50 || Math.abs(dx) < 1.6 * Math.abs(t.clientY - start.y)) return
                  suppress.current = performance.now() + 400
                  const next =
                    collection.current?.children[position + (dx < 0 ? 1 : -1)]?.querySelector<HTMLButtonElement>(
                      '.card',
                    )
                  next?.focus({ preventScroll: true })
                  next?.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
                }}
                onClick={(event) => {
                  if (event.detail && performance.now() < suppress.current) return
                  event.currentTarget.dataset.origin = ''
                  const art = event.currentTarget.querySelector<HTMLElement>('.exhibit-art, .art')
                  if (!art || reduced || !document.startViewTransition) return focusProject(i)
                  art.style.viewTransitionName = 'project-art'
                  const transition = document.startViewTransition(() => {
                    art.style.removeProperty('view-transition-name')
                    flushSync(() => focusProject(i))
                  })
                  // A quick dismissal can supersede the opening animation.
                  void transition.ready.catch((error) => {
                    if (error.name !== 'AbortError') throw error
                  })
                }}

                onPointerLeave={() => hoverProject(null)}
                onFocus={() => hoverProject(i)}
                onPointerEnter={() => {
                  hoverProject(i)
                  if (!movie && !screens && !saveData) void import('../world/showroom').catch(() => {})
                }}
                onBlur={() => hoverProject(null)}
              >
                {list ? (
                  <span className="art">
                    <img src={cover ?? charts?.[0]?.src} alt="" loading="lazy" />
                  </span>
                ) : (
                  <span className="exhibit-art" aria-hidden="true">
                    {movie ? (
                      <>
                        <img className="poster" {...previewImage(movie.poster)} alt="" />
                        {!reduced && !saveData && isMobile && !horizontal && (
                          <video
                            className="studio-film"
                            data-starter="idle"
                            muted
                            playsInline
                            preload="auto"
                            onLoadedMetadata={({ currentTarget }) => primePreview(currentTarget)}
                            onLoadedData={({ currentTarget }) => {
                              currentTarget.dataset.starter = 'ready'
                            }}
                            onError={({ currentTarget }) => {
                              currentTarget.dataset.starter = 'failed'
                            }}
                          />
                        )}
                        {!reduced && !saveData && (
                          <video
                            className="studio-film"
                            data-src={horizontal ? (movie.horizontal ?? preview) : preview}
                            preload="auto"
                            muted
                            playsInline
                            onError={(e) => {
                              const video = e.currentTarget
                              delete video.dataset.ready
                              if (video.src.startsWith('blob:') && video.dataset.src) video.src = video.dataset.src
                            }}
                            onLoadedMetadata={({ currentTarget: video }) => {
                              if (isMobile && !horizontal) return primePreview(video)
                              // Some mobile players wait for a seek before decoding paused media.
                              const position = Number(video.closest('li')?.style.getPropertyValue('--played'))
                              if (position && Number.isFinite(video.duration))
                                video.currentTime = position * Math.max(0, video.duration - 0.05)
                              else if (video.readyState === 1 && !video.currentTime) video.currentTime = 0.001
                            }}
                            onLoadedData={(e) => {
                              if (!isMobile || horizontal) e.currentTarget.dataset.ready = 'true'
                            }}
                          />
                        )}
                      </>
                    ) : screens ? (
                      <span className="screens">
                        {charts?.slice(0, 2).map((c) => (
                          <img key={c.src} {...previewImage(c.src)} alt="" />
                        ))}
                      </span>
                    ) : (
                      <>
                        <img className="poster" src={cover ?? charts?.[0]?.src} loading="lazy" alt="" />
                        <canvas />
                      </>
                    )}
                    {exhibit === 'rides' && !horizontal && !reduced && !saveData && <RainEstimate />}
                  </span>
                )}
                <span className="category">
                  {String(position + 1).padStart(2, '0')} &nbsp;/&nbsp; {project.category}
                </span>
                <span className="projectTitle">
                  {title}
                  {list && <ArrowUpRightIcon size={25} />}
                </span>
                {!list && (
                  <>
                    <span className="impact">{project.impact}</span>
                    {!horizontal && movie && !reduced && !saveData && (
                      <span className="film-meter" aria-hidden="true" />
                    )}
                    <span className="case-action">
                      View project <ArrowUpRightIcon size={19} />
                    </span>
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
