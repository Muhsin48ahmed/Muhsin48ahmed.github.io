import { useState } from 'react'
import { Architecture } from './ProjectWorld'
import price from '../snippets/pricing.ts.txt?raw'
import can from '../snippets/can.js.txt?raw'
import surge from '../world/surgeModel.ts?raw'
import { estimateSurge } from '../world/surgeModel'
import { projectFilms } from './StudioFootage'
const files = [
  {
    id: 'rides',
    path: 'Nairobi / surgeModel.ts',
    source: surge.slice(surge.indexOf('export function estimateSurge')),
  },
  { id: 'aero', path: 'Aero / pricing.ts', source: price },
  { id: 'strata', path: 'STRATA / can.js', source: can },
] as const
export default function Workbench() {
  const [index, select] = useState(0)
  const [hour, time] = useState(19)
  const [cost, finish] = useState(0)
  const file = files[index]!
  return (
    <section className="devdesk" aria-label="Source explorer">
      <div className="quick-actions">
        {files.map((f, i) => (
          <button key={f.path} aria-pressed={i === index} onClick={() => select(i)}>
            {f.path}
          </button>
        ))}
      </div>
      <div className="desk-columns">
        <code tabIndex={0} data-lenis-prevent="">
          {file.source}
        </code>
        <div>
          {file.id === 'rides' ? (
            <label>
              Westlands · Dry · {hour}:00 →{' '}
              {Math.round(100 * estimateSurge({ hour, zone: 'inner', isRaining: false }).probability)}% surge risk
              <input
                aria-label="Preview hour"
                type="range"
                min={0}
                max={23}
                value={hour}
                onChange={(e) => time(+e.target.value)}
              />
            </label>
          ) : file.id === 'aero' ? (
            <label>
              One finish · {'$' + ((12900 + cost) / 100).toFixed(2)}{' '}
              <select aria-label="Preview finish" value={cost} onChange={(e) => finish(+e.target.value)}>
                {['Matte', 'Suede', 'Leather', 'Patent', 'Metallic'].map((s, i) => (
                  <option key={s} value={[0, 900, 1200, 1500, 1800][i]}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <video
              src={projectFilms.strata!.src}
              controls
              muted
              playsInline
              aria-label="STRATA assembly preview"
            />
          )}
          <Architecture key={file.id} id={file.id} />
        </div>
      </div>
    </section>
  )
}
