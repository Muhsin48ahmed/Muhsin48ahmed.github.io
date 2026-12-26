import { isSite } from '../content/types'
import { CivicWorkflow, StudyCharts } from './ProjectEvidence'
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/csr/ArrowUpRight'
import type { Project } from '../content/types'
import type { Shot } from '../world/showroom'
import { BuildNotes } from './BuildNotes'
import { SurgeLab } from './SurgeLab'

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="action-button compact">
      {children} <ArrowUpRightIcon size={17} />
    </a>
  )
}

/** A project's full write-up: shared by the 3D close-up sheet and the classic view's cards. */
export function ProjectDetails({
  project,
  titleId,
  immersive,
  onTrip,
}: {
  project: Project
  titleId: string
  immersive?: boolean
  onTrip?: (shot: Omit<Shot, 'step'>) => void
}) {
  return (
    <>
      <h3 id={titleId} className="mt-4 font-display text-3xl font-bold text-type">
        {project.title}
      </h3>
      <p className="mt-2 font-display text-lg font-medium text-accent-light">{project.impact}</p>
      {immersive && project.exhibit === 'civic' && <CivicWorkflow />}
      {immersive && project.lab === 'surge' && <SurgeLab onTrip={onTrip} project={project} />}
      <p className="mt-4 leading-relaxed text-body">{project.summary}</p>

      <ul className="mt-5 space-y-2 text-sm text-body">
        {project.highlights.map((highlight) => (
          <li key={highlight} className="flex gap-3">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-accent-light" />
            {highlight}
          </li>
        ))}
      </ul>
      {immersive && <BuildNotes project={project} />}
      {immersive && (project.exhibit === 'churn' || project.exhibit === 'rides') ? (
        <StudyCharts project={project} />
      ) : (
        !(immersive && isSite(project.exhibit)) &&
        project.charts &&
        project.charts.length > 0 && (
          <ul className="mt-5 grid grid-cols-2 gap-2">
            {project.charts.map((chart, i) => (
              <li key={chart.src} className={i === 0 ? 'col-span-2' : ''}>
                <img
                  src={chart.src}
                  alt={chart.alt}
                  width={chart.width}
                  height={chart.height}
                  loading="lazy"
                  className="h-auto w-full rounded-xl border border-line bg-white/[0.03]"
                />
              </li>
            ))}
          </ul>
        )
      )}
      {!immersive && project.lab === 'surge' && <SurgeLab />}
      <ul className="mt-5 flex flex-wrap gap-1.5">
        {project.stack.map((tech) => (
          <li key={tech} className="chip">
            {tech}
          </li>
        ))}
      </ul>
      {(project.repoUrl || project.demoUrl) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {project.repoUrl && <ExternalLink href={project.repoUrl}>Code</ExternalLink>}
          {project.demoUrl && <ExternalLink href={project.demoUrl}>Live demo</ExternalLink>}
        </div>
      )}
    </>
  )
}
