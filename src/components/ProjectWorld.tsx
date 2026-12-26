import { previewImage } from '../media/cover'
import { CivicPermit } from './CivicPermit'
import { Playground } from './Playground'
import { BuildNotes } from './BuildNotes'
import { useEffect, useRef, useState } from 'react'
import { projectFilms, storyFilms } from './StudioFootage'
import { isSite, type ModelExhibit as Exhibit, type Project } from '../content/types'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import type { Shot, Styling, mountShowroom } from '../world/showroom'

const chapters: Record<Exhibit, string[]> = {
  civic: ['Facade', 'Colonnade', 'Roof structure'],
  rides: ['Skyline', 'Route', 'Aerial'],
  aero: ['Sunset', 'Midnight', 'Forest'],
  bakery: ['Crust', 'Layers', 'Profile'],
  strata: ['Sealed', 'Opening', 'Four layers'],
  health: ['Sources', 'Merge', 'Layers'],
  churn: ['Outlier', 'Cohort', 'Patterns'],
  onyx: ['Front', 'Profile', 'Rear'],
  aurelia: ['Entrance', 'Terrace', 'Floor plan'],
  stream: ['Reel', 'Frames', 'Sequence'],
}
type WorldProps = {
  film?: number
  project: Project
  conditions?: Omit<Shot, 'step'>
}

export function ProjectWorld(props: WorldProps) {
  const id = props.project.exhibit
  return isSite(id) ? <SiteTour key={id} {...props} /> : <ModelWorld {...props} id={id} />
}

