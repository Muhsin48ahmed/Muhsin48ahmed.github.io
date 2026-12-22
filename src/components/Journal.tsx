import { useState } from 'react'
import { portfolio } from '../content/portfolio'
import { useWorld } from '../world/store'

const entries = [
  {
    id: 'civic',
    topic: 'Public services',
    title: 'What happens to a permit when the rules change?',
    lead: 'A permit can sit in a review queue longer than the rule that put it there. If the approval route changes on Friday, which route should a Thursday application follow?',
    detail:
      'The platform separates the route from the service. Departments can configure different approval steps in a shared workflow engine. Versioning gives each route an identity, so a reviewer can trace which rules applied to a record.',
    lesson:
      'When the rules can change, store the version alongside the decision. A log of the final result alone leaves the most important question unanswered.',
    diagram: ['Application', 'Route version', 'Review', 'Verified record'],
  },
  {
    id: 'rides',
    topic: 'Machine learning',
    title: 'What can a model know before pickup?',
    lead: 'Imagine asking for a fare estimate in Nairobi at 7 pm. The trip record will eventually include details that are impossible to know while the rider is waiting.',
    detail:
      'For the surge study, I restricted the inputs to information available before pickup. I split trips in time order, compared six classifiers and calibrated the XGBoost probabilities. That makes the evaluation closer to predicting tomorrow’s rides.',
    lesson:
      'Predicting whether surge pricing will apply is a different problem from estimating how much extra a rider will pay. The first model reached 0.78 ROC-AUC. The surcharge amount remained unreliable.',
    diagram: ['Pickup context', 'Time split', 'XGBoost', 'Calibration'],
  },
  {
    id: 'aero',
    topic: '3D commerce',
    title: 'Keeping a sneaker consistent from screen to floor',
    lead: 'A shopper picks a finish for each of eight parts. The web viewer, cart and AR preview all need to agree on exactly which shoe that shopper designed.',
    detail:
      'Aero Runner uses a shared description of each surface. The browser renderer and the AR viewer interpret the same choices. Pricing stays separate from rendering and uses integer cents, so changing the camera cannot change the total.',
    lesson:
      'Sharing a small configuration also lets the site defer AR code until someone asks to place the shoe in a room. The trade-off is a download on first use.',
    diagram: ['Part', 'Surface spec', 'Web & AR', 'Cart'],
  },
]
export function Journal() {
  const [active, choose] = useState(0)
  const entry = entries[active]!
  const index = portfolio.projects.findIndex((p) => p.exhibit === entry.id)
  return (
    <section className="journal" id="journal" aria-labelledby="journal-title" data-reveal>
      <div>
        <small>Engineering journal</small>
        <h3 id="journal-title">
          Field <i>notes</i>
        </h3>
        <nav aria-label="Journal entries">
          {entries.map((row, i) => (
            <button key={row.id} aria-pressed={active === i} onClick={() => choose(i)}>
              0{i + 1}　{row.topic}
            </button>
          ))}
        </nav>
      </div>
      <article key={entry.id}>
        <h4>{entry.title}</h4>
        <p>{entry.lead}</p>
        <details>
          <summary>Read the engineering note</summary>
          <ol>
            {entry.diagram.map((label) => (
              <li key={label}>{label}</li>
            ))}
          </ol>
          <p>{entry.detail}</p>
          <p>{entry.lesson}</p>
          <button onClick={() => useWorld.getState().focusProject(index)}>
            Explore {portfolio.projects[index]?.title} ↗
          </button>
        </details>
      </article>
    </section>
  )
}
