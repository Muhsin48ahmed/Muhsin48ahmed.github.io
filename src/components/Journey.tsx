import { portfolio } from '../content/portfolio'
import { Atlas } from './Atlas'
import { getViewMode } from '../content/viewMode'
import { useState } from 'react'
import { journeyStopId } from '../content/sections'
import type { Milestone } from '../content/types'
import { SectionHeader } from './SectionHeader'

export const related: Record<string, string> = {
  'One Stop Development': 'civic',
  'Faras Cabs': 'rides',
  'Moringa School': 'churn',
  'USIU-Africa': 'stream',
}
const route = 'M402 95 C324 45 324 201 181 234 S456 246 365 385 S216 381 129 502'
const stops = [
  [402, 95],
  [181, 234],
  [365, 385],
  [129, 502],
] as const
// Sample each contour once. The paths stay fixed when a checkpoint changes.
const contours = [
  [395, 98, 237],
  [118, 471, 204],
  [552, 505, 190],
  [-10, 60, 119],
] as const
const paths = contours.flatMap(([cx, cy, radius]) =>
  Array.from({ length: 31 }, (_, index) => {
    const k = index + 1
    let d = ''
    for (let n = 0; n < 180; n++) {
      const t = (n * Math.PI) / 90,
        rad =
          ((radius * k) / 31) *
          (1 +
            0.17 * Math.sin(3 * t + k * 0.042) +
            0.08 * Math.sin(5 * t - 0.05 * k) +
            0.04 * Math.sin(9 * t + 0.08 * k))
      d += (n ? 'L' : 'M') + (cx + rad * Math.cos(t)).toFixed(1) + ' ' + (cy + rad * Math.sin(t) * 0.84).toFixed(1)
    }
    return <path key={cx + '-' + k} d={d + 'Z'} opacity={k % 5 === 0 ? 0.44 : 0.21} />
  }),
)
export function Journey({ items }: { items: Milestone[] }) {
  const [active, setActive] = useState(() => {
    const linked = items.findIndex((_, i) => location.hash === '#' + journeyStopId(i))
    return linked < 0 ? items.length - 1 : linked
  })
  const entries = items.map((item, i) => ({ item, i })).reverse()
  return (
    <section id="journey" aria-labelledby="journey-title">
      {getViewMode() !== 'classic' && (
        <div className="career-reel" aria-label="Career chapters" role="group">
          {items.map((item, i) => (
            <button
              key={item.org}
              aria-pressed={active === i}
              onClick={() => {
                setActive(i)
                document.getElementById(journeyStopId(i))?.scrollIntoView({
                  block: 'center',
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                })
              }}
            >
              <span className="sr-only">Jump to </span>
              <span>0{i + 1}</span>
              <small>{item.period}</small>
              <strong>{item.org}</strong>
            </button>
          ))}
        </div>
      )}
      <div className="split">
        <div>
          <SectionHeader id="journey" title="The journey" />
          <div data-reveal>
            {entries.map(({ item, i }) => {
              const example = portfolio.projects.find((p) => p.exhibit === related[item.org])
              return (
                <article className="milestone" data-current={active === i} id={journeyStopId(i)} key={item.org}>
                  <h3>
                    <button
                      className="row"
                      aria-expanded={active === i}
                      aria-controls={'entry-' + i}
                      onClick={() => setActive(active === i ? -1 : i)}
                    >
                      <span>
                        <span className="period">{item.period}</span> {item.org}
                      </span>
                      <span aria-hidden="true">{active === i ? '−' : '+'}</span>
                    </button>
                  </h3>
                  <div id={'entry-' + i} className="entry" inert={active !== i}>
                    <div>
                      <p>{item.title}</p>
                      <ul>
                        {item.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                      <div className="category">{item.stack.join(' · ')}</div>
                      {item.kind === 'work' && getViewMode() !== 'classic' && (
                        <details className="role-study">
                          <summary>Inside the role</summary>
                          {item.org === 'Faras Cabs' ? (
                            <>
                              <h4>Making ride data useful</h4>
                              <p>
                                I cleaned operational records and built Power BI dashboards so the team could
                                compare ride patterns with revenue trends. I paired those dashboards with regular
                                reports for business decisions.
                              </p>
                              <p>
                                On the product side, I built responsive React screens and contributed to the
                                backend and database.
                              </p>
                            </>
                          ) : (
                            <>
                              <h4>From application to verification</h4>
                              <p>
                                I integrated eBirr payments and built document generation in Somali, Amharic and
                                English. A QR code lets someone check an issued document against the platform.
                              </p>
                              <p>
                                Search went from over ten minutes to under two seconds. The platform has handled
                                over 20,000 payments.
                              </p>
                            </>
                          )}
                        </details>
                      )}
                      {example && getViewMode() !== 'classic' && (
                        <a className="related-work" href={'#work-' + (example.featured ?? example.exhibit)}>
                          <img loading="lazy" alt="" src={example.charts?.[0]?.src ?? example.cover} />
                          <span>
                            <small>Related work</small>
                            {example.title}
                          </span>{' '}
                          ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
        <div className="map" data-reveal role="group" aria-label="Career milestones">
          <svg viewBox="0 0 600 600" aria-hidden="true" id="terrain">
            <defs>
              <mask id="route-ink" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
                <path
                  d={route}
                  pathLength="1"
                  stroke="white"
                  fill="none"
                  strokeWidth="8"
                  strokeDasharray="1"
                  className="route-trace"
                />
              </mask>
            </defs>
            <g stroke="#aacca9" strokeWidth=".9">
              {paths}
            </g>
            <path d={route} mask="url(#route-ink)" stroke="#edd39a" strokeWidth="2.2" strokeDasharray="5 5" />
            <path
              className="compass"
              d={route}
              stroke="#ffdfa0"
              strokeWidth="10"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="0 2"
            />
          </svg>
          {entries.map(({ item, i }, n) => {
            const [x, y] = stops[n] ?? [300, 300]
            return (
              <button
                key={item.org}
                className="pin"
                style={{ left: x / 6 + '%', top: y / 6 + '%' }}
                aria-pressed={active === i}
                onClick={() => {
                  setActive(i)
                  if (innerWidth <= 800)
                    document.getElementById('journey')?.scrollIntoView({
                      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
                        ? 'instant'
                        : 'smooth',
                    })
                }}
              >
                <span>0{i + 1}</span> {item.org}
              </button>
            )
          })}
        </div>
      </div>
      {getViewMode() !== 'classic' && <Atlas />}
    </section>
  )
}
