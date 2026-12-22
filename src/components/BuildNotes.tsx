import type { Project } from '../content/types'
import { decisions, outcomes } from '../content/decisions'
export function BuildNotes({ project, expanded }: { project: Project; expanded?: boolean }) {
  const [decision, trade] = decisions[project.exhibit]
  return (
    <details open={expanded} className="build-notes">
      <summary>{expanded ? 'Engineering decisions' : 'Behind the build'}</summary>
      <dl>
        {[
          ['Design decision', decision],
          ['Trade-off', trade],
          ['Outcome', outcomes[project.exhibit]],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
