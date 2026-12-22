import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'

const studies = [
  ['Ripple field', 'Two waves cross a pool of light. Move across the surface to shift their source.'],
  ['Relief', 'A terrain drawn in fine contour lines. Move across the map to lift a ridge.'],
  ['Folded brass', 'A fluted metal surface catches a moving reflection. Drag to turn it in the light.'],
] as const
export function DesignLab() {
  const [mode, select] = useState(0)
  const [strength, tune] = useState(54)
  const [failed, fail] = useState(() => !window.WebGL2RenderingContext || !window.IntersectionObserver)
  const reduced = usePrefersReducedMotion()
  const [playing, play] = useState(!reduced)
  const canvas = useRef<HTMLCanvasElement>(null)
  const inputs = useRef({ mode, strength, playing })
  const redraw = useRef<() => void>(() => {})
  useEffect(() => play(!reduced), [reduced])
  useEffect(() => {
    inputs.current = { mode, strength, playing }
    redraw.current()
  }, [mode, strength, playing])
  useEffect(() => {
    const el = canvas.current
    if (!el || failed || !window.IntersectionObserver) return
    let closed = false,
      dispose: (() => void) | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        import('../world/designLab')
          .then(({ mountLab }) => {
            if (closed) return
            const lab = mountLab(
              el,
              () => inputs.current,
              () => fail(true),
            )
            redraw.current = lab.wake
            dispose = lab.dispose
          })
          .catch(() => {
            if (!closed) fail(true)
          })
      },
      { rootMargin: '160px' },
    )
    observer.observe(el)
    return () => {
      closed = true
      observer.disconnect()
      dispose?.()
    }
  }, [failed])
  return (
    <section className="design-lab" id="design-lab" aria-labelledby="lab-heading" data-reveal>
      <div className="lab-copy">
        <small>Experiments　 /　 0{mode + 1} of 03</small>
        <h3 id="lab-heading">
          Design <i>lab</i>
        </h3>
        <div role="group" aria-label="Visual studies">
          {studies.map(([title], i) => (
            <button key={title} aria-pressed={i === mode} onClick={() => select(i)}>
              {title}
            </button>
          ))}
        </div>
        <p aria-live="polite">{failed ? 'Static preview. WebGL is unavailable.' : studies[mode]![1]}</p>
        {!failed && (
          <>
            <label>
              Intensity{' '}
              <input
                type="range"
                min="0"
                max="100"
                value={strength}
                onChange={(e) => tune(Number(e.target.value))}
              />
              <output>{strength}%</output>
            </label>
            <button className="lab-play" onClick={() => play(!playing)}>
              {playing ? 'Pause study' : 'Play study'}
            </button>
          </>
        )}
      </div>
      <div className="lab-screen" data-study={mode}>
        {!failed && <canvas ref={canvas} aria-label={studies[mode]![0] + ' interactive shader'} />}
      </div>
    </section>
  )
}
