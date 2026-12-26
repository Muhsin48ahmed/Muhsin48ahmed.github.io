import { isSite } from '../content/types'
import { useEffect, useRef, useState } from 'react'
import { lazy, Suspense } from 'react'
const Workbench = lazy(() => import('./Workbench'))
import { related } from './Journey'
import { portfolio } from '../content/portfolio'
import type { Project } from '../content/types'
import { useWorld } from '../world/store'
import { direct } from '../world/direction'
import source from '../world/direction.ts?raw'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { soundscape } from '../audio/soundscape'
import { SoundToggle } from './SoundToggle'
import { smooth } from '../hooks/useDeskTransition'
import { projectFilms, storyFilms, StudioFootage, portraitMovie, workspaceMovie } from './StudioFootage'
import { KineticArt } from './KineticArt'
import { ProjectWorld } from './ProjectWorld'
import { Atlas, Signature } from './Atlas'

const { projects, profile, journey, awards, skillGroups } = portfolio
const pages = [...journey].reverse()
function Book({ close }: { close: () => void }) {
  const [n, turn] = useState(0)
  const item = pages[n]!
  const example = projects.find((p) => p.exhibit === related[item.org])
  return (
    <div className="book">
      <nav aria-label="Résumé chapters">
        {pages.map((p, i) => (
          <button key={p.org} aria-pressed={i === n} onClick={() => turn(i)}>
            {p.org}
          </button>
        ))}
      </nav>
      <article key={n}>
        <small>{item.period}</small>
        <h2>{item.title}</h2>
        <strong>{item.org}</strong>
        <details open={n === 0}>
          <summary>Experience & skills</summary>
          {item.highlights.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <small>{item.stack.join(' · ')}</small>
        </details>
        {example && (
          <button
            className="book-link"
            onClick={() => {
              close()
              useWorld.getState().focusProject(projects.indexOf(example))
            }}
          >
            View {example.title} ↗
          </button>
        )}
      </article>
      <footer>
        <button disabled={!n} onClick={() => turn(n - 1)}>
          ← Prev
        </button>
        <a href={profile.resumeUrl} download>
          Download PDF ↓
        </a>
        <button disabled={n === pages.length - 1} onClick={() => turn(n + 1)}>
          Next →
        </button>
      </footer>
    </div>
  )
}
const replies = new Map([
  ['whoami', profile.name + ' · ' + profile.role + ' · ' + profile.location],
  [
    'projects',
    projects.map((p, i) => i + 1 + '. ' + p.title).join('\n') +
      '\nType open 1–' +
      projects.length +
      ' to inspect a project.',
  ],
  ['skills', skillGroups.map((g) => g.name + ' / ' + g.skills.join(', ')).join('\n')],
  ['contact', profile.email + '\n' + profile.socials[0]?.href],
  ['help', 'whoami · projects · open <number> · skills · contact · clear · exit'],
])
function Terminal({ close }: { close: () => void }) {
  const [history, log] = useState<string[]>([])
  const [value, type] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
    input.current?.scrollIntoView({ block: 'nearest' })
  }, [history])
  return (
    <>
      <Suspense fallback={null}>
        <Workbench />
      </Suspense>
      <form
        className="terminal"
        onSubmit={(e) => {
          e.preventDefault()
          const cmd = value.trim().toLowerCase()
          type('')
          if (cmd === 'exit') return close()
          if (cmd === 'clear') return log([])
          const n = Number(cmd.match(/^open (\d+)$/)?.[1]) - 1
          if (projects[n]) {
            close()
            useWorld.getState().focusProject(n)
            return
          }
          if (cmd)
            log([...history.slice(-30), '$ ' + cmd + '\n' + (replies.get(cmd) ?? 'Unknown command. Type help.')])
        }}
      >
        <p>{replies.get('help')}</p>
        <pre aria-live="polite">{history.join('\n\n')}</pre>
        <label>
          muhsin ~ ${' '}
          <input
            aria-label="Command"
            ref={input}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={value}
            onChange={(e) => type(e.target.value)}
          />
        </label>
      </form>
    </>
  )
}