function SiteTour({ project, film }: WorldProps) {
  const [active, select] = useState(0)
  const detailOpacity = film === undefined ? active : Math.min(1, Math.max(0, (film - 0.46) * 12))
  return (
    <section className="project-world site-tour" data-world={project.exhibit} aria-label="Website preview">
      <div className="site-frames">
        {project.charts?.map(({ src, alt }, i) => (
          <img
            key={src}
            src={src}
            onError={previewImage(src).onError}
            alt={alt}
            aria-hidden={Math.round(detailOpacity) !== i}
            style={{ opacity: i === 0 ? 1 : detailOpacity }}
          />
        ))}
      </div>
      {film === undefined && (
        <div className="site-controls">
          {project.charts?.map(({ src }, i) => (
            <button key={src} aria-pressed={active === i} onClick={() => select(i)}>
              {i === 0 ? 'Homepage' : 'Details'}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

function ModelWorld({ project, conditions, film, id }: WorldProps & { id: Exhibit }) {
  const chapter = storyFilms[id]
  const movie = chapter ?? projectFilms[id]
  const [stage, setStage] = useState(0)
  const [wide, expand] = useState(false)
  const [pin, pick] = useState<number>()
  const [layer, setLayer] = useState(0)
  const [view, change] = useState<
    'Behind the scenes' | 'Playground' | 'Demo' | 'Model' | 'Wireframe' | 'Architecture' | 'Process' | 'Explode'
  >(() =>
    movie?.demo &&
    film === undefined &&
    (document.querySelector(`[data-exhibit="${id}"] [data-origin]`) ||
      new URL(location.href).searchParams.get('project') === id)
      ? 'Demo'
      : 'Model',
  )
  const [style, update] = useState<Styling>(
    id === 'onyx' ? { color: '#1b1b1c' } : id === 'strata' ? { color: '#a8c21a', label: 'Yuzu Quartz' } : {},
  )
  const lab = view === 'Playground'
  const showingFilm = !!movie && !(lab && id === 'onyx') && ((!movie.demo && !chapter) || view === 'Demo')
  const wire = view === 'Wireframe' || (film !== undefined && !!conditions?.wire)
  const exploded = view === 'Explode' ? layer : undefined
  const [step, setStep] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [paused, pause] = useState(false)
  const reduced = usePrefersReducedMotion()
  const player = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<ReturnType<typeof mountShowroom> | null>(null)
  const shot = useRef<Shot>({ step, wire, ...conditions })
  useEffect(() => {
    shot.current = {
      step: film === undefined ? step : Math.round(2 * film),
      wire,
      ...conditions,
      film,
      layer: exploded,
      styling: lab ? style : undefined,
      landmark: view === 'Model' ? pin : undefined,
    }
    viewer.current?.wake()
  }, [step, wire, conditions, film, exploded, pin, view, style, lab])
  useEffect(() => {
    const el = canvas.current
    if (!el || !window.WebGL2RenderingContext || failed) return
    setReady(false)
    let closed = false
    import('../world/showroom')
      .then(({ mountShowroom }) => {
        if (!closed) {
          viewer.current = mountShowroom(
            el,
            id,
            () => shot.current,
            reduced,
            () => setReady(true),
            () => setFailed(true),
          )
          viewer.current.pause(paused)
        }
      })
      .catch(() => {
        if (!closed) setFailed(true)
      })
    return () => {
      closed = true
      viewer.current?.dispose()
      viewer.current = null
    }
  }, [id, reduced, failed, showingFilm])
  useEffect(() => {
    const sync = () => {
      const screening = film === undefined && !!document.querySelector('.screening[open]')
      viewer.current?.pause(paused || screening)
      if (screening) player.current?.pause()
    }
    sync()
    document.addEventListener('screening-change', sync)
    return () => document.removeEventListener('screening-change', sync)
  }, [paused, film === undefined])
  useEffect(() => {
    const video = player.current
    if (!video) return
    const preview = document.querySelector<HTMLVideoElement>(`[data-exhibit="${id}"] .card video`)
    if (
      movie &&
      !chapter &&
      !reduced &&
      preview &&
      preview.currentTime > 0 &&
      preview.currentTime < preview.duration - 0.35
    )
      video.currentTime = (preview.currentTime / preview.duration) * movie.duration
    let resume = !reduced
    let visible = !window.IntersectionObserver
    const sync = () => {
      if (!visible || document.hidden || document.querySelector('dialog[open]')) {
        if (!video.paused) {
          resume = true
          video.pause()
        }
      } else if (resume) {
        resume = false
        void video.play().catch(() => {
          // Autoplay can be blocked. Keep native controls available.
        })
      }
    }
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting
        sync()
      })
    observer?.observe(video)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      video.pause()
    }
  }, [id, view, reduced, chapter, movie])
  const modes =
    chapter || movie?.demo
      ? (['Demo', 'Model', 'Wireframe', 'Architecture', 'Process', 'Explode'] as const)
      : movie
        ? (['Model', 'Architecture', 'Process'] as const)
        : (['Model', 'Wireframe', 'Architecture', 'Process', 'Explode'] as const)
  const daylight = conditions ? Math.max(0, Math.sin((((conditions.hour ?? 12) - 6) * Math.PI) / 12)) : 0
  return (
    <div
      className="project-world"
      data-wide={wide && !!showingFilm && (view === 'Model' || view === 'Demo')}
      data-world={id}
    >
      {film === undefined && (
        <div className="inspector">
          <button data-studio={id}>▷ Trailer</button>
          {showingFilm && (view === 'Demo' || view === 'Model') && (
            <button
              aria-pressed={wide}
              onClick={() => {
                expand(!wide)
                player.current?.closest('.cinema')?.scrollTo?.(0, 0)
              }}
            >
              {wide ? 'Split view' : 'Wide view'}
            </button>
          )}
          {showingFilm && (view === 'Demo' || view === 'Model') && (
            <button
              className="phone-fullscreen"
              onClick={async () => {
                const video = player.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
                if (!video) return
                try {
                  if (video.webkitEnterFullscreen) return video.webkitEnterFullscreen()
                  if (video.requestFullscreen) return await video.requestFullscreen()
                } catch {
                  // Embedded browsers may restrict native fullscreen.
                }
                expand(true)
                video.scrollIntoView({ block: 'center' })
              }}
            >
              Full screen
            </button>
          )}
          <button aria-pressed={view === 'Behind the scenes'} onClick={() => change('Behind the scenes')}>
            Behind the scenes
          </button>
          {id === 'civic' && (
            <button aria-pressed={lab} onClick={() => change('Playground')}>
              Permit flow
            </button>
          )}
          {['aero', 'strata', 'onyx', 'aurelia'].includes(id) && (
            <button aria-pressed={lab} onClick={() => change('Playground')}>
              Playground
            </button>
          )}
          {modes.map((v) => (
            <button
              key={v}
              disabled={(v === 'Wireframe' || v === 'Explode') && (!ready || failed)}
              aria-pressed={view === v}
              onClick={() => change(v)}
            >
              {chapter ? (v === 'Demo' ? 'Film' : v) : movie && !movie.demo && v === 'Model' ? 'Film' : v}
            </button>
          ))}
        </div>
      )}
      {view === 'Behind the scenes' && (
        <div className="insights">
          <p className="eyebrow">{project.stack.join(' · ')}</p>
          <BuildNotes project={project} expanded />
          <button onClick={() => change('Architecture')}>Explore architecture →</button>
        </div>
      )}
      {lab && id === 'civic' ? (
        <CivicPermit />
      ) : lab && id !== 'aurelia' && (failed || !window.WebGL2RenderingContext) ? (
        <p>Enable WebGL to customize this model.</p>
      ) : (
        lab && <Playground project={project} style={style} update={update} />
      )}
      {view === 'Architecture' && <Architecture id={id} />}
      {view === 'Process' && (
        <div className="process">
          <p className="eyebrow">Project evolution · 0{stage + 1} / 03</p>
          <h3>{project.title}</h3>
          <ol>
            {processNotes[id].map((line, i) => (
              <li key={line}>
                <button aria-pressed={i === stage} onClick={() => setStage(i)}>
                  {['Concept', 'Implementation', 'Delivery'][i]}
                </button>
              </li>
            ))}
          </ol>
          <div className="milestone-story" key={stage} aria-live="polite">
            <p>{processNotes[id][stage]}</p>
            <small>
              {stage === 0 ? project.category : stage === 1 ? project.stack.join(' · ') : project.impact}
            </small>
          </div>
          <button
            className="step-next"
            onClick={() => (stage === 2 ? change('Architecture') : setStage(stage + 1))}
          >
            {stage === 2 ? 'Inspect architecture' : 'Next stage'} →
          </button>
        </div>
      )}
      {showingFilm ? (
        (view === 'Model' || view === 'Demo') && (
          <>
            <video
              ref={player}
              className="project-player"
              src={movie.src}
              poster={movie.poster}
              aria-label={movie.label}
              preload="auto"
              muted
              loop={!reduced}
              controls
              playsInline
              onPlay={(e) => {
                if (document.querySelector('.screening[open]')) e.currentTarget.pause()
              }}
            />
            {movie.credit && <p className="film-credit">{movie.credit}</p>}
          </>
        )
      ) : (
        <div
          hidden={
            (lab && id === 'civic') ||
            view === 'Behind the scenes' ||
            view === 'Architecture' ||
            view === 'Process'
          }
          data-wire={wire}
        >
          <div
            className="model-stage"
            data-split={view === 'Explode'}
            style={
              conditions?.hour !== undefined
                ? {
                    background: `radial-gradient(ellipse at 55% 35%, ${conditions.rain ? '#395767' : daylight > 0.4 ? '#6c939d' : '#995d47'}, #102735 69%)`,
                  }
                : undefined
            }
          >
            {id === 'rides' &&
              film === undefined &&
              ['KICC', 'Britam', 'Clock'].map((name, i) => (
                <button
                  key={name}
                  className="sky-pin"
                  data-pin={i}
                  hidden={!ready || failed || view !== 'Model'}
                  aria-pressed={pin === i}
                  onClick={() => pick(pin === i ? undefined : i)}
                >
                  {name}
                </button>
              ))}
            {(!ready || failed) && <img src={project.cover ?? project.charts?.[0]?.src} alt="" />}
            {!failed && (
              <canvas
                key={reduced ? 'still' : 'motion'}
                ref={canvas}
                aria-label={project.title + ' interactive model'}
              />
            )}
            {film === undefined && ready && !failed && (
              <div className="orbit-tools">
                <button
                  onClick={() => {
                    viewer.current?.reset()
                    pick(undefined)
                    setStep(0)
                  }}
                >
                  Reset view
                </button>
                {conditions && !reduced && (
                  <button onClick={() => pause(!paused)}>{paused ? 'Play' : 'Pause'}</button>
                )}
              </div>
            )}
          </div>
          {pin !== undefined && view === 'Model' && (
            <p className="landmark" aria-live="polite">
              {
                [
                  'KICC · The circular rooftop marks the centre of this miniature.',
                  'Britam Tower · The twisting profile represents Upper Hill.',
                  'Parliament clock tower · Look for the spire above the clock face.',
                ][pin]
              }{' '}
              <button onClick={() => pick(undefined)}>Zoom out ↗</button>
            </p>
          )}
          {view === 'Explode' && (
            <div className="layers">
              {diagrams[id].map(([title], i) => (
                <button key={title} aria-pressed={i === layer} onClick={() => setLayer(i)}>
                  0{i + 1} {id === 'civic' ? ['Frontend', 'Backend', 'Database', 'Infrastructure'][i] : title}
                </button>
              ))}
              <p aria-live="polite">
                <strong>{diagrams[id][layer]?.[0]} · </strong>
                {diagrams[id][layer]?.[1]}
              </p>
            </div>
          )}
          {view !== 'Explode' && film === undefined && ready && !failed && (
            <div className="shots">
              <span>Drag to rotate</span>
              {chapters[id].map((title, i) => (
                <button
                  key={title}
                  aria-pressed={step === i}
                  onClick={() => {
                    pick(undefined)
                    setStep(i)
                  }}
                >
                  {title}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const processNotes: Record<Exhibit, string[]> = {
  onyx: [
    'Rotate the exterior and select a paint finish.',
    'Preserve the selection on entry to the panoramic cabin.',
    'Connect shortlists and viewing enquiries to dealer inventory.',
  ],
  aurelia: [
    'Introduce the property with a scroll-driven film.',
    'Link room labels and the floor plan to the walkthrough.',
    'Capture rooms visited with the buyer’s enquiry.',
  ],
  civic: [
    'Map approval routes across public services.',
    'Version the routes in a workflow composer.',
    'Issue QR-verifiable documents and reconcile payments against SQL reports.',
  ],
  rides: [
    'Pair trip histories with weather and interviews.',
    'Exclude features unavailable at prediction time.',
    'Compare six classifiers on time-ordered splits and calibrate XGBoost.',
  ],
  aero: [
    'Separate the shoe into eight configurable parts.',
    'Share material settings across the browser and AR renders.',
    'Calculate the cart total in integer cents and test the pricing rules.',
  ],
  bakery: [
    'Optimise scanned pastries for mobile viewing.',
    'Validate quantities and calculate prices on the server.',
    'Use serializable transactions to prevent conflicting reservations.',
  ],
  strata: [
    'Lathe the can profile and build the seams and pull tab.',
    'Split the sleeve around four core layers.',
    'Synchronise the reveal and projected callouts with scrolling.',
  ],
  health: [
    'Collect data from multiple county sources.',
    'Consolidate the inputs for analysis.',
    'Work with the team through deployment to support county decisions.',
  ],
  churn: [
    'Study 21 features across 3,333 customer records.',
    'Address class imbalance with SMOTE and compare four model families.',
    'Evaluate recall and F1 and translate the findings into retention recommendations.',
  ],
  stream: [
    'Start with over 100,000 MovieLens ratings.',
    'Compare neighbourhood and matrix factorisation methods.',
    'Measure error with RMSE and MAE and examine cold starts.',
  ],
}
const diagrams: Record<Exhibit, [string, string][]> = {
  onyx: [
    ['Inventory', 'The dealer dashboard manages vehicle listings.'],
    ['Exterior', 'The 3D viewer applies the selected paint.'],
    ['Cabin', 'Panoramic views retain the current finish.'],
    ['Viewing', 'The dealer can review a private viewing request.'],
  ],
  aurelia: [
    ['Film', 'Scrolling advances the opening sequence.'],
    ['Cutaway', 'The dollhouse gives an overview of the rooms.'],
    ['Navigation', 'Doorways and the minimap change the camera location.'],
    ['Enquiry', 'The enquiry includes the rooms the buyer explored.'],
  ],
  strata: [
    ['Scroll', 'Lenis smooths the input from scrolling.'],
    ['Timeline', 'Desktop and compact keyframes determine each pose.'],
    ['Geometry', 'Three.js positions the sleeve and four layers.'],
    ['Labels', 'Projected positions keep callouts attached to the can.'],
  ],
  health: [
    ['Sources', 'Multiple sources supply county health data.'],
    ['Collection', 'The team gathers the inputs for analysis.'],
    ['Integration', 'One platform brings the sources together.'],
    ['Analysis', 'County teams can use the findings in public health decisions.'],
  ],
  churn: [
    ['Records', '3,333 customers provide 21 features.'],
    ['SMOTE', 'Synthetic minority samples address the imbalance in churn labels.'],
    ['XGBoost', 'A tuned classifier estimates churn.'],
    ['Evaluation', 'Recall and F1 both reached 0.73.'],
  ],
  stream: [
    ['Ratings', 'MovieLens ratings describe viewing preferences.'],
    ['Matrix', 'Users and titles form a sparse ratings matrix.'],
    ['Models', 'KNN, SVD and NMF estimate missing preferences.'],
    ['Evaluation', 'RMSE and MAE quantify prediction error.'],
  ],
  civic: [
    ['React', 'The public form captures a service request. Remix connects the interface to server data.'],
    ['Go / Gin', 'The API validates the request and coordinates the approval steps.'],
    ['PostgreSQL', 'Application state and reporting views support the workflow.'],
    ['NATS', 'Events let subscribers react to a change without polling the API.'],
  ],
  bakery: [
    ['Menu', 'The shopper chooses items and quantities.'],
    ['Next.js', 'The API validates the order with Zod and calculates prices on the server.'],
    ['Prisma', 'Database operations coordinate orders and table reservations.'],
    ['Kitchen', 'Staff can review incoming orders in the kitchen dashboard.'],
  ],
  rides: [
    ['Trip', 'A pickup area, destination and local time describe the trip.'],
    ['Features', 'Distance, time of day and rain become model inputs.'],
    ['XGBoost', 'The classifier scores the likelihood of surge pricing.'],
    ['Calibration', 'Isotonic calibration maps the score to an estimated probability.'],
  ],
  aero: [
    ['Parts', 'Choose a finish and color for each part.'],
    ['Surface spec', 'A shared description carries the material choices.'],
    ['WebGL', 'The browser renders the custom shoe in 3D.'],
    ['AR', 'The same configuration carries into the AR preview.'],
  ],
}
export function Architecture({ id }: { id: Exhibit }) {
  const [step, choose] = useState(0)
  const nodes = diagrams[id]
  if (!nodes) return null
  return (
    <section className="flow anatomy">
      <p className="eyebrow">{id === 'civic' ? 'Illustrative service flow' : 'How it works'}</p>
      <div className="strata-view">
        {nodes.map(([title], i) => (
          <button key={title} aria-pressed={step === i} onClick={() => choose(i)}>
            <svg viewBox="0 0 190 78" aria-hidden="true" fill="none">
              <path d="M5 35 92 4l93 31v7L96 74 5 42Z" fill="#102e2a" stroke="currentColor" />
              <path d="M5 35 92 4l93 31L96 67Z" fill="currentColor" opacity=".87" />
              <g transform="matrix(1 .35 -1 .35 92 8)" stroke="#102b26" strokeWidth="2">
                {i === 0 ? (
                  <>
                    <rect x="8" y="8" width="64" height="64" rx="6" />
                    <path d="M8 22h64M17 32h19v30H17zM44 36h20M44 45h16" />
                  </>
                ) : i === 1 ? (
                  <>
                    <circle cx="40" cy="40" r="22" />
                    <path d="M40 5v70M5 40h70M16 16l48 48M64 16 16 64" />
                  </>
                ) : i === 2 ? (
                  <path d="M9 8h22v22H9zM49 49h22v22H49zM20 30v30h29M31 19h29v30" />
                ) : (
                  <path d="M12 15h56v10H12zM12 34h56v10H12zM12 53h56v10H12z" />
                )}
              </g>
            </svg>
            <span>
              <small>0{i + 1}</small> {title}
            </span>
          </button>
        ))}
      </div>
      <p aria-live="polite">{nodes[step]?.[1]}</p>
    </section>
  )
}
