import { useEffect, useState } from 'react'
import { portfolio } from '../content/portfolio'
import { estimateSurge } from '../world/surgeModel'
import { useWorld } from '../world/store'

const examples = [0.09, 0.24, 0.36, 0.28, 0.5, 0.33, 0.68, 0.46, 0.78, 0.69, 0.85, 0.94]
const actual = new Set([2, 5, 6, 8, 10, 11])
export function classify(threshold: number) {
  const flagged = examples.map((score) => score >= threshold)
  const hits = flagged.filter((flag, i) => flag && actual.has(i)).length
  return { flagged, hits, falseAlarms: flagged.filter(Boolean).length - hits }
}
export function Workshop() {
  const [churn, setChurn] = useState(false)
  const [limit, setLimit] = useState(50)
  const [rain, setRain] = useState(false)
  const [hour, setHour] = useState(18)
  const { flagged, hits, falseAlarms } = classify(limit / 100)
  const rates = Array.from(
    { length: 24 },
    (_, hour) => 100 * estimateSurge({ hour, isRaining: rain, zone: 'cbd' }).probability,
  )
  const target = portfolio.projects.findIndex((p) => p.exhibit === (churn ? 'churn' : 'rides'))
  return (
    <div id="playground" className="workbench" data-reveal>
      <div>
        <small>Engineering playground</small>
        <h3>{churn ? 'Who gets a call?' : 'When should you ride?'}</h3>
        <div className="switches">
          <button aria-pressed={!churn} onClick={() => setChurn(false)}>
            Surge pricing
          </button>
          <button aria-pressed={churn} onClick={() => setChurn(true)}>
            Churn detection
          </button>
        </div>
        <p>
          {churn
            ? 'Move the threshold to decide which customers to contact. Gold marks the six who left. The twelve scores are illustrative.'
            : 'Explore the estimated chance of surge pricing in Nairobi’s CBD. The calculation uses published trip summaries from my analysis.'}
        </p>
        <button className="text-link" onClick={() => useWorld.getState().focusProject(target)}>
          Explore the project ↗
        </button>
      </div>
      <div className="experiment">
        <output aria-live="polite">
          {churn
            ? hits + ' of 6 detected · ' + falseAlarms + ' false alarms'
            : rates[hour]!.toFixed(1) + '% surge chance'}
        </output>
        <div className="histogram" data-churn={churn} aria-hidden="true">
          {(churn ? examples.map((x) => 100 * x) : rates).map((v, i) => (
            <i
              key={i}
              data-on={churn ? flagged[i] : i === hour}
              data-left={churn && actual.has(i)}
              style={{ height: v + '%' }}
            />
          ))}
          {churn && <b style={{ bottom: limit + '%' }} />}
        </div>
        <div className="chart-scale" aria-hidden="true">
          {(churn ? ['01', '06', '12'] : ['00', '06', '12', '18', '23']).map((n) => (
            <span key={n}>{n}</span>
          ))}
        </div>
        <label>
          {churn
            ? 'Decision threshold · ' + limit + '%'
            : 'Pickup hour · ' + String(hour).padStart(2, '0') + ':00 EAT'}
          <input
            type="range"
            min={churn ? 5 : 0}
            max={churn ? 95 : 23}
            value={churn ? limit : hour}
            onChange={(e) => (churn ? setLimit : setHour)(+e.target.value)}
          />
        </label>
        {churn ? (
          <p>Bright bars trigger a call. Lower the threshold to catch more departures.</p>
        ) : (
          <div className="switches">
            {['Dry', 'Rain'].map((label, i) => (
              <button key={label} aria-pressed={rain === !!i} onClick={() => setRain(!!i)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const handle = portfolio.profile.socials
  .find((s) => s.label === 'GitHub')!
  .href.split('/')
  .pop()!
type Repo = { name: string; language: string | null; pushed_at: string }
type Activity = { created_at: string; type: string; repo: { name: string } }
type Feed = { repos: Repo[]; events: Activity[]; date: number }
let cache: Feed | undefined
async function read<T>(path: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch('https://api.github.com/users/' + handle + '/' + path, {
    signal,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  })
  if (!response.ok) throw Error('Unavailable')
  const body = await response.json()
  if (!Array.isArray(body)) throw Error('Invalid feed')
  return body
}
const day = 86400000
export function ActivityPanel() {
  const [filter, selectType] = useState('All')
  const [feed, show] = useState<Feed>()
  const [error, fail] = useState(false)
  const [loading, busy] = useState(false)
  const [request, refresh] = useState(0)
  useEffect(() => {
    const panel = document.getElementById('activity')
    if (!panel) return
    const controller = new AbortController()
    let disposed = false
    async function load() {
      const timeout = window.setTimeout(() => controller.abort(), 9000)
      busy(true)
      fail(false)
      try {
        if (!cache || Date.now() - cache.date > 300000 || request) {
          const [repos, events] = await Promise.all([
            read<Repo>('repos?sort=pushed&per_page=12', controller.signal),
            read<Activity>('events/public?per_page=100', controller.signal),
          ])
          cache = { repos, events, date: Date.now() }
        }
        if (!controller.signal.aborted) show(cache)
      } catch {
        if (!disposed) fail(true)
      } finally {
        clearTimeout(timeout)
        if (!disposed) busy(false)
      }
    }
    if (request || !window.IntersectionObserver) {
      void load()
      return () => {
        disposed = true
        controller.abort()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect()
        void load()
      }
    })
    observer.observe(panel)
    return () => {
      disposed = true
      observer.disconnect()
      controller.abort()
    }
  }, [request])
  const events = (feed?.events ?? []).filter(
    (e) => e.type && e.repo?.name && Number.isFinite(Date.parse(e.created_at)),
  )
  const types = ['All', ...new Set(events.map((e) => e.type))]
  const selected = types.includes(filter) ? filter : 'All'
  const visible = events.filter((e) => selected === 'All' || e.type === selected)
  const describe = (type: string) => type.replace(/Event$/, '').replace(/([a-z])([A-Z])/g, '$1 $2')
  const today = Math.floor((feed?.date ?? Date.now()) / day)
  const days = Array.from({ length: 28 }, (_, i) => today - 27 + i)
  const counts = days.map(
    (d) => feed?.events.filter((e) => Math.floor(Date.parse(e.created_at) / day) === d).length ?? 0,
  )
  const total = counts.reduce((n, v) => n + v, 0)
  const peak = Math.max(1, ...counts)
  const stamp = (ms: number) =>
    new Date(ms).toLocaleDateString('en-GB', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  return (
    <div id="activity" className="workbench public-work" data-reveal>
      <div>
        <small>GitHub · @{handle}</small>
        <h3>In the open</h3>
        {feed && (
          <>
            <div className="history" aria-hidden="true">
              {counts.map((n, i) => (
                <i
                  key={i}
                  title={stamp(days[i]! * day) + ' · ' + n + ' events'}
                  style={{ height: 6 + (n / peak) * 94 + '%', opacity: n ? 1 : 0.25 }}
                />
              ))}
            </div>
            <p>
              {total} public {total === 1 ? 'event' : 'events'} · {stamp(days[0]! * day)} – {stamp(today * day)}{' '}
              UTC
            </p>
            {feed.events[0]?.repo?.name && (
              <div className="last-push">
                Latest ·{' '}
                {feed.events[0].type
                  .replace(/Event$/, '')
                  .replace(/([a-z])([A-Z])/g, '$1 $2')
                  .toLowerCase()}{' '}
                · {feed.events[0].repo.name}
              </div>
            )}
            {events.length > 0 && (
              <details className="event-log">
                <summary>Browse public activity</summary>
                <label>
                  Event type{' '}
                  <select value={selected} onChange={(e) => selectType(e.target.value)}>
                    {types.map((t) => (
                      <option key={t} value={t}>
                        {describe(t)}
                      </option>
                    ))}
                  </select>
                </label>
                <ol>
                  {visible.slice(0, 6).map((event, i) => (
                    <li key={event.created_at + i}>
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={'https://github.com/' + event.repo.name.split('/').map(encodeURIComponent).join('/')}
                      >
                        {event.repo.name} ↗
                      </a>
                      <small>
                        {describe(event.type)} · {stamp(Date.parse(event.created_at))}
                      </small>
                    </li>
                  ))}
                </ol>
                <small>
                  Updated {new Date(feed.date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}{' '}
                  · Latest {Math.min(visible.length, 6)} matching events
                </small>
              </details>
            )}
            <small>{feed.events.length === 100 ? 'Latest 100 events · ' : ''}Public activity only</small>
          </>
        )}
        {error && <p>GitHub activity is unavailable. You can still browse my repositories.</p>}
        <div>
          <a className="text-link" href={'https://github.com/' + handle} target="_blank" rel="noreferrer">
            View GitHub ↗
          </a>{' '}
          <button className="text-link" disabled={loading} onClick={() => refresh((n) => n + 1)}>
            {loading ? 'Refreshing…' : error ? 'Retry' : 'Refresh'}
          </button>
        </div>
      </div>
      <div>
        <small>{error && !feed ? 'Selected repositories' : 'Recently pushed repositories'}</small>
        {feed ? (
          feed.repos.slice(0, 4).map((r) => (
            <a
              className="repo"
              key={r.name}
              href={'https://github.com/' + handle + '/' + encodeURIComponent(r.name)}
              target="_blank"
              rel="noreferrer"
            >
              <strong>{r.name} ↗</strong>
              <span>
                {r.language && r.language + ' · '}
                {stamp(Date.parse(r.pushed_at))}
              </span>
            </a>
          ))
        ) : error ? (
          portfolio.projects
            .filter((p) => p.repoUrl)
            .slice(0, 4)
            .map((p) => (
              <a key={p.title} className="repo" href={p.repoUrl}>
                {p.title} ↗
              </a>
            ))
        ) : (
          <p>Loading public activity…</p>
        )}
        {feed && !feed.repos.length && <p>No public repositories found.</p>}
      </div>
    </div>
  )
}