const scenes = [
  [0, 'Introduction', 'hero'],
  [8, 'At the desk', 'about'],
  [20, 'Public services', 'civic'],
  [25, 'Urban data', 'rides'],
  [30, 'Product design', 'aero'],
  [35, 'Across Kenya', 'kenya'],
  [45, 'Career', 'journey'],
  [50, 'Recognition', 'honours'],
  [55, 'Contact', 'contact'],
] as const
const treatments = {
  buds: 'Inside the charging case',
  hoy: 'A room in Jigjiga',
  coffee: 'From espresso to iced latte',
  chicking: 'Choosing a flavour in Kampala',
  giorgio: 'From Portland Street to the table',
  onyx: 'From paintwork to driver’s seat',
  aurelia: 'Inside the villa',
  civic: 'From application to approval',
  rides: 'A rainy evening in the CBD',
  aero: 'Three finishes in motion',
  bakery: 'From the counter to checkout',
  strata: 'Inside the can',
  health: 'Many sources, one county',
  churn: 'Finding customers at risk',
  stream: 'From ratings to recommendations',
}
function ProductShot({ project, p }: { project: Project; p: number }) {
  const id = project.exhibit
  const shot = direct(id, p)
  const code =
    id === 'rides'
      ? source.slice(source.indexOf('const hour'), source.indexOf('return ')).trim().replaceAll(/\n +/g, '\n')
      : (source
          .split("case '" + id + "':")[1]
          ?.split('case ')[0]
          ?.split('\n  }')[0]
          ?.trim() ?? '')
  return (
    <div className="product-shot" data-id={id}>
      <ProjectWorld project={project} film={shot.film} conditions={{ ...shot, wire: p < 0.24 }} />
      {!isSite(id) && p < 0.26 && (
        <pre style={{ opacity: Math.min(1, (0.26 - p) * 17) }}>
          {code.slice(0, Math.ceil(p * 6 * code.length))}▏
        </pre>
      )}
      <div className="title-card">
        <small>{treatments[id]}</small>
        <h2>{project.title}</h2>
        <p>
          {shot.risk !== undefined
            ? shot.hour +
              ':00 · ' +
              (shot.rain ? 'Rain' : 'Dry') +
              ' · ' +
              Math.round(shot.risk * 100) +
              '% estimated surge chance'
            : p < 0.55
              ? project.stack.slice(0, 3).join(' · ')
              : project.impact}
        </p>
      </div>
    </div>
  )
}

function Film({ trailer, close }: { trailer?: Project; close: () => void }) {
  const movie = trailer && projectFilms[trailer.exhibit]
  const length = movie?.duration ?? (trailer ? 12 : 60)
  const [time, seek] = useState(0)
  const [director, directMode] = useState(false)
  const [paused, pause] = useState(false)
  const reduced = usePrefersReducedMotion()
  const done = time >= length
  useEffect(() => {
    if (paused || done) return
    let last = performance.now(),
      frame = 0
    function tick(now: number) {
      if (document.hidden) last = now
      if (now - last >= 40) {
        const dt = (now - last) / 1000
        last = now
        seek((t) => Math.min(length, t + dt))
      }
      frame = requestAnimationFrame(tick)
    }
    function reset() {
      last = performance.now()
    }
    document.addEventListener('visibilitychange', reset)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [paused, done, length])
  const chapters = movie?.chapters ?? (trailer ? [0, 3, 7, 10] : scenes.map((s) => s[0]))
  const i = chapters.filter((t) => time >= t).length - 1
  const [start, name, target] = scenes[i]!
  const project = trailer ?? projects.find((p) => p.exhibit === target)
  const local = trailer ? time : time - start
  const p = local / (trailer ? 12 : 5)
  const move = reduced ? 0.6 : p
  const [deskScreen, showDesk] = useState<HTMLVideoElement | null>(null)
  const push = target === 'about' && !reduced && deskScreen ? smooth(1.2, 7.4, local) : 0
  const chapter = !trailer && !reduced && project ? storyFilms[project.exhibit] : undefined
  const setting = project?.exhibit ?? target
  const atmosphere = !chapter && setting === 'rides' && !direct('rides', move).rain ? 'dry' : setting
  useEffect(() => {
    soundscape.scene(paused || done ? 'silent' : atmosphere)
    return () => soundscape.scene('home')
  }, [atmosphere, paused, done])
  useEffect(() => {
    if (!paused && !done) soundscape.blip('turn')
  }, [setting, paused, done])
  const typing = setting === 'about' && !paused && !done ? Math.floor(local * 3) : -1
  useEffect(() => {
    if (typing >= 0 && typing % 9 < 5) soundscape.blip('key')
  }, [typing])
  function explore() {
    close()
    if (project) useWorld.getState().focusProject(projects.indexOf(project))
    else
      requestAnimationFrame(() =>
        document.getElementById(target)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }),
      )
  }
  return (
    <div className="film" data-paused={paused}>
      {!trailer && (
        <div className="director">
          <button
            aria-expanded={director}
            onClick={() => {
              directMode(!director)
              if (!director) pause(true)
            }}
          >
            Director mode {director ? '−' : '+'}
          </button>
          {director && (
            <nav aria-label="Film chapters">
              {scenes.map(([at, label], j) => (
                <button
                  key={at}
                  aria-current={i === j ? 'step' : undefined}
                  onClick={() => {
                    seek(at + (j === 0 ? 2 : 1))
                    pause(true)
                    directMode(false)
                  }}
                >
                  0{j + 1}　{label}
                  <small>{at}s</small>
                </button>
              ))}
            </nav>
          )}
        </div>
      )}
      <div
        className="take"
        style={{ '--blend': smooth(0.79, 1, push), '--zoom': smooth(0.1, 0.8, push) } as React.CSSProperties}
        key={trailer ? 'trailer' : target}
      >
        {movie ? (
          <div className="product-shot project-trailer" style={{ backgroundImage: `url(${movie.poster})` }}>
            <StudioFootage src={movie.src} time={local} paused={paused || done} />
          </div>
        ) : project ? (
          <>
            <ProductShot project={project} p={move} />
            {chapter && (
              <div
                className="story-cut"
                style={{
                  opacity: 1 - smooth(0.86, 1, p),
                  backgroundImage: 'url(' + chapter.poster + ')',
                }}
              >
                <StudioFootage src={chapter.src} time={local} paused={paused || done} />
                <div
                  className="title-card"
                  style={{ opacity: smooth(0.06, 0.3, p) * (1 - smooth(0.52, 0.76, p)) }}
                >
                  <small>{project.category}</small>
                  <h2>{chapter.label}</h2>
                  <p>{project.impact}</p>
                </div>
              </div>
            )}
          </>
        ) : target === 'kenya' ? (
          <Atlas tour={local} />
        ) : target === 'hero' || target === 'about' ? (
          <>
            <KineticArt
              keyboard={target === 'about'}
              mode={target === 'about' ? (reduced ? -1 : Math.floor(local * 2) % 16) : 0}
              paused={paused || done}
              reduced={reduced}
              push={push}
              screen={deskScreen}
              clock={local}
            />
            {target === 'about' && !reduced && (
              <StudioFootage
                src={workspaceMovie}
                time={Math.max(0, local - 7)}
                paused={paused || local < 7}
                onReady={showDesk}
                onFailure={() => showDesk(null)}
              />
            )}
            <div className="title-card">
              <small>{profile.location}</small>
              <h2>{target === 'hero' ? profile.name : 'At my desk'}</h2>
              <p>{target === 'hero' ? profile.role : profile.tagline}</p>
            </div>
          </>
        ) : target === 'contact' ? (
          <div className="end-frame">
            <div className="portrait-take">
              <img src="/muhsin-ahmed.webp" alt="" />
              {!reduced && <StudioFootage src={portraitMovie} paused={paused || done} time={local} />}
            </div>
            <Signature />
            <p>{profile.email}</p>
          </div>
        ) : (
          <div className="credits">
            <small>{target === 'journey' ? pages[0]?.org : 'Selected honours'}</small>
            <h2>{target === 'journey' ? pages[0]?.title : awards[0]?.title}</h2>
            <p>{target === 'journey' ? pages[0]?.highlights[0] : awards[1]?.title}</p>
          </div>
        )}
      </div>
      <footer>
        <input
          type="range"
          aria-label="Film position"
          min={0}
          max={length}
          step=".1"
          value={time}
          onChange={(e) => seek(+e.target.value)}
        />
        <div>
          <button
            onClick={() => {
              if (done) seek(0)
              pause(!done && !paused)
            }}
          >
            {done ? 'Replay' : paused ? 'Play' : 'Pause'}
          </button>
          <button aria-label="Previous scene" onClick={() => seek(chapters[i - 1] ?? 0)}>
            ↤
          </button>
          <button aria-label="Skip scene" onClick={() => seek(chapters[i + 1] ?? length)}>
            ↦
          </button>
          <small>
            {Math.floor(time)} / {length}s <span> · {trailer ? 'Trailer' : name}</span>
          </small>
          <button onClick={explore}>
            {trailer ? 'Back to project' : project ? 'Open project' : 'Explore scene'} ↗
          </button>
        </div>
      </footer>
    </div>
  )
}

