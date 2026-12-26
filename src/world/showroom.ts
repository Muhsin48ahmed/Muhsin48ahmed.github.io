import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { ModelExhibit as Exhibit } from '../content/types'
import type { SurgeZone } from './surgeModel'
import { frameQuality } from './quality'
import { models } from './exhibits'

export type Styling = {
  parts?: Record<string, string>
  finishes?: Record<string, boolean>
  color?: string
  label?: string
  gloss?: boolean
}
export type Shot = {
  step: number
  styling?: Styling
  landmark?: number
  layer?: number
  film?: number
  wire?: boolean
  hour?: number
  rain?: boolean
  zone?: SurgeZone
  risk?: number
}
const paths: Record<Exhibit, [number, number, number]> = {
  onyx: [-0.45, 0.48, 0xffddad],
  aurelia: [-0.38, 0.51, 0xffb265],
  civic: [-0.46, 0.52, 0xffdb9c],
  rides: [-0.38, 0.76, 0x72cfff],
  aero: [-0.65, 0.46, 0xff9154],
  bakery: [-0.32, 1.1, 0xffcf91],
  strata: [-0.15, 0.18, 0xedff88],
  health: [-0.33, 0.65, 0x67ffd9],
  churn: [-0.72, 0.52, 0xff9577],
  stream: [-0.82, 0.68, 0xff6951],
}

function dispose(root: T.Object3D) {
  root.traverse((o) => {
    if (!(o instanceof T.Mesh || o instanceof T.Points)) return
    o.geometry.dispose()
    for (const m of [o.material].flat()) {
      for (const texture of Object.values(m)) if (texture instanceof T.Texture) texture.dispose()
      m.dispose()
    }
  })
}

function traffic(root: T.Group) {
  const glow = new T.MeshBasicMaterial({ color: 0xffd07a })
  const streets = new T.Group()
  root.add(streets)
  for (const n of [-1.35, -0.45, 0.45, 1.35]) {
    for (const across of [true, false]) {
      const line = new T.Mesh(new T.BoxGeometry(4.54, 0.008, 0.018), glow)
      line.position.set(across ? 0 : n, -0.337, across ? n : 0)
      line.rotation.y = across ? 0 : Math.PI / 2
      streets.add(line)
    }
  }
  const cars = Array.from({ length: 12 }, (_, i) => {
    const car = new T.Mesh(
      new T.BoxGeometry(0.19, 0.075, 0.09),
      new T.MeshStandardMaterial({ color: i % 2 ? 0xffab39 : 0x9ed8e9 }),
    )
    const lights = new T.Mesh(new T.BoxGeometry(0.03, 0.031, 0.087), glow)
    lights.position.x = 0.098
    car.add(lights)
    streets.add(car)
    return car
  })
  // A stylised stepped KICC tower and circular observation deck.
  for (let i = 0; i < 16; i++) {
    const r = i === 15 ? 0.31 : i === 14 ? 0.24 : 0.18
    const ring = new T.Mesh(
      new T.CylinderGeometry(r, r, 0.084, 28),
      new T.MeshStandardMaterial({ color: i % 2 ? 0xe9b782 : 0x825f40 }),
    )
    ring.position.set(0, 0.89 + i * 0.09, 0)
    root.add(ring)
  }
  // Landmark silhouettes in the stylised CBD, alongside the circular KICC deck.
  const glass = new T.MeshStandardMaterial({ color: 0x427788, metalness: 0.47, roughness: 0.24 })
  const ringMat = new T.MeshStandardMaterial({ color: 0xedc699 })
  for (let level = 0; level < 15; level++) {
    const slab = new T.Mesh(new T.BoxGeometry(0.47, 0.113, 0.47), level % 3 === 0 ? ringMat : glass)
    slab.rotation.y = level * 0.075
    slab.position.set(-1.8, 0.76 + level * 0.119, -0.9)
    root.add(slab)
  }
  const clock = new T.Mesh(new T.BoxGeometry(0.29, 1.4, 0.29), ringMat)
  clock.position.set(1.8, 0.85, 0.9)
  root.add(clock)
  const dial = new T.Mesh(new T.CylinderGeometry(0.112, 0.112, 0.018, 24), glow)
  dial.rotation.x = Math.PI / 2
  dial.position.set(1.8, 1.32, 1.055)
  root.add(dial)
  const spire = new T.Mesh(new T.ConeGeometry(0.21, 0.51, 4), glass)
  spire.position.set(1.8, 1.8, 0.9)
  root.add(spire)
  const beacon = new T.Mesh(
    new T.RingGeometry(0.23, 0.31, 48),
    new T.MeshBasicMaterial({ color: 0xff9c53, side: T.DoubleSide }),
  )
  beacon.rotation.x = -Math.PI / 2
  root.add(beacon)
  const rain = new T.InstancedMesh(
    new T.BoxGeometry(0.009, 0.13, 0.009),
    new T.MeshBasicMaterial({ color: 0xadddf7, transparent: true, opacity: 0.58 }),
    160,
  )
  root.add(rain)
  const matrix = new T.Matrix4()
  return (time: number, shot: Shot, effects: boolean) => {
    rain.count = effects ? 160 : 48
    const loc = shot.zone === 'cbd' ? [0, 2.33, 0] : shot.zone === 'outer' ? [-1.8, 1.25, 1.8] : [-0.9, 1.48, -0.9]
    beacon.position.fromArray(loc)
    beacon.scale.setScalar(0.85 + (shot.risk ?? 0) + 0.1 * Math.sin(time * 4))
    glow.color.set(shot.rain ? 0x95e8ff : 0xffd07a)
    cars.forEach((car, i) => {
      const pos = ((time * (0.48 + i * 0.047) + i * 1.51) % 4.4) - 2.2
      const row = ((i % 4) - 1.5) * 0.9
      const across = i % 3 === 0
      car.position.set(across ? pos : row, -0.27, across ? row : pos)
      car.rotation.y = across ? 0 : -Math.PI / 2
    })
    rain.visible = !!shot.rain
    if (rain.visible) {
      for (let i = 0; i < rain.count; i++) {
        matrix.makeTranslation(
          Math.sin(i * 64.3) * 2.25,
          2.9 - ((i * 0.71 + time * 3) % 3),
          Math.cos(i * 17.3) * 2.25,
        )
        rain.setMatrixAt(i, matrix)
      }
      rain.instanceMatrix.needsUpdate = true
    }
  }
}

