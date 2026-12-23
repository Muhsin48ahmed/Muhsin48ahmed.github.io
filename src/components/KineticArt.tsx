import { previewImage } from '../media/cover'
import { useEffect, useRef, useState } from 'react'
import { getViewMode } from '../content/viewMode'
import type { ArtOptions } from '../world/kinetic'

export const forms = ['Orbit', 'Wave', 'Helix', 'MA']

export function KineticArt(props: ArtOptions) {
  const poster = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const options = useRef(props)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const enabled = getViewMode() !== 'classic' && !failed && !!window.WebGL2RenderingContext
  useEffect(() => {
    if (props.keyboard || props.clock !== undefined || getViewMode() === 'classic') return
    const done = () => window.dispatchEvent(new Event('art-ready'))
    if (ready) done()
    else if (!enabled) poster.current?.decode?.().then(done, () => {})
  }, [ready, enabled, props.keyboard, props.clock])
  const name = props.keyboard ? 'Keyboard' : forms[props.mode]!
  useEffect(() => {
    options.current = props
    canvas.current?.dispatchEvent(new Event('pose-change'))
  }, [props.mode, props.paused, props.reduced, props.push, props.clock, props.screen, props.onKey, props.keyboard])
  useEffect(() => {
    const element = canvas.current
    if (!element || !enabled) return
    let dispose: (() => void) | undefined
    let cancelled = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        import('../world/kinetic')
          .then(({ mountArt }) => {
            if (!cancelled)
              dispose = mountArt(
                element,
                options,
                () => setReady(true),
                () => setFailed(true),
              )
          })
          .catch(() => setFailed(true))
      },
      { rootMargin: '250px' },
    )
    observer.observe(element)
    return () => {
      cancelled = true
      observer.disconnect()
      dispose?.()
    }
  }, [enabled])
  return (
    <div className="art-stage">
      {(!ready || !enabled) && (
        <img
          ref={poster}
          onLoad={() => {
            if (!enabled && !props.keyboard && props.clock === undefined)
              window.dispatchEvent(new Event('art-ready'))
          }}
          {...previewImage(name === 'MA' ? '/ma.svg' : `/${name.toLowerCase()}.webp`)}
          alt=""
        />
      )}
      {enabled && (
        <canvas ref={canvas} aria-label={props.keyboard ? 'Interactive skills keyboard' : name + ' sculpture'} />
      )}
    </div>
  )
}
