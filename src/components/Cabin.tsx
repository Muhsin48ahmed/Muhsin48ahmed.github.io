import { useEffect, useRef, useState } from 'react'
export function Cabin() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [angle, set] = useState(0)
  const [failed, fail] = useState(false)
  const draw = useRef<(angle: number) => void>(() => {})
  const yaw = useRef(0)
  const drag = useRef(0)
  useEffect(() => {
    yaw.current = angle
    draw.current(angle)
  }, [angle])
  useEffect(() => {
    let closed = false
    let dispose = () => {}
    import('three')
      .then((T) => {
        if (closed) return
        const canvas = ref.current!
        const r = new T.WebGLRenderer({ canvas })
        const scene = new T.Scene()
        const camera = new T.PerspectiveCamera(68, 1, 0.1, 20)
        const geo = new T.SphereGeometry(5, 64, 40).scale(-1, 1, 1)
        const map = new T.TextureLoader().load(
          '/models/g63-driver.webp',
          () => {
            if (!closed) draw.current(yaw.current)
          },
          undefined,
          () => {
            if (!closed) fail(true)
          },
        )
        map.colorSpace = T.SRGBColorSpace
        const mat = new T.MeshBasicMaterial({ map })
        scene.add(new T.Mesh(geo, mat))
        draw.current = (a) => {
          camera.rotation.y = ((90 - a) * Math.PI) / 180
          r.render(scene, camera)
        }
        const resize = new ResizeObserver(() => {
          const { clientWidth: w, clientHeight: h } = canvas
          if (!w || !h) return
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          r.setSize(w * 1.5, h * 1.5, false)
          draw.current(yaw.current)
        })
        resize.observe(canvas)
        dispose = () => {
          resize.disconnect()
          map.dispose()
          geo.dispose()
          mat.dispose()
          r.dispose()
        }
      })
      .catch(() => {
        if (!closed) fail(true)
      })
    return () => {
      closed = true
      dispose()
    }
  }, [])
  return (
    <div className="cabin">
      {failed ? (
        <img src="/models/g63-driver.webp" alt="G 63 cabin panorama" />
      ) : (
        <>
          <canvas
            ref={ref}
            aria-label="G 63 driver’s seat panorama"
            onPointerDown={(e) => {
              drag.current = e.clientX + angle * 2
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                set(Math.max(-180, Math.min(180, (drag.current - e.clientX) / 2)))
            }}
          />
          <label>
            Look around{' '}
            <input type="range" min="-180" max="180" value={angle} onChange={(e) => set(+e.target.value)} />
          </label>
        </>
      )}
    </div>
  )
}
