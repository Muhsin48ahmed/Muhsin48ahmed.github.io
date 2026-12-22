import { useState } from 'react'
import type { Project } from '../content/types'

const workflow = [
  [
    'Apply',
    '53,000+ applications',
    'A configurable approval route sends each application through the required review steps.',
  ],
  ['Pay', '20,000+ payments', 'Applicants can pay for public services through eBirr mobile money.'],
  [
    'Verify',
    '16,000+ documents',
    'A QR code lets recipients verify certificates issued in Somali, Amharic or English.',
  ],
]

export function CivicWorkflow() {
  const [step, select] = useState(0)
  const [seconds, scrub] = useState(2)
  const [, metric, detail] = workflow[step]!
  return (
    <section className="workflow" aria-label="Public service workflow">
      <div>
        {workflow.map(([label], i) => (
          <button key={label} aria-pressed={step === i} onClick={() => select(i)}>
            0{i + 1} · {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <strong>{metric}</strong>
        <p>{detail}</p>
      </div>
      <details className="benchmark">
        <summary>Compare search speed</summary>
        <p>Illustrative replay · Sample permit KE-042</p>
        <label>
          Elapsed time · {Math.floor(seconds / 60)}m {seconds % 60}s
          <input type="range" min="0" max="600" value={seconds} onChange={(e) => scrub(+e.target.value)} />
        </label>
        {(
          [
            ['Before · over 10 minutes', 600],
            ['After · under 2 seconds', 2],
          ] as const
        ).map(([name, duration]) => (
          <div key={name}>
            <span>{name}</span>
            <progress value={Math.min(seconds, duration)} max={duration} />
            <em>
              {seconds === 0
                ? 'Ready'
                : duration === 2 && seconds >= 2
                  ? 'Found KE-042'
                  : duration === 600 && seconds === 600
                    ? 'Still searching…'
                    : 'Searching…'}
            </em>
          </div>
        ))}
        <button onClick={() => scrub(2)}>At 2 seconds</button>
        <button onClick={() => scrub(600)}>At 10 minutes</button>
      </details>
    </section>
  )
}

export function StudyCharts({ project }: { project: Project }) {
  const [active, select] = useState(0)
  const labels =
    project.exhibit === 'rides' ? ['Map', 'Hour & day', 'Model accuracy'] : ['Model curves', 'Confusion matrix']
  const chart = project.charts![active]!
  return (
    <section className="study-charts" aria-label="Study results">
      <div>
        {labels.map((label, i) => (
          <button key={label} onClick={() => select(i)} aria-pressed={active === i}>
            {label}
          </button>
        ))}
      </div>
      <a href={chart.src} target="_blank" rel="noreferrer">
        <img src={chart.src} alt={chart.alt} width={chart.width} height={chart.height} loading="lazy" />
        <span>Open full chart ↗</span>
      </a>
    </section>
  )
}
