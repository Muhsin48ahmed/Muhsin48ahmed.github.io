import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import type { Profile } from '../content/types'
import { useState } from 'react'
import { paths, useAudience } from './audience'
import { AutoLighting } from './Lighting'
import { Skyline } from './Continuity'
import { CallingCard } from './Studio'
import { getViewMode } from '../content/viewMode'
import { ContactForm } from './ContactForm'

export function Contact({ profile }: { profile: Profile }) {
  const role = useAudience((s) => s.role)
  const [choice, pick] = useState<{ role: typeof role; topic: string }>()
  const topics: Record<string, string> = {
    'Engineering role': 'Go · React · PostgreSQL',
    'Data science': 'Python · SQL · Power BI',
    'Web product': 'React · TypeScript · Go',
    '3D experience': 'Three.js · WebGL · TypeScript',
  }
  const topic = choice?.role === role ? choice.topic : role ? paths[role].topic : ''
  const [sent, setSent] = useState(false)
  return (
    <section id="contact" aria-labelledby="contact-title">
      {getViewMode() !== 'classic' && (
        <svg className="finale" viewBox="0 0 1440 560" preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              d={`M-60 ${60 + i * 13} C420 ${-270 + i * 28} 620 ${830 - i * 9} 1000 250 S1340 ${-170 + i * 30} 1510 320`}
              pathLength="1"
            />
          ))}
        </svg>
      )}
      <div className={getViewMode() === 'classic' ? undefined : 'farewell'}>
        <div className="invitation" data-reveal>
          <div className="availability">Available for work</div>
          <h2 id="contact-title">
            Let’s <i>talk.</i>
          </h2>
          <p>I’m open to engineering and data science roles.</p>
          {getViewMode() !== 'classic' && (
            <div className="collaboration">
              <label>
                Talk to me about{' '}
                <select
                  aria-label="Collaboration topic"
                  value={topic}
                  onChange={(e) => pick({ role, topic: e.target.value })}
                >
                  <option value="">Select a topic</option>
                  {Object.keys(topics).map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {topic && <small aria-live="polite">{topics[topic]}</small>}
            </div>
          )}
          <a
            className="email"
            href={'mailto:' + profile.email + (topic ? '?subject=' + encodeURIComponent(topic + ' enquiry') : '')}
          >
            {profile.email}
            <ArrowUpRightIcon size={20} />
          </a>
          <details className="contact-form">
            <summary>Send a message</summary>
            <ContactForm
              onSent={() => setSent(true)}
              to={profile.email}
              formId={import.meta.env.VITE_FORMSPREE_ID ?? ''}
            />
          </details>
        </div>
        {getViewMode() !== 'classic' && <CallingCard sent={sent} profile={profile} />}
      </div>
      {getViewMode() !== 'classic' && <Skyline />}
      <footer className="bottom">
        <a href="#hero">
          {profile.name} © {new Date().getFullYear()}
        </a>
        {profile.socials.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
            {s.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
        {profile.resumeUrl && (
          <a
            href={profile.resumeUrl}
            aria-label="Download résumé"
            download={profile.name.replaceAll(' ', '-') + '-CV.pdf'}
          >
            Résumé ↓
          </a>
        )}
        {getViewMode() !== 'classic' && <AutoLighting />}
        <a href="#hero">Back to top ↑</a>
      </footer>
    </section>
  )
}
