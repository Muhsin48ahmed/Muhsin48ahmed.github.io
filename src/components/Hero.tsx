import { previewImage } from '../media/cover'
import { Tilt } from './Tilt'
import { useEffect, useState } from 'react'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import { ArrowDownIcon } from '@phosphor-icons/react/dist/csr/ArrowDown'
import { ArrowsClockwiseIcon } from '@phosphor-icons/react/dist/csr/ArrowsClockwise'
import type { Profile } from '../content/types'
import { getViewMode } from '../content/viewMode'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { paths, useAudience } from './audience'
import { KineticArt, forms } from './KineticArt'
import { ViewSwitch } from './ViewSwitch'

export function Hero({ profile }: { profile: Profile }) {
  const reduced = usePrefersReducedMotion()
  const [paused, setPaused] = useState(reduced)
  const [intro] = useState(() => !location.hash && scrollY === 0 && !reduced)
  const role = useAudience((s) => s.role)
  const [mode, setMode] = useState(0)
  const [first, ...last] = profile.name.split(' ')
  const letters = (word: string, offset = 0) =>
    Array.from(word, (char, i) => (
      <span className="letter" key={i} style={{ animationDelay: 0.77 + 0.037 * (offset + i) + 's' }}>
        {char}
      </span>
    ))
  const classic = getViewMode() === 'classic'
  useEffect(() => setPaused(reduced), [reduced])
  return (
    <section id="hero" aria-label="Introduction">
      <div className="intro">
        <h1 aria-label={profile.name} className={intro && !classic ? 'name-reveal' : undefined}>
          {intro && !classic ? letters(first!) : first}{' '}
          <i>{intro && !classic ? letters(last.join(' '), first!.length) : last.join(' ')}</i>
        </h1>
        <div className="hero-byline">
          <img {...previewImage('/muhsin-ahmed.webp')} alt="" width="1122" height="1402" />
          <div>
            <p>{profile.role.replace(' & ', '\n& ')}</p>
            <a className="availability" href="#contact">
              Available for work
            </a>
          </div>
        </div>
        <div className="actions">
          <a href={role ? '#' + paths[role].link : '#projects'} className="action-button primary">
            {role ? paths[role].cta : 'Explore work'} <ArrowDownIcon size={18} />
          </a>
          {profile.resumeUrl && (
            <a
              aria-label="Résumé — Download CV"
              href={profile.resumeUrl}
              download={profile.name.replaceAll(' ', '-') + '-CV.pdf'}
            >
              Résumé <ArrowUpRightIcon size={18} />
            </a>
          )}
        </div>
        {!classic && (
          <div className="guide-links">
            <button data-studio="story">▷ Watch my story</button>
            <button data-guide="Recruiter view">Recruiter view</button>
            <button data-guide="Ask">Ask about me ↗</button>
          </div>
        )}
      </div>
      <figure>
        {!classic && mode === 0 && !reduced && !paused && (
          <figcaption className="network-caption">
            Service network &nbsp; / &nbsp; API · Messaging · Storage
          </figcaption>
        )}
        <KineticArt keyboard={false} mode={mode} paused={paused} reduced={reduced} />
      </figure>
      <div className="art-footer">
        <div className="caption">
          Portfolio &nbsp;/&nbsp; {new Date().getFullYear()} {!classic && <ViewSwitch />}
        </div>
        {!classic && (
          <div className="rotation">
            <ArrowsClockwiseIcon size={18} /> Drag to rotate{' '}
            <button onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
          </div>
        )}
        <div className="modes">
          {!classic && !paused && !reduced && <Tilt />}
          {(classic ? forms.slice(0, 3) : forms).map((form, i) => (
            <button
              key={form}
              aria-pressed={mode === i}
              onClick={(e) => {
                setMode(i)
                const figure = e.currentTarget.closest('section')?.querySelector('figure')
                if (figure && figure.getBoundingClientRect().top < 0)
                  figure.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
              }}
            >
              <sup>0{i + 1}</sup>
              {form}
              {form === 'MA' && <span className="sr-only"> monogram</span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
