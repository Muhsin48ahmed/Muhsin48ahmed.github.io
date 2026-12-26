import { studioCamera } from './studioCamera'
import { isSite, type Exhibit, type ModelExhibit } from '../content/types'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { frameQuality, useQuality } from './quality'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

type Material = T.MeshStandardMaterial
type Model = (root: T.Group) => (travel: number) => void
const pi = Math.PI
const metal = (color: number, metalness = 0.6, roughness = 0.28) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
function part(parent: T.Object3D, geo: T.BufferGeometry, mat: Material, x: number, y: number, z: number) {
  const mesh = new T.Mesh(geo, mat)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}
function block(
  root: T.Object3D,
  m: Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  b = 0.025,
) {
  return part(root, b ? new RoundedBoxGeometry(w, h, d, 2, b) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
function cylinder(
  root: T.Object3D,
  m: Material,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
  segments = 64,
) {
  return part(root, new T.CylinderGeometry(r, r, h, segments), m, x, y, z)
}
const civic: Model = (root) => {
  const stone = metal(0xffefcc, 0.24, 0.4),
    bronze = metal(0xb37939, 0.85),
    dark = metal(0x3f2c20),
    glass = metal(0xf29a25, 0.48, 0.13)
  const roof = new T.Group()
  root.add(roof)
  block(root, dark, 4.95, 0.22, 3.62, 0, -1.22, 0, 0.09)
  block(root, glass, 4.9, 0.12, 3.57, 0, -1.08, 0)
  block(root, stone, 4.8, 0.12, 3.5, 0, -0.96, 0)
  for (let j = 0; j < 4; j++) block(root, stone, 4.62 - j * 0.17, 0.105, 3.3 - j * 0.21, 0, -0.86 + j * 0.105, 0)
  block(root, dark, 3.55, 1.54, 1.6, 0, 0.22, -0.19)
  for (let j = -7; j <= 7; j++) block(root, bronze, 0.035, 1.46, 1.67, j * 0.238, 0.22, -0.19, 0)
  for (let j = -1; j <= 1; j++) block(root, glass, 0.28, 1.12, 0.09, j * 0.34, 0.02, 0.66)
  const columns: T.Group[] = []
  for (let j = 0; j < 8; j++) {
    const col = new T.Group()
    columns.push(col)
    root.add(col)
    col.position.set((j - 3.5) * 0.525, -0.5, 1.02)
    cylinder(col, stone, 0.133, 1.49, 0, 0.745, 0, 16)
    for (const y of [0.06, 1.44]) {
      cylinder(col, bronze, 0.17, 0.11, 0, y, 0)
      block(col, stone, 0.365, 0.075, 0.365, 0, y < 1 ? 0 : 1.51, 0)
    }
  }
  block(roof, stone, 4.4, 0.23, 2.84, 0, 1.135, 0)
  block(roof, bronze, 4.56, 0.085, 2.97, 0, 1.285, 0)
  const pediment = new T.Shape()
  pediment.moveTo(-2.25, 0)
  pediment.lineTo(0, 0.65)
  pediment.lineTo(2.25, 0)
  pediment.closePath()
  part(
    roof,
    new T.ExtrudeGeometry(pediment, { depth: 2.8, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }),
    stone,
    0,
    1.38,
    -1.4,
  )
  for (const sign of [-1, 1]) block(roof, bronze, 2.48, 0.1, 3.05, sign * 1.13, 1.77, 0).rotation.z = -sign * 0.28
  cylinder(roof, bronze, 0.18, 0.05, 0, 1.65, 1.45).rotation.x = pi / 2
  cylinder(roof, stone, 0.115, 0.055, 0, 1.65, 1.46).rotation.x = pi / 2
  for (let j = -9; j <= 9; j++) {
    block(roof, bronze, 0.035, 0.046, 3, j * 0.24, 1.48 + (2.28 - Math.abs(j * 0.24)) * 0.28, 0, 0.01)
  }
  for (let k = -6; k <= 6; k++) block(roof, bronze, 0.055, 0.075, 0.03, k * 0.308, 1.14, 1.425, 0.009)
  return (t) => {
    const open = T.MathUtils.smoothstep(t, 0.06, 0.85)
    roof.position.y = open * 0.57
    columns.forEach((c, i) => (c.scale.y = 1 - 0.42 * T.MathUtils.smoothstep(t, 0.22 + i * 0.04, 0.84 + i * 0.02)))
    root.rotation.set(0.34 + t * 0.15, -0.5 + t * 0.55, 0.025)
    root.position.y = -0.15 - open * 0.24
  }
}
const rides: Model = (root) => {
  const asphalt = metal(0x132438),
    tile = metal(0x3d6070),
    window = metal(0x587f90, 0.75),
    gold = metal(0xffb126, 0.28)
  gold.emissive.set(0xff8300)
  gold.emissiveIntensity = 0.54
  block(root, asphalt, 4.63, 0.32, 4.63, 0, -0.51, 0, 0.12)
  const towers: { mesh: T.Mesh; height: number }[] = []
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const x = (i - 2) * 0.9,
        z = (j - 2) * 0.9
      block(root, tile, 0.77, 0.08, 0.77, x, -0.31, z)
      const h = 0.14 + ((i * 23 + j * 7) % 11) * 0.047 + (4 - j) * 0.11
      const tower = block(root, window, 0.46, h, 0.48, x, h / 2 - 0.27, z, 0.04)
      towers.push({ mesh: tower, height: h })
      for (let y = 0.12; y < h - 0.05; y += 0.18) block(tower, asphalt, 0.47, 0.022, 0.49, 0, y - h / 2, 0, 0)
      block(tower, tile, 0.3, 0.07, 0.3, 0, h / 2, 0)
    }
  const waypoints = [
    [-2.06, 1.35],
    [-1.35, 1.35],
    [-1.35, 0.45],
    [0.45, 0.45],
    [0.45, -1.35],
    [1.9, -1.35],
  ]
  const path = new T.CurvePath<T.Vector3>()
  const pts = waypoints.map(([x, z]) => new T.Vector3(x!, 0.16, z!))
  pts.slice(1).forEach((v, i) => path.add(new T.LineCurve3(pts[i]!, v)))
  part(root, new T.TubeGeometry(path, 140, 0.044, 8, false), gold, 0, 0, 0)
  const cab = block(root, gold, 0.28, 0.19, 0.52, 0, 0, 0, 0.045)
  block(cab, asphalt, 0.17, 0.08, 0.22, 0, 0.1, 0)
  for (const p of [pts[0]!, pts.at(-1)!]) {
    cylinder(root, gold, 0.04, 1.5, p.x, 0.6, p.z)
    part(root, new T.TorusGeometry(0.17, 0.051, 12, 40), gold, p.x, 1.45, p.z).rotation.y = 0.58
  }
  return (t) => {
    const u = T.MathUtils.clamp(0.5 - t * 0.65, 0.01, 0.99)
    cab.position.copy(path.getPoint(u))
    cab.position.y = 0.26
    const tangent = path.getTangent(u)
    cab.rotation.y = Math.atan2(tangent.x, tangent.z)
    towers.forEach(({ mesh: b, height }, i) => {
      b.scale.y = 1 - 0.6 * T.MathUtils.smoothstep(t, 0.02 + (i % 5) * 0.05, 0.88)
      b.position.y = (height * b.scale.y) / 2 - 0.27
    })
    root.rotation.set(0.61 + t * 0.19, -0.67 + t * 0.44, 0)
  }
}
function label(root: T.Group) {
  const tex = document.createElement('canvas')
  tex.width = 2048
  tex.height = 1024
  const c = tex.getContext('2d')!
  c.scale(2, 2)
  const map = new T.CanvasTexture(tex)
  root.userData.flavor = (color = '#a8c21a', name = 'Yuzu Quartz') => {
    c.fillStyle = color
    c.fillRect(0, 0, 1024, 512)
    c.fillStyle = '#182009'
    c.fillRect(0, 420, 1024, 92)
    if (color === '#4a2a7a' || color === '#1c8a81') c.fillStyle = '#fffce5'
    c.save()
    c.translate(514, 191)
    c.rotate(-pi / 2)
    c.font = '900 87px Arial'
    c.textAlign = 'center'
    c.fillText('STRATA', 0, 28)
    c.restore()
    c.font = 'bold 18px monospace'
    c.textAlign = 'center'
    c.fillText(name.toUpperCase(), 512, 389)
    c.fillStyle = '#fffce5'
    c.font = 'bold 16px monospace'
    c.fillText('ENERGY   355 ML', 512, 474)
    map.needsUpdate = true
  }
  root.userData.flavor()
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, metalness: 0.29, roughness: 0.34 })
}
const strata: Model = (root) => {
  const silver = metal(0xe6e6df, 0.9, 0.21),
    ink = metal(0x26291a),
    wrap = label(root)
  const layers = [0, 1, 2, 3].map((i) => {
    const geo = new T.CylinderGeometry(0.91, 0.91, 1.01, 96)
    const uv = geo.attributes.uv!
    for (let j = 0; j < uv.count; j++) uv.setY(j, (i + uv.getY(j)) / 4)
    const obj = part(root, geo, wrap, 0, 0, 0)
    for (const y of [-0.5, 0.5]) cylinder(obj, silver, 0.914, 0.032, 0, y, 0)
    cylinder(obj, ink, 0.71, 0.045, 0, 0.512, 0)
    return obj
  })
  for (const i of [0, 3]) {
    const end = layers[i]!,
      sign = i ? 1 : -1
    const neck = part(end, new T.CylinderGeometry(0.79, 0.91, 0.21, 80), silver, 0, sign * 0.604, 0)
    if (!i) neck.rotation.z = pi
    cylinder(end, silver, 0.81, 0.08, 0, 0.731 * sign, 0)
    part(end, new T.TorusGeometry(0.79, 0.042, 12, 72), silver, 0, 0.77 * sign, 0).rotation.x = pi / 2
  }
  block(layers[3]!, ink, 0.24, 0.04, 0.48, 0, 0.79, 0, 0.02)
  return (t) => {
    const gap = 0.005 + T.MathUtils.smoothstep(Math.abs(t), 0.04, 0.55) * 0.52
    layers.forEach((layer, i) => {
      layer.position.y = (i - 1.5) * (1.02 + gap)
      layer.rotation.y = pi + 0.4 * t + (i - 1.5) * gap * 0.3
    })
    root.rotation.set(0.31 + t * 0.24, 0, -0.27 - t * 0.23)
  }
}
const health: Model = (root) => {
  const shape = new T.Shape()
  const pts = [
    [-0.68, -2],
    [0.68, -2],
    [0.68, -0.68],
    [2, -0.68],
    [2, 0.68],
    [0.68, 0.68],
    [0.68, 2],
    [-0.68, 2],
    [-0.68, 0.68],
    [-2, 0.68],
    [-2, -0.68],
    [-0.68, -0.68],
  ]
  pts.forEach(([x, y], i) => (i ? shape.lineTo(x!, y!) : shape.moveTo(x!, y!)))
  shape.closePath()
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelThickness: 0.08,
    bevelSize: 0.09,
    bevelSegments: 6,
  })
  const panels = [0x043932, 0x13917b, 0xc9ffd7, 0x17bf94, 0x0f785f].map((c, i) => {
    const m = metal(c, 0.58, 0.14)
    if (i === 2) m.emissive.set(0x489e80)
    return part(root, geo, m, 0, 0, 0)
  })
  return (t) => {
    panels.forEach((p, i) => {
      p.position.z = (i - 2) * (0.4 + 0.5 * T.MathUtils.smoothstep(t, -0.48, 0.68))
      p.rotation.z = (i - 2) * t * 0.18
    })
    root.rotation.set(0.32, -0.66 + t * 0.62, -0.12 - t * 0.29)
  }
}
const churn: Model = (root) => {
  const silver = metal(0xe3e8ef, 0.92, 0.27),
    red = metal(0xff3914, 0.45, 0.21)
  const pins: T.Mesh[] = []
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 7; i++) {
      const pin = cylinder(
        root,
        i === 5 && j === 5 ? red : silver,
        0.292,
        1,
        (i - 3) * 0.684,
        0,
        (j - 3) * 0.684,
        32,
      )
      pins.push(pin)
    }
  return (t) => {
    pins.forEach((pin, i) => {
      const lift =
        pin.material === red
          ? 1.85 - t * 0.94
          : 0.68 + 0.23 * Math.cos(6 * t + (i % 7) * 0.78 + Math.floor(i / 7) * 0.46)
      pin.scale.y = lift
      pin.position.y = lift / 2 - 0.58
    })
    root.rotation.set(0.62 + t * 0.24, -0.52 + t * 0.34, 0)
  }
}
const stream: Model = (root) => {
  const reels = new T.Group()
  root.add(reels)
  const black = metal(0x190c0e),
    rim = metal(0xc34031, 0.8),
    film = metal(0x68131a),
    silver = metal(0xe1b288, 0.8)
  cylinder(reels, black, 1.86, 0.81, 0, 0, 0, 96)
  for (const sign of [-1, 1]) {
    const disk = new T.Shape()
    disk.absarc(0, 0, 2.11, 0, pi * 2, false)
    for (let j = 0; j < 7; j++) {
      const hole = new T.Path()
      hole.absarc(1.29 * Math.cos((j * pi * 2) / 7), 1.29 * Math.sin((j * pi * 2) / 7), 0.466, 0, 2 * pi, true)
      disk.holes.push(hole)
    }
    part(
      reels,
      new T.ExtrudeGeometry(disk, { depth: 0.095, bevelThickness: 0.036, bevelSize: 0.036, bevelSegments: 3 }),
      rim,
      0,
      0.5 * sign,
      0,
    ).rotation.x = pi / 2
  }
  cylinder(reels, silver, 0.36, 1.3, 0, 0, 0)
  cylinder(reels, black, 0.21, 1.32, 0, 0, 0)
  const ribbon = new T.Group()
  root.add(ribbon)
  for (let i = 0; i < 46; i++) {
    const a = i * 0.074 - 1.24,
      r = 2.29 + i * 0.015
    const panel = block(ribbon, film, r * 0.077, 0.79, 0.036, Math.sin(a) * r, 0, Math.cos(a) * r, 0)
    panel.rotation.y = a
    for (const y of [-0.31, 0.31]) block(panel, silver, 0.09, 0.09, 0.01, 0, y, 0.021, 0)
    if (i % 4 === 0) block(panel, black, 0.025, 0.5, 0.01, 0, 0, 0.021, 0)
  }
  return (t) => {
    reels.rotation.y = t * 2.5
    ribbon.rotation.y = -0.6 - t * 0.9
    root.rotation.set(1.06 + t * 0.23, 0.18, -0.32)
  }
}

