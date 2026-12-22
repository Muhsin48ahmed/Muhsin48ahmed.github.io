import { useState } from 'react'
import { portfolio } from '../content/portfolio'
import type { Exhibit, Profile } from '../content/types'
import { useWorld } from '../world/store'
import { Signature } from './Atlas'

function ProjectLink({ id, children }: { id: Exhibit; children: string }) {
  const index = portfolio.projects.findIndex((p) => p.exhibit === id)
  const project = portfolio.projects[index]
  if (!project) return <>{children}</>
  return (
    <button
      type="button"
      className="story-project"
      aria-label={children + ' · Open ' + project.title}
      title={project.title}
      onClick={() => useWorld.getState().focusProject(index)}
    >
      {children}
      <span aria-hidden="true">↗</span>
    </button>
  )
}

const voices = ['Overview', 'Full-stack', 'Data science']
export function ProfileStory({ profile }: { profile: Profile }) {
  const [voice, setVoice] = useState(0)
  return (
    <div className="profile-story" data-reveal>
      <div role="group" aria-label="About me perspectives" className="voice-picker">
        {voices.map((title, i) => (
          <button key={title} type="button" aria-pressed={i === voice} onClick={() => setVoice(i)}>
            {title}
          </button>
        ))}
      </div>
      <div id="bio" aria-live="polite" aria-atomic="true">
        <div key={voice} className="voice-copy">
          {voice === 0 ? (
            profile.bio.map((line) => <p key={line}>{line}</p>)
          ) : voice === 1 ? (
            <>
              <p>I like owning a feature from the first database table to the last detail on screen.</p>
              <p>
                I build APIs in <ProjectLink id="civic">Go</ProjectLink> and interfaces in{' '}
                <ProjectLink id="bakery">React</ProjectLink>. For projects where people need to see how something
                looks or fits, I use <ProjectLink id="aero">Three.js</ProjectLink> to let them explore it in 3D.
              </p>
            </>
          ) : (
            <>
              <p>I love the moment a pattern in the data changes how I think about a question.</p>
              <p>
                I use <ProjectLink id="stream">pandas</ProjectLink> to explore the data, compare models in{' '}
                <ProjectLink id="churn">scikit-learn</ProjectLink> and map results with{' '}
                <ProjectLink id="rides">GeoPandas</ProjectLink>. I want people to see where a prediction is useful
                and where it falls short.
              </p>
            </>
          )}
        </div>
      </div>
      <Signature />
    </div>
  )
}

const principles = [
  ['Start with the person', 'Before I choose a tool, I want to understand what someone is trying to do.'],
  ['Keep one source of truth', 'If two parts of a product need the same rule, I give that rule one home.'],
  ['Test against reality', 'I judge a model by how it performs on the decisions people will actually make.'],
]
export function PersonalNotes() {
  const [topic, choose] = useState(0)
  return (
    <div className="personal-notes" data-reveal>
      <div className="notes-index" role="group" aria-label="More about Muhsin">
        {['How I work', 'Currently exploring', 'Beyond the code', 'What’s next'].map((label, i) => (
          <button type="button" key={label} aria-pressed={topic === i} onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="notes-page" key={topic} aria-live="polite">
        {topic === 0 ? (
          <ol>
            {principles.map(([name, copy], i) => (
              <li key={name}>
                <span>0{i + 1}</span>
                <h3>{name}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        ) : topic === 1 ? (
          <p>
            How can a 3D experience feel just as responsive on a phone as it does on a laptop? I’m exploring that
            question through <ProjectLink id="aurelia">interactive spaces</ProjectLink> and{' '}
            <ProjectLink id="strata">scroll-driven animation</ProjectLink>.
          </p>
        ) : topic === 2 ? (
          <p>
            Outside work, I like to get to the gym and put in a good workout. I also enjoy meeting new people,
            especially when there’s time to get past the introductions and really get to know each other.
          </p>
        ) : (
          <p>
            I’m looking for engineering and data science roles where I can follow an idea from the first experiment
            through to launch. <a href="#contact">Get in touch ↗</a>
          </p>
        )}
      </div>
    </div>
  )
}