export function ScreeningRoom() {
  const [mode, open] = useState('')
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    function click(e: MouseEvent) {
      const action = (e.target as Element).closest?.<HTMLElement>('[data-studio]')?.dataset.studio
      if (action) open(action)
    }
    function keys(e: KeyboardEvent) {
      if (
        e.key === '\x60' &&
        !e.repeat &&
        !document.querySelector('dialog[open],.cinema') &&
        !(e.target as HTMLElement).matches?.('input,textarea,select,[contenteditable]')
      ) {
        e.preventDefault()
        open('terminal')
      }
    }
    document.addEventListener('click', click)
    document.addEventListener('keydown', keys)
    return () => {
      document.removeEventListener('click', click)
      document.removeEventListener('keydown', keys)
    }
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.showModal()
    document.dispatchEvent(new Event('screening-change'))
    return () => {
      el.close()
      document.dispatchEvent(new Event('screening-change'))
    }
  }, [mode])
  if (!mode) return null
  const close = () => {
    ref.current?.close()
    open('')
  }
  const label =
    mode === 'book'
      ? 'Interactive résumé'
      : mode === 'terminal'
        ? 'Developer mode'
        : mode === 'story'
          ? 'Director’s cut'
          : 'Project trailer'
  return (
    <dialog data-lenis-prevent className={'screening ' + mode} ref={ref} aria-label={label} onCancel={close}>
      <header>
        <small>{label}</small>
        {mode !== 'terminal' && mode !== 'book' && (
          <div style={{ marginLeft: 'auto' }}>
            <SoundToggle />
          </div>
        )}
        <button aria-label="Close viewer" onClick={close}>
          ×
        </button>
      </header>
      {mode === 'terminal' ? (
        <Terminal close={close} />
      ) : mode === 'book' ? (
        <Book close={close} />
      ) : (
        <Film trailer={projects.find((p) => p.exhibit === mode)} close={close} />
      )}
    </dialog>
  )
}