export function mountShowroom(
  canvas: HTMLCanvasElement,
  id: Exhibit,
  read: () => Shot,
  still: boolean,
  ready: () => void,
  fail: () => void,
) {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  gl.setPixelRatio(Math.min(1.6, devicePixelRatio))
  gl.toneMapping = T.ACESFilmicToneMapping
  const room = new RoomEnvironment(),
    gen = new T.PMREMGenerator(gl)
  const env = gen.fromScene(room, 0.035)
  gen.dispose()
  room.dispose()
  const scene = new T.Scene(),
    root = new T.Group()
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 100)
  const [left, right, hue] = paths[id]
  const key = new T.DirectionalLight(0xfff2dd, 2.2),
    rim = new T.DirectionalLight(hue, 3)
  scene.environment = env.texture
  scene.add(root, key, rim)
  key.position.set(-4, 6, 5)
  rim.position.set(3, 2, -3)
  const pose = models[id]?.(root)
  const city = id === 'rides' ? traffic(root) : null
  let loaded = !!pose,
    closed = false,
    visible = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    shown = false
  let drag = 0,
    tilt = 0,
    angle = 0,
    shot = still ? read().step : -0.55,
    initial = true
  const wake = () => {
    if (!frame && visible && loaded && !closed) frame = requestAnimationFrame(render)
  }
  if (!pose) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    loader.load(
      '/models/' + (id === 'onyx' ? 'g63-mansory' : id === 'aero' ? 'aero' : 'butter-croissant') + '.glb',
      ({ scene: product }) => {
        if (closed) {
          dispose(product)
          return
        }
        const box = new T.Box3().setFromObject(product)
        product.position.sub(box.getCenter(new T.Vector3()))
        const size = box.getSize(new T.Vector3())
        root.scale.setScalar(5.1 / Math.max(size.x, size.y, size.z))
        root.add(product)
        loaded = true
        wake()
      },
      undefined,
      () => {
        if (!closed) fail()
      },
    )
  }
  const lines = new T.MeshBasicMaterial({ color: 0x89e1c6, wireframe: true, transparent: true, opacity: 0.47 })
  const pins = [new T.Vector3(0, 2.35, 0), new T.Vector3(-1.8, 2.55, -0.9), new T.Vector3(1.8, 2.05, 0.9)]
  const labels = canvas.parentElement!.querySelectorAll<HTMLElement>('[data-pin]')
  const origin = new T.Vector3(0, city ? 0.27 : 0, 0),
    focus = origin.clone(),
    point = new T.Vector3()
  let approach = still ? 0 : 1,
    detail = 0
  let spread = 0
  const bottom = new T.Plane(new T.Vector3(0, 1, 0)),
    top = new T.Plane(new T.Vector3(0, -1, 0))
  function render(now: number) {
    frame = 0
    const settings = read()
    const quality = frameQuality(now)
    const ratio = Math.min(quality.maxDpr, devicePixelRatio, 1.6)
    if (gl.getPixelRatio() !== ratio) gl.setPixelRatio(ratio)
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    if (!still && !paused) elapsed += dt
    const k = still ? 1 : 1 - Math.exp(-dt * 6)
    shot += (settings.step - shot) * k
    angle += (drag - angle) * k
    const t = settings.film ?? shot / 2
    const split = Number(settings.layer !== undefined)
    spread += (split - spread) * k
    if (Math.abs(split - spread) > 0.001) wake()
    else spread = split
    const hour = settings.hour ?? 12
    const daylight = Math.max(0, Math.sin(((hour - 6) * Math.PI) / 12))
    scene.environmentIntensity = city ? 0.58 + daylight * 0.54 : 1.1
    if (!quality.effects) scene.environmentIntensity *= 0.65
    if (!city) {
      scene.environmentRotation.y = angle * 0.26 + 0.44 * t
      rim.position.x = 3 + Math.sin(angle + t * 2) * 1.4
    }
    key.intensity = city ? 1 + daylight * 2 : 2.2
    key.position.x = city ? Math.cos((hour * Math.PI) / 12) * 5 : -4 + 3 * t
    pose?.(city ? 0 : 0.76 * t)
    if (!pose) root.rotation.set(id === 'aero' ? 0.17 : 0.56, -0.48 + t * 1.25, id === 'aero' ? -0.19 : 0.04)
    if (id === 'onyx') root.rotation.set(0.14, -0.8 - t * 1.51, 0)
    if (initial || settings.styling !== previousStyle) {
      previousStyle = settings.styling
      if (id === 'onyx')
        root.traverse((o) => {
          if (o instanceof T.Mesh && o.material.name === 'G63_Body')
            o.material.color.set(settings.styling?.color ?? '#1b1b1c')
        })
      if (id === 'strata') root.userData.flavor?.(settings.styling?.color, settings.styling?.label)
      lastColor = -1
    }
    if (id === 'aero' && (initial || settings.step !== lastColor)) {
      lastColor = settings.step
      root.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o.userData.base === undefined) o.userData.base = [o.material.roughness, o.material.metalness]
          const accent = ['stripes', 'band', 'patch'].includes(o.material.name)
          const finish =
            settings.styling?.finishes?.[o.material.name] ?? (accent ? settings.styling?.gloss : undefined)
          o.material.roughness = finish === undefined ? o.userData.base[0] : finish ? 0.2 : 0.85
          o.material.metalness = finish === undefined ? o.userData.base[1] : finish ? 0.78 : 0
          o.material.color.set(
            settings.styling?.parts?.[o.material.name] ??
              (accent
                ? (settings.styling?.color ?? [0xff602e, 0x5bc4f2, 0xc69858][lastColor])
                : [0xffead1, 0x263549, 0x19483c][lastColor]),
          )
        }
      })
    }
    city?.(settings.film !== undefined ? settings.film * 12 : elapsed, settings, quality.effects)
    const landmark = settings.landmark === undefined ? undefined : pins[settings.landmark]
    const goal = landmark ? root.localToWorld(point.copy(landmark).multiplyScalar(0.62)) : origin
    focus.lerp(goal, k)
    detail += (Number(!!landmark) - detail) * k
    approach = settings.film === undefined ? approach * Math.exp(-dt * 4) : 0
    if (approach > 0.001 || focus.distanceTo(goal) > 0.001 || Math.abs(Number(!!landmark) - detail) > 0.001) wake()
    const yaw = angle - 0.29 * approach + T.MathUtils.lerp(left, right, t)
    const radius =
      (1 + 0.56 * approach - 0.21 * detail) *
      (1 + 0.48 * spread) *
      (settings.film === undefined ? 1 : 0.75 + 0.29 * t) *
      (city ? 13.2 : pose ? 12.6 : id === 'onyx' ? 9.35 : 10.9) *
      Math.max(1, 1.13 / camera.aspect) *
      (1 - 0.09 * Math.sin(Math.PI * t))
    camera.position.set(Math.sin(yaw) * radius, (tilt + (city ? t * 0.46 : 0)) * radius, Math.cos(yaw) * radius)
    camera.lookAt(focus)
    if (labels.length) {
      camera.updateMatrixWorld()
      const placed: { x: number; y: number }[] = []
      labels.forEach((label, i) => {
        root.localToWorld(point.copy(pins[i]!)).project(camera)
        const x = T.MathUtils.clamp((point.x + 1) * canvas.clientWidth * 0.5, 35, canvas.clientWidth - 35)
        let y = T.MathUtils.clamp((1 - point.y) * canvas.clientHeight * 0.5, 55, canvas.clientHeight - 24)
        while (placed.some((p) => Math.abs(x - p.x) < 72 && Math.abs(y - p.y) < 32)) y += 33
        placed.push({ x, y })
        label.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)'
      })
    }
    scene.overrideMaterial = settings.wire ? lines : null
    if (spread === 0) gl.render(scene, camera)
    else {
      // Slice in world space so even a single scanned mesh separates into four tiers.
      const bounds = new T.Box3().setFromObject(root)
      const height = (bounds.max.y - bounds.min.y) / 4
      gl.autoClear = false
      gl.clear()
      const projection = camera.projectionMatrix.elements
      for (let i = 0; i < 4; i++) {
        top.constant = bounds.max.y - i * height + 0.0001
        bottom.constant = height - top.constant + 0.0002
        gl.clippingPlanes = [top, bottom]
        projection[9] = (i - 1.5) * spread * 0.19
        projection[8] = (i === settings.layer ? -0.12 : 0) * spread
        rim.intensity = i === settings.layer ? 6 : 1.4
        gl.render(scene, camera)
      }
      rim.intensity = 3
      gl.clippingPlanes = []
      gl.autoClear = true
      camera.updateProjectionMatrix()
    }
    if (!shown) {
      ready()
      shown = true
    }
    initial = false
    if (
      (city && settings.film === undefined && !still && !paused) ||
      Math.abs(shot - settings.step) + Math.abs(angle - drag) > 0.001
    )
      wake()
  }
  let previousStyle: Shot['styling']
  let lastColor = -1,
    paused = false
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    gl.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    wake()
  })
  resize.observe(canvas)
  const observer = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting
    if (visible) wake()
    else {
      cancelAnimationFrame(frame)
      frame = 0
    }
  })
  observer.observe(canvas)
  let lastX = 0
  let lastY = 0
  canvas.onpointerdown = (e) => {
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    drag -= (e.clientX - lastX) * 0.012
    tilt = T.MathUtils.clamp(tilt + (e.clientY - lastY) * 0.005, -0.42, 0.52)
    lastX = e.clientX
    lastY = e.clientY
    wake()
  }
  canvas.addEventListener('webglcontextlost', fail)
  return {
    wake,
    pause(value: boolean) {
      paused = value
      wake()
    },
    reset() {
      drag = tilt = 0
      wake()
    },
    dispose() {
      closed = true
      resize.disconnect()
      observer.disconnect()
      cancelAnimationFrame(frame)
      canvas.onpointermove = canvas.onpointerdown = null
      canvas.removeEventListener('webglcontextlost', fail)
      root.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
      })
      lines.dispose()
      dispose(root)
      env.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
