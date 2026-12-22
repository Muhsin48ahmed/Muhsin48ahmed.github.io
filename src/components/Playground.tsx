import { Villa } from './Villa'
import { Cabin } from './Cabin'
import { useState } from 'react'
import type { Styling } from '../world/showroom'
import type { Project } from '../content/types'
const paints = [
  ['Obsidian Black', '#1b1b1c'],
  ['Pearl White', '#edeae1'],
  ['Selenite Grey', '#797b81'],
  ['Emerald Green', '#154139'],
  ['Midnight Blue', '#19355b'],
  ['Carmine Red', '#9f2028'],
] as const
const flavors = [
  ['Yuzu Quartz', '#a8c21a'],
  ['Ochre Mango', '#de6a1c'],
  ['Basalt Cassis', '#4a2a7a'],
  ['Glacier Mint', '#1c8a81'],
] as const

export function Playground({
  project,
  style,
  update,
}: {
  project: Project
  style: Styling
  update: (s: Styling) => void
}) {
  const id = project.exhibit
  const [inside, enter] = useState(false)
  const [part, change] = useState('Accents')
  if (id === 'aurelia') return <Villa url={project.demoUrl} />
  const gloss = part === 'Accents' ? style.gloss : style.finishes?.[part]
  const options =
    id === 'onyx'
      ? paints
      : id === 'strata'
        ? flavors
        : ([
            ['Copper', '#ff602e'],
            ['Ice', '#5bc4f2'],
            ['Sand', '#c69858'],
            ['Ink', '#182936'],
          ] as const)
  return (
    <div className="bench">
      <div>
        {id === 'onyx' && (
          <button aria-pressed={inside} onClick={() => enter(!inside)}>
            {inside ? 'Exterior' : 'Inside the G 63'}
          </button>
        )}
        {id === 'aero' && (
          <select aria-label="Shoe component" value={part} onChange={(e) => change(e.target.value)}>
            {['Accents', 'mesh', 'laces', 'sole', 'caps', 'inner', 'band', 'stripes', 'patch'].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        )}
        {!inside &&
          options.map(([label, color]) => (
            <button
              key={color}
              aria-pressed={(part === 'Accents' ? style.color : style.parts?.[part]) === color}
              onClick={() =>
                update(
                  part === 'Accents'
                    ? { ...style, label, color }
                    : { ...style, parts: { ...style.parts, [part]: color } },
                )
              }
            >
              <i style={{ background: color }} />
              {label}
            </button>
          ))}
      </div>
      {id === 'aero' && (
        <div>
          {['Matte', 'Metallic'].map((s, i) => (
            <button
              key={s}
              aria-pressed={!!gloss === !!i}
              onClick={() =>
                update(
                  part === 'Accents'
                    ? { ...style, gloss: !!i }
                    : { ...style, finishes: { ...style.finishes, [part]: !!i } },
                )
              }
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {id === 'onyx' && inside && <Cabin />}
      {id === 'aero' && (
        <button
          onClick={() => {
            update({})
            change('Accents')
          }}
        >
          Reset shoe
        </button>
      )}
      {id === 'onyx' && (
        <small>
          Adapted G63 by RADMATTER12 ·{' '}
          <a href="/models/car-credits.txt" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
        </small>
      )}
    </div>
  )
}
