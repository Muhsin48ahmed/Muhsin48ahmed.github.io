import workspaceCover from '../media/workspace-cover.webp?inline'
import { previewImage } from '../media/cover'
import { smooth, useDeskTransition } from '../hooks/useDeskTransition'
import { StudioFootage, workspaceMovie } from './StudioFootage'
import { ActivityPanel, Workshop } from './Workshop'
import { DesignLab } from './DesignLab'
import { Journal } from './Journal'
import { ProfileStory, PersonalNotes } from './ProfileStory'
import { useState, useRef, useEffect } from 'react'
import type { Award, Profile, SkillGroup, Stat } from '../content/types'
import { getViewMode } from '../content/viewMode'
import { SectionHeader } from './SectionHeader'
import { KineticArt } from './KineticArt'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { useCountUp } from '../hooks/useCountUp'

function Metric({ stat, toggle, selected }: { stat: Stat; toggle?: () => void; selected: boolean }) {
  const element = useRef<HTMLDivElement>(null)
  const [active, start] = useState(false)
  useEffect(() => {
    if (!element.current || !window.IntersectionObserver) {
      start(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        start(true)
        observer.disconnect()
      }
    })
    observer.observe(element.current)
    return () => observer.disconnect()
  }, [])
  const shown = useCountUp(stat.value, active)
  return (
    <div ref={element}>
      <dt>
        {toggle ? (
          <button aria-expanded={selected} onClick={toggle}>
            {stat.label} <span aria-hidden="true">{selected ? '−' : '+'}</span>
          </button>
        ) : (
          stat.label
        )}
      </dt>
      <dd>
        <span aria-hidden="true">{shown}</span>
        <span className="sr-only">{stat.value}</span>
      </dd>
    </div>
  )
}

