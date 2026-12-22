import { useState } from 'react'
import { portfolio } from '../content/portfolio'
import { useWorld } from '../world/store'

export function Signature({ finish = false }: { finish?: boolean } = {}) {
  return (
    <svg className="autograph" viewBox="0 0 305 80" aria-label="Muhsin Ahmed" role="img" data-reveal>
      {finish && (
        <g className="ribbon-sign" aria-hidden="true">
          {Array.from({ length: 52 }, (_, i) => (
            <path
              key={i}
              stroke={i % 3 ? '#f2d091' : '#a6decc'}
              strokeWidth="2.6"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
      <path
        pathLength="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 58 Q15 68 36 15 Q40 8 37 24 L31 54 Q59 1 57 16 C54 30 37 81 63 40 Q55 63 73 39 Q66 60 82 44 C112 -5 92 3 80 54 Q99 31 94 48 Q93 56 105 43 C124 26 100 42 109 49 Q111 54 102 55 L126 39 Q113 68 138 39 L134 53 Q152 31 148 46 T165 44 M129 29 l1 -2 M151 63 Q163 57 194 12 L184 57 M163 44 L200 39 C230 -9 210 10 197 53 Q214 31 210 48 T224 39 L219 53 Q235 32 231 50 Q247 32 242 48 T256 46 C272 35 252 34 253 48 Q255 57 278 42 C271 35 260 57 273 51 Q298 21 296 12 Q278 39 282 49 T301 39 M77 71 Q147 55 272 63"
      />
    </svg>
  )
}

const outline =
  'M98 18 L135 24 153 42 189 54 222 50 242 66 269 62 308 40 318 66 295 96 294 219 307 231 279 246 253 283 236 324 201 307 194 294 61 219 58 205 42 202 65 165 82 136 57 83 71 57 61 41Z'
export function Atlas({ tour }: { tour?: number }) {
  const [pin, set] = useState(0)
  const active = tour === undefined ? pin : Number(tour > 5)
  const index = portfolio.projects.findIndex((p) => p.exhibit === (active ? 'health' : 'rides'))
  return (
    <div className="atlas" id={tour === undefined ? 'kenya' : undefined}>
      <svg
        viewBox="0 0 360 360"
        aria-hidden="true"
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty('--lean', ((e.clientX - b.left) / b.width - 0.5) * 16 + 'deg')
        }}
        onPointerLeave={(e) => e.currentTarget.style.removeProperty('--lean')}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            transform={'translate(0 ' + (8 - i) * 2 + ')'}
            d={outline}
            fill={i === 8 ? '#17574a' : '#10352e'}
            stroke={i === 8 ? '#d6b774' : '#447467'}
            strokeWidth=".7"
          />
        ))}
        <clipPath id={tour === undefined ? 'land' : 'film-land'}>
          <path d={outline} />
        </clipPath>
        <g
          clipPath={tour === undefined ? 'url(#land)' : 'url(#film-land)'}
          fill="none"
          stroke="#acd7be"
          opacity=".32"
        >
          {Array.from({ length: 40 }, (_, i) => (
            <ellipse
              key={i}
              cx="112"
              cy="145"
              rx={10 + i * 7}
              ry={6 + i * 5}
              transform="rotate(42 112 145)"
              strokeWidth=".7"
            />
          ))}
        </g>
        <path d="M154 204 Q245 160 251 291" stroke="#f1cf8c" strokeDasharray="4 4" fill="none" />
        {['Nairobi', 'Mombasa'].map((city, i) => (
          <g
            key={city}
            transform={i ? 'translate(251 291)' : 'translate(154 204)'}
            onClick={() => set(i)}
            style={{ cursor: 'pointer' }}
          >
            <circle r={active === i ? 14 : 8} fill="#efc882" opacity=".38" />
            <circle r="5" fill="#ffe0a1" />
            <text x="-12" y="4" textAnchor="end" fontSize="14" fill="white">
              {city}
            </text>
          </g>
        ))}
      </svg>
      <div>
        <small>Kenya &nbsp; / &nbsp; Field notes</small>
        <h3>{active ? 'Mombasa' : 'Nairobi'}</h3>
        <p>
          {active
            ? 'Bringing county health data together to support public health decisions.'
            : 'My home base. Here I studied how the weather, time and pickup location shape the price of a ride.'}
        </p>
        {tour === undefined && (
          <>
            <div>
              {['Nairobi', 'Mombasa'].map((name, i) => (
                <button key={name} aria-pressed={i === active} onClick={() => set(i)}>
                  {name}
                </button>
              ))}
            </div>
            {!active && (
              <a className="journey-note" href="#journey">
                Nairobi · Study & work timeline ↑
              </a>
            )}
            <button onClick={() => useWorld.getState().focusProject(index)}>
              {active ? 'Explore public health data' : 'Explore ride pricing'} ↗
            </button>
          </>
        )}
      </div>
    </div>
  )
}
