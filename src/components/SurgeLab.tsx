import { useEffect, useState } from 'react'
import type { Shot } from '../world/showroom'
import type { Project } from '../content/types'
import scores from '../world/rideScores.json'
import { useWorld } from '../world/store'
import { SURGE_ZONES, estimateSurge, type SurgeZone } from '../world/surgeModel'

const HOURS = 23
const formatHour = (h: number) => `${String(h).padStart(2, '0')}:00`

/** Interactive explorer of the capstone's findings: pick conditions, see the estimated surge likelihood. */
export function SurgeLab({
  project,
  onTrip,
}: { project?: Project; onTrip?: (shot: Omit<Shot, 'step'>) => void } = {}) {
  const [comparison, pin] = useState<{ label: string; score: number } | null>(null)
  const [hour, setHour] = useState(19)
  const [isRaining, setIsRaining] = useState(false)
  const [zone, setZone] = useState<SurgeZone>('inner')
  const setSurgeProbability = useWorld((s) => s.setSurgeProbability)
  const { probability, drivers } = estimateSurge({ hour, isRaining, zone })

  useEffect(() => {
    onTrip?.({ hour, rain: isRaining, zone, risk: probability })
    setSurgeProbability(probability)
  }, [probability, setSurgeProbability, hour, zone, isRaining, onTrip])
  useEffect(() => () => setSurgeProbability(null), [setSurgeProbability])

  const hourly = scores[zone].slice(isRaining ? 24 : 0, isRaining ? 48 : 24)
  const pickup = { cbd: 'Kencom', inner: 'Westlands', outer: 'Karen' }[zone]
  return (
    <section
      aria-label="Surge lab"
      className="mt-6 rounded-2xl border border-accent-light/30 bg-accent-light/5 p-4"
    >
      <p className="eyebrow">Surge lab · Nairobi</p>
      <div className="districts">
        <svg
          viewBox="0 0 360 210"
          preserveAspectRatio="none"
          aria-label="Nairobi pickup hotspots, north up"
          role="img"
        >
          <image href="/charts/pickups.svg" width="360" height="210" />
          <path d="M193 80L154 44M218 103L263 124M85 173L106 152" fill="none" stroke="currentColor" />
          {[
            [193, 80],
            [218, 103],
            [85, 173],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === ['inner', 'cbd', 'outer'].indexOf(zone) ? 7 : 4}
              stroke="currentColor"
              fill="#de9c36"
            />
          ))}
        </svg>
        {(['inner', 'cbd', 'outer'] as const).map((z, i) => (
          <button key={z} aria-pressed={zone === z} onClick={() => setZone(z)}>
            {['Westlands', 'Kencom', 'Karen'][i]} ·{' '}
            {Math.round(estimateSurge({ hour, isRaining, zone: z }).probability * 100)}%
          </button>
        ))}
        <small>Pickup hotspots · N ↑</small>
      </div>
      <p className="mt-4 text-sm">Area estimate{project ? ' · Illustrative city and traffic' : ''}</p>
      <div className="mt-3 flex items-end justify-between gap-4">
        <p role="status" aria-live="polite" className="font-display text-5xl font-bold text-type tabular-nums">
          {Math.round(probability * 100)}%
          <span className="mt-1 block font-mono text-[11px] font-normal tracking-wide text-body">
            chance a trip is surge-priced
          </span>
        </p>
        <ul className="space-y-0.5 text-right font-mono text-[11px] text-body">
          {drivers.map((d) => (
            <li key={d.label}>
              {d.label}{' '}
              <span className={d.lift > 1 ? 'text-rose' : d.lift < 1 ? 'text-accent-light' : 'text-dim'}>
                ×{d.lift.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <label className="mt-4 block text-xs text-body">
        Hour of day <span className="float-right font-mono text-type">{formatHour(hour)}</span>
        <input
          type="range"
          min={0}
          max={HOURS}
          step={1}
          value={hour}
          onChange={(e) => setHour(Number(e.target.value))}
          className="surge-range mt-2 w-full"
        />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={isRaining}
          aria-label="Rain"
          onClick={() => setIsRaining((v) => !v)}
          className={`chip transition ${isRaining ? 'border-accent-light text-type' : ''}`}
        >
          {isRaining ? '🌧 raining' : '☀ dry'}
        </button>
        <label className="text-xs text-body">
          Zone{' '}
          <select
            value={zone}
            onChange={(e) => setZone(e.target.value as SurgeZone)}
            className="chip ml-1 cursor-pointer appearance-none bg-ink/60 pr-6 text-type"
          >
            {(Object.keys(SURGE_ZONES) as SurgeZone[]).map((key) => (
              <option key={key} value={key}>
                {SURGE_ZONES[key].label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-4 text-[11px] leading-relaxed text-dim">
        Area estimates combine published peak, rain and pickup cluster rates across 3.7M trips.
      </p>
      <div className="scores">
        <p className="eyebrow">Calibrated XGBoost · Sample trip</p>
        <p>
          {pickup} → JKIA <strong>{(hourly[hour]! * 100).toFixed(2)}%</strong>
        </p>
        <div aria-label="Choose an hour">
          {hourly.map((score, i) => (
            <button
              key={i}
              aria-pressed={i === hour}
              aria-label={formatHour(i) + ' · ' + (score * 100).toFixed(2) + '%'}
              title={formatHour(i)}
              onClick={() => setHour(i)}
            >
              <span style={{ height: score * 1400 + '%' }} />
            </button>
          ))}
        </div>
        <small>
          00:00 <span>12:00</span> 23:00
        </small>
        <button
          className="pin-trip"
          onClick={() =>
            pin(
              comparison
                ? null
                : {
                    label: pickup + ' · ' + formatHour(hour) + (isRaining ? ' · rain' : ' · dry'),
                    score: hourly[hour]!,
                  },
            )
          }
        >
          {comparison ? 'Clear comparison' : 'Pin trip to compare'}
        </button>
        {comparison && (
          <p aria-live="polite">
            Compared with {comparison.label} ({(comparison.score * 100).toFixed(2)}%), this trip is{' '}
            {Math.abs((hourly[hour]! - comparison.score) * 100).toFixed(2)} percentage points{' '}
            {hourly[hour]! >= comparison.score ? 'higher' : 'lower'}.
          </p>
        )}
        <p>
          Precomputed surge probabilities for 19 June 2024, Nairobi time. Change the zone, hour or rain to compare
          trips to the airport. These are model scenarios, not live fares.
        </p>
      </div>
    </section>
  )
}