export const models: Record<ModelExhibit, Model | null> = {
  onyx: null,
  aurelia: null,
  civic,
  rides,
  strata,
  health,
  churn,
  stream,
  aero: null,
  bakery: null,
}

// Each piece catches a different rim light and enters from a different angle.
const shots: Record<ModelExhibit, [number, number, number]> = {
  onyx: [0xe6d4ad, 0.18, 0.12],
  aurelia: [0xffb379, -0.14, 0.06],
  civic: [0xffda99, 0.26, 0.09],
  rides: [0x9ad8ff, -0.42, 0.14],
  health: [0x85ffdc, 0.32, -0.18],
  strata: [0xffef8c, -0.26, -0.13],
  churn: [0xcce8ff, 0.43, 0.06],
  stream: [0xff7959, -0.35, 0.22],
  bakery: [0xffce92, 0.16, 0.18],
  aero: [0xff9060, -0.28, -0.23],
}

// A single offscreen WebGL surface is shared by every visible card. The 2D
// copies keep the last pose while idle, without a render loop per project.
export function mountExhibits(gallery: HTMLElement, reduced: boolean) {
  const renderer = window.WebGL2RenderingContext ? new T.WebGLRenderer({ alpha: true, antialias: true }) : null
  if (renderer) {
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.88
  }
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 64)
  camera.position.z = 16
  const scene = new T.Scene()
  const light = new T.DirectionalLight(0xfff5de, 1.85)
  light.position.set(-5, 7, 5)
  const fill = new T.DirectionalLight(0xe3faff, 1.1)
  fill.position.set(3, 1, -3)
  scene.add(light, fill)
  function studio(gl: T.WebGLRenderer) {
    const room = new RoomEnvironment(),
      gen = new T.PMREMGenerator(gl)
    const map = gen.fromScene(room, 0.035)
    room.dispose()
    gen.dispose()
    scene.environment = map.texture
    return map
  }
  const env = renderer ? studio(renderer) : undefined
  const cards = Array.from(gallery.querySelectorAll<HTMLElement>('[data-exhibit]'), (el) => {
    const canvas = el.querySelector('canvas')
    const id = el.dataset.exhibit as Exhibit
    return {
      el,
      canvas,
      ctx: canvas?.getContext('2d'),
      surface: el.querySelector<HTMLElement>('.card')!,
      shot: isSite(id) ? shots.bakery : shots[id],
      model: isSite(id) ? null : models[id],
      root: new T.Group(),
      update: null as ReturnType<Model> | null,
      visible: false,
      mx: 0,
      my: 0,
      tx: 0,
      ty: 0,
    }
  })
  let frame = 0
  function wake() {
    if (!frame) frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    frameQuality(now)
    frame = 0
    if (document.hidden || gallery.closest('[inert]') || document.querySelector('dialog[open]')) return
    const visible = cards.filter((c) => c.visible).map((c) => ({ c, b: c.el.getBoundingClientRect() }))
    for (const { c, b } of visible) {
      const { canvas, ctx, root } = c
      const { travel: t, zoom, pitch } = studioCamera(b, reduced)
      const [hue, pan, rise] = c.shot
      c.mx += (c.tx - c.mx) * 0.16
      c.my += (c.ty - c.my) * 0.16
      if (Math.abs(c.mx - c.tx) + Math.abs(c.my - c.ty) > 0.002) wake()
      const { surface } = c
      surface.style.setProperty('--pan', String(pan * t))
      surface.style.setProperty('--rise', String(rise * t))
      surface.style.setProperty('--zoom', String(zoom))
      surface.style.setProperty('--travel', t.toFixed(4))
      surface.style.setProperty('--mx', c.mx.toFixed(3))
      surface.style.setProperty('--my', c.my.toFixed(3))
      if (!canvas) continue
      if (!ctx || !c.model || !renderer || renderer.getContext().isContextLost()) continue
      if (!c.update) c.update = c.model(root)
      const w = canvas.width,
        h = canvas.height
      const v = Math.max(7.35, (7.3 * h) / w)
      camera.left = -(camera.right = (v * w) / h / 2)
      camera.bottom = -(camera.top = v / 2)
      camera.zoom = zoom
      camera.position.set(pan * t, rise * pitch, 16)
      light.position.set(-5 + 4 * t + c.mx * 3, 7 - c.my * 3, 5)
      fill.color.setHex(hue)
      fill.intensity = document.documentElement.dataset.theme === 'night' ? 2.5 : 1.45
      camera.updateProjectionMatrix()
      c.update(t)
      root.rotation.y += c.mx * 0.28
      root.rotation.x += c.my * 0.19
      scene.add(root)
      renderer.setViewport(0, 0, w, h)
      renderer.render(scene, camera)
      scene.remove(root)
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(renderer.domElement, 0, renderer.domElement.height - h, w, h, 0, 0, w, h)
      if (canvas.parentElement) canvas.parentElement.dataset.ready = ''
    }
  }
  const obs = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const c = cards.find((v) => v.el === e.target)!
        c.visible = e.isIntersecting
      }
      wake()
    },
    { rootMargin: '120px' },
  )
  function size() {
    let w = 1,
      h = 1
    for (const { canvas } of cards) {
      if (!canvas) continue
      const ratio = Math.min(
        1.7,
        useQuality.getState().settings.maxDpr,
        Math.max(1, devicePixelRatio),
        1450 / Math.max(canvas.clientWidth, canvas.clientHeight),
      )
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio))
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio))
      w = Math.max(w, canvas.width)
      h = Math.max(h, canvas.height)
    }
    renderer?.setSize(w, h, false)
    wake()
  }
  const resize = new ResizeObserver(size)
  resize.observe(gallery)
  for (const c of cards) {
    obs.observe(c.el)
    if (reduced) continue
    c.el.onpointermove = (e) => {
      if (e.pointerType !== 'mouse') return
      const b = c.el.getBoundingClientRect()
      c.tx = ((e.clientX - b.left) / b.width) * 2 - 1
      c.ty = ((e.clientY - b.top) / b.height) * 2 - 1
      wake()
    }
    c.el.onpointerleave = () => {
      c.tx = c.ty = 0
      wake()
    }
  }
  size()
  function lost() {
    for (const c of cards) if (c.canvas?.parentElement) delete c.canvas.parentElement.dataset.ready
  }
  renderer?.domElement.addEventListener('webglcontextlost', lost)
  renderer?.domElement.addEventListener('webglcontextrestored', wake)
  const unsub = useQuality.subscribe((s, p) => {
    if (s.tier !== p.tier) size()
  })
  const background = new MutationObserver(wake)
  background.observe(gallery.closest('main') ?? gallery, { attributes: true, attributeFilter: ['inert'] })
  document.addEventListener('visibilitychange', wake)
  document.addEventListener('close', wake, true)
  window.addEventListener('studio-light', wake)
  if (!reduced) window.addEventListener('scroll', wake, { passive: true })
  return () => {
    cancelAnimationFrame(frame)
    unsub()
    obs.disconnect()
    resize.disconnect()
    background.disconnect()
    document.removeEventListener('visibilitychange', wake)
    document.removeEventListener('close', wake, true)
    window.removeEventListener('studio-light', wake)
    window.removeEventListener('scroll', wake)
    for (const c of cards) {
      c.el.onpointermove = c.el.onpointerleave = null
      if (c.canvas?.parentElement) delete c.canvas.parentElement.dataset.ready
      c.root.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.map?.dispose()
          o.material.dispose()
        }
      })
    }
    renderer?.domElement.removeEventListener('webglcontextlost', lost)
    renderer?.domElement.removeEventListener('webglcontextrestored', wake)
    env?.dispose()
    renderer?.dispose()
  }
}