const objects = ['Laptop', 'Notebook', 'Coffee']
const tools = [
  'Go',
  'TypeScript',
  'SQL',
  'R',
  'React',
  'Gin',
  'Nx',
  'NATS',
  'NLP',
  'NumPy',
  'XGBoost',
  'pandas',
  'PostgreSQL',
  'Power BI',
  'MySQL',
  'MongoDB',
]
export function About({
  profile,
  skillGroups,
  stats,
}: {
  profile: Profile
  skillGroups: SkillGroup[]
  stats: Stat[]
}) {
  const [metric, inspect] = useState(-1)
  const [ended, setEnded] = useState(false)
  const [hold, setHold] = useState(false)
  const [screen, setScreen] = useState<HTMLVideoElement | null>(null)
  const [failed, fail] = useState(false)
  const [index, select] = useState(-1)
  const reduced = usePrefersReducedMotion()
  const group = skillGroups.find((g) => g.skills.includes(tools[index] ?? ''))
  const immersive = getViewMode() !== 'classic'
  const { track, frame, progress, choose } = useDeskTransition(immersive && !reduced)
  const push = progress
  const office = push > 0.91
  const blend = smooth(0.8, 0.99, push)
  function playOffice() {
    // Keep play() inside the tap for Safari's user activation requirement.
    const video = frame.current?.querySelector<HTMLVideoElement>('.office-shot video')
    if (!video) return
    if (video.error) video.load()
    if (video.ended) video.currentTime = 0
    fail(false)
    setEnded(false)
    setHold(false)
    void video.play().catch((error) => {
      if (error.name !== 'AbortError' && video.paused) setHold(true)
    })
  }
  useEffect(() => {
    if (progress > 0.02) return
    if (screen && screen.currentTime > 0) screen.currentTime = 0
    setEnded(false)
    setHold(false)
  }, [screen, progress])
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="split profile-intro">
        <div className="portrait" data-reveal>
          <div className="portrait-frame">
            {immersive && (
              <>
                <span className="studio-grain" aria-hidden="true" />
                <span className="portrait-depth" aria-hidden="true" />
              </>
            )}
            <img
              {...previewImage('/muhsin-ahmed.webp')}
              width="1122"
              height="1402"
              alt={profile.name + ' in a navy suit and white shirt'}
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
        <div>
          <SectionHeader id="about" title="About me" />
          {immersive ? (
            <ProfileStory profile={profile} />
          ) : (
            <div id="bio" data-reveal>
              {profile.bio.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
          )}
          <dl data-reveal className="statline">
            {stats.map((stat, i) => (
              <Metric
                key={stat.label}
                stat={stat}
                toggle={immersive ? () => inspect(metric === i ? -1 : i) : undefined}
                selected={metric === i}
              />
            ))}
          </dl>
          {metric >= 0 && (
            <div className="impact-detail" aria-live="polite">
              <p>
                {
                  [
                    'The platform handles applications for permits, property registration and taxes.',
                    'A QR code lets reviewers verify an issued document against its digital record.',
                    'A search that took over ten minutes now takes less than two seconds.',
                  ][metric]
                }
              </p>
              {metric === 2 ? (
                <div>
                  Before · 10+ min
                  <meter min="0" max="600" value="600" />
                  After · &lt;2 s<meter min="0" max="600" value="2" />
                </div>
              ) : (
                <div className="tally" aria-label="Each mark represents one thousand records">
                  {Array.from({ length: metric === 0 ? 53 : 16 }, (_, i) => (
                    <i key={i} />
                  ))}
                  <small>1 mark = 1,000 {metric === 0 ? 'applications' : 'documents'}</small>
                </div>
              )}
              <a href="#work-civic">Explore the platform ↗</a>
            </div>
          )}
        </div>
      </div>
      {immersive && <PersonalNotes />}
      <div className="split toolkit">
        <div ref={track} className="desk-track" data-scroll={immersive && !reduced}>
          <div ref={frame} className="visual" data-reveal>
            <div className="desk-scene" style={{ '--blend': blend, '--push': push } as React.CSSProperties}>
              <div className="desk-render" inert={office}>
                <KineticArt
                  keyboard
                  mode={index}
                  paused={false}
                  reduced={reduced}
                  onKey={select}
                  push={reduced ? 0 : push}
                  screen={screen}
                />
              </div>
              {immersive && (
                <div className="office-shot" inert={!office} style={{ backgroundImage: `url(${workspaceCover})` }}>
                  <StudioFootage
                    src={workspaceMovie}
                    paused={!office || hold}
                    onReady={setScreen}
                    onBlocked={setHold}
                    onFailure={() => {
                      setScreen(null)
                      fail(true)
                    }}
                    onEnded={() => {
                      setHold(true)
                      setEnded(true)
                    }}
                  />
                  {office && (
                    <button
                      className="motion-toggle"
                      onClick={() => {
                        if (failed || hold || ended || !screen) playOffice()
                        else setHold(true)
                      }}
                    >
                      {failed
                        ? 'Retry film'
                        : ended
                          ? 'Replay film'
                          : hold || !screen
                            ? 'Play film'
                            : 'Pause film'}
                    </button>
                  )}
                </div>
              )}
            </div>
            {immersive && (
              <div className="desk-tools">
                <button
                  aria-pressed={office}
                  onClick={() => {
                    // Start only after the desk has moved out of the way.
                    // A blocked autoplay or failed load can then be retried in place.
                    if (!office && !failed) {
                      setHold(false)
                      setEnded(false)
                    }
                    choose(!office)
                  }}
                >
                  {office ? '3D desk' : 'Studio film'}
                </button>
                {objects.map((label, n) => (
                  <button
                    key={label}
                    aria-pressed={index === 16 + n}
                    onClick={() => {
                      if (progress > 0) choose(false)
                      select(index === 16 + n ? -1 : 16 + n)
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div className="category" aria-live="polite">
              {office ? (
                'Studio film · Generated with Higgsfield'
              ) : index === 16 ? (
                <a href="#projects">My latest builds · Explore projects ↗</a>
              ) : index === 17 ? (
                <a href="#journey">My learning path · Read the journey ↗</a>
              ) : index === 18 ? (
                <a href="#contact">Based in {profile.location} · Meet for coffee ↗</a>
              ) : group ? (
                tools[index] + ' / ' + group.name
              ) : getViewMode() === 'classic' || !window.WebGL2RenderingContext ? (
                'Selected tools'
              ) : (
                'Select a key or an object on the desk'
              )}
            </div>
          </div>
        </div>
        <div data-reveal>
          <h3>
            My <i>toolkit</i>
          </h3>
          <div id="skills">
            {skillGroups.map((g) => (
              <div key={g.name} className={'line' + (group === g ? ' highlight' : '')}>
                <b>{g.name}</b>
                <ul>
                  {g.skills.map((skill) => {
                    const key = tools.indexOf(skill)
                    return (
                      <li key={skill}>
                        {immersive && key >= 0 ? (
                          <button
                            aria-pressed={tools[index] === skill}
                            onClick={() => {
                              if (progress > 0) choose(false)
                              select(index === key ? -1 : key)
                            }}
                          >
                            {skill}
                          </button>
                        ) : (
                          skill
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
            <div className="line">
              <b>Spoken languages</b>
              <span>{profile.languages.join(' · ')}</span>
            </div>
          </div>
        </div>
      </div>
      {immersive && (
        <div className="studio-links">
          <button data-studio="book">Browse résumé ↗</button>
          <button data-studio="terminal">〈/〉 Developer mode</button>
        </div>
      )}
      {immersive && (
        <>
          <ActivityPanel />
          <Workshop />
          <DesignLab />
          <Journal />
        </>
      )}
    </section>
  )
}

export function Recognition({ awards }: { awards: Award[] }) {
  const gallery = getViewMode() !== 'classic'
  const [zoom, magnify] = useState(1)
  const [selected, setSelected] = useState<Award | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  return (
    <aside className={gallery ? 'award-gallery' : ''} id="honours" aria-labelledby="honours-title">
      <SectionHeader id="honours" title="Recognition" />
      <div className="mounts" data-reveal>
        {awards.map((a) => (
          <div
            key={a.title}
            className={gallery ? 'plaque' : ''}
            onPointerMove={(event) => {
              if (!gallery || event.pointerType !== 'mouse') return
              const el = event.currentTarget,
                box = el.getBoundingClientRect()
              el.style.setProperty('--ax', String((event.clientX - box.left) / box.width - 0.5))
              el.style.setProperty('--ay', String((event.clientY - box.top) / box.height - 0.5))
            }}
          >
            {gallery && (
              <>
                <Medal />
                <button
                  aria-label={'Inspect ' + a.title}
                  onClick={() => {
                    magnify(1)
                    setSelected(a)
                    viewer.current?.showModal()
                  }}
                >
                  ↗
                </button>
              </>
            )}
            <span className="period">{a.date}</span>
            <h3>{a.title}</h3>
            <p>{a.issuer}</p>
          </div>
        ))}
      </div>
      {gallery && (
        <dialog
          data-lenis-prevent
          ref={viewer}
          aria-label="Award details"
          onClose={() => setSelected(null)}
          onClick={(e) => {
            if (e.target === viewer.current) viewer.current.close()
          }}
        >
          {selected && (
            <div className="inspection">
              <header>
                <span>Award summary</span>
                <label>
                  Zoom{' '}
                  <input
                    aria-label="Award zoom"
                    type="range"
                    min="100"
                    max="180"
                    value={zoom * 100}
                    onChange={(e) => magnify(+e.target.value / 100)}
                  />
                </label>
                <button aria-label="Close award" onClick={() => viewer.current?.close()}>
                  ×
                </button>
              </header>
              <div className="award-scroll">
                <article className="plaque" style={{ width: zoom * 100 + '%' }}>
                  <Medal />
                  <span className="period">{selected.date}</span>
                  <h3>{selected.title}</h3>
                  <p>{selected.issuer}</p>
                </article>
              </div>
            </div>
          )}
        </dialog>
      )}
    </aside>
  )
}

function Medal() {
  return (
    <svg className="medal" viewBox="-50 -50 100 100" aria-hidden="true" fill="none" stroke="currentColor">
      {Array.from({ length: 32 }, (_, i) => (
        <ellipse key={i} rx={14} ry={47} transform={`rotate(${i * 5.625})`} strokeWidth=".8" />
      ))}
      <circle r="24" fill="var(--paper)" />
      <path d="M0 -16Q1 0 15 0Q1 1 0 16Q-1 1 -15 0Q-1 -1 0 -16" fill="currentColor" />
    </svg>
  )
}
