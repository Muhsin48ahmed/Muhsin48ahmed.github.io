import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/** XY is the desktop, Z is height. Prop IDs follow the 16 live keycaps. */
export function buildDesk(board: T.Group, hit: T.Mesh[]) {
  const desk = new T.Group()
  const mat = (color: number, metalness = 0.18) =>
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.42 })
  const brass = mat(0xc8a564, 0.75),
    paper = mat(0xffedc8),
    jade = mat(0x105148),
    ink = mat(0x081d1d),
    alloy = mat(0x99a7a3, 0.77)
  function box(
    parent: T.Group,
    m: T.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    r = 0.035,
  ) {
    const item = new T.Mesh(new RoundedBoxGeometry(w, h, d, 1, r), m)
    item.position.set(x, y, z)
    parent.add(item)
    return item
  }
  const top = mat(0x976341)
  const cv = document.createElement('canvas')
  cv.width = 768
  cv.height = 512
  const ctx = cv.getContext('2d')!
  ctx.fillStyle = '#ebc490'
  ctx.fillRect(0, 0, 768, 512)
  for (let i = 0; i < 510; i++) {
    ctx.strokeStyle = 'rgba(83,38,16,' + (0.05 + 0.09 * Math.sin(i * 32) ** 2) + ')'
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.bezierCurveTo(230, i + Math.sin(i * 0.06) * 10, 590, i - 10, 768, i + Math.cos(i) * 2)
    ctx.stroke()
  }
  top.map = new T.CanvasTexture(cv)
  box(desk, top, 7.08, 5.71, 0.29, 0, 0, -0.17, 0.14)
  box(desk, brass, 7, 5.65, 0.045, 0, 0, -0.3, 0.02)
  box(desk, ink, 6.36, 4.96, 0.06, 0, -0.06, 0.02)
  box(desk, jade, 6.28, 4.88, 0.04, 0, -0.06, 0.05)
  // Bake soft contact shadows onto the writing mat instead of using a shadow pass on every frame.
  const shade = document.createElement('canvas')
  shade.width = 768
  shade.height = 600
  const brush = shade.getContext('2d')!
  brush.fillStyle = '#fff'
  brush.fillRect(0, 0, 768, 600)
  brush.filter = 'blur(13px)'
  brush.fillStyle = 'rgba(0,0,0,.55)'
  for (const [x, y, w, h] of [
    [-0.57, 1.14, 3.74, 2.09],
    [-2.06, -1.17, 1.51, 2.03],
    [0.38, -1.21, 2.28, 2.28],
  ] as const) {
    brush.fillRect((x - w / 2 + 3.22) * 122, (2.48 - y - h / 2) * 121, w * 122, h * 121)
  }
  brush.beginPath()
  brush.arc(666, 188, 100, 0, Math.PI * 2)
  brush.fill()
  jade.map = new T.CanvasTexture(shade)
  const matKey = mat(0x263233)
  const laptop = new T.Group(),
    notes = new T.Group(),
    cup = new T.Group()
  desk.add(laptop, notes, cup, board)
  board.scale.setScalar(0.44)
  board.position.set(0.38, -1.21, 0.34)
  laptop.position.set(-0.57, 1.14, 0.105)
  box(laptop, alloy, 3.74, 2.09, 0.12, 0, 0, 0.045)
  box(laptop, ink, 3.38, 1.13, 0.025, 0, 0.29, 0.115)
  box(laptop, mat(0x636e6e), 1.27, 0.61, 0.02, 0, -0.61, 0.115)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 13; i++)
      box(laptop, matKey, 0.224, 0.177, 0.03, (i - 6) * 0.255, 0.29 + (j - 2) * 0.213, 0.138, 0.009)
  const lid = new T.Group()
  laptop.add(lid)
  lid.position.set(0, 1, 0.09)
  lid.rotation.x = 1.27
  box(lid, ink, 3.72, 2.25, 0.1, 0, 1.11, 0)
  const screen = document.createElement('canvas')
  screen.width = 720
  screen.height = 415
  const c = screen.getContext('2d')!
  const grad = c.createLinearGradient(0, 0, 720, 415)
  grad.addColorStop(0, '#071918')
  grad.addColorStop(1, '#236659')
  c.fillStyle = grad
  c.fillRect(0, 0, 720, 415)
  c.strokeStyle = '#e4c382'
  for (let n = 0; n < 42; n++) {
    c.beginPath()
    c.ellipse(500, 213, 160, 81, n * 0.075, 0, Math.PI * 2)
    c.stroke()
  }
  c.fillStyle = '#f2e3c5'
  c.font = 'italic 140px Georgia'
  c.fillText('MA', 54, 263)
  const texture = new T.CanvasTexture(screen)
  texture.colorSpace = T.SRGBColorSpace
  const display = new T.Mesh(new T.PlaneGeometry(3.51, 2.02), new T.MeshBasicMaterial({ map: texture }))
  display.position.set(0, 1.12, 0.055)
  lid.add(display)
  notes.position.set(-2.06, -1.17, 0.16)
  notes.rotation.z = 0.14
  box(notes, ink, 1.49, 2.03, 0.19, 0, 0, 0.04)
  box(notes, paper, 1.45, 1.96, 0.14, 0.02, 0, 0.091)
  box(notes, mat(0x76452e), 1.51, 2.03, 0.045, 0, 0, 0.17)
  box(notes, brass, 0.62, 0.045, 0.02, -0.14, 0.4, 0.2)
  box(notes, ink, 0.09, 2.04, 0.03, 0.53, 0, 0.204)
  box(notes, brass, 0.09, 1.72, 0.09, 0.93, 0.08, 0.07)
  cup.position.set(2.24, 0.91, 0.08)
  function disc(m: T.Material, r: number, height: number, z: number) {
    const d = new T.Mesh(new T.CylinderGeometry(r, r * 0.93, height, 48), m)
    d.rotation.x = Math.PI / 2
    d.position.z = z
    cup.add(d)
  }
  disc(ink, 0.82, 0.035, 0.018)
  disc(paper, 0.79, 0.08, 0.063)
  disc(paper, 0.55, 0.66, 0.41)
  disc(brass, 0.505, 0.012, 0.745)
  disc(mat(0x2d1309), 0.47, 0.015, 0.754)
  const handle = new T.Mesh(new T.TorusGeometry(0.235, 0.068, 10, 36), paper)
  handle.position.set(0.59, 0, 0.43)
  handle.rotation.x = Math.PI / 2
  cup.add(handle)
  const props = [laptop, notes, cup]
  props.forEach((p, i) =>
    p.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.userData.id = 16 + i
        hit.push(o)
      }
    }),
  )
  return { desk, props, display }
}
