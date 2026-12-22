import * as T from 'three'

// Desk coordinates are XY, with Z pointing up. The sitter faces the laptop (+Y).
export function miniature(desk: T.Group) {
  const figure = new T.Group(),
    head = new T.Group()
  desk.add(figure)
  figure.position.set(0.34, -3.49, 0)
  figure.add(head)
  head.position.set(0, 0.2, 2.44)
  const skin = 0x81452a,
    suit = 0x14263c,
    hair = 0x101519
  const sphere = new T.SphereGeometry(1, 24, 18)
  const fabrics = new Map<number, T.MeshStandardMaterial>()
  function form(parent: T.Group, color: number, x: number, y: number, z: number, w: number, d: number, h: number) {
    if (!fabrics.has(color)) fabrics.set(color, new T.MeshStandardMaterial({ color, roughness: 0.74 }))
    const m = new T.Mesh(sphere, fabrics.get(color))
    m.position.set(x, y, z)
    m.scale.set(w, d, h)
    parent.add(m)
    return m
  }
  form(figure, 0x113c34, 0, -0.64, 0.38, 1.23, 0.28, 1.54)
  form(figure, suit, 0, 0, 0.62, 1.14, 0.58, 1.38)
  form(figure, skin, 0, 0.1, 1.86, 0.35, 0.36, 0.5)
  form(figure, 0xfff8ec, 0, 0.41, 1.32, 0.41, 0.16, 0.58).rotation.x = 0.24
  form(head, skin, 0, 0, 0, 0.655, 0.62, 0.8)
  form(head, skin, 0, 0.17, -0.28, 0.555, 0.49, 0.54)
  form(head, skin, 0, 0.61, -0.12, 0.115, 0.115, 0.15)
  form(head, 0x442722, 0, 0.646, -0.35, 0.182, 0.027, 0.032)
  form(head, hair, 0, 0.655, -0.284, 0.186, 0.024, 0.032)
  form(head, hair, 0, 0.46, -0.672, 0.2, 0.06, 0.062)
  form(head, hair, 0, -0.082, 0.445, 0.69, 0.655, 0.519)
  const curls = new T.InstancedMesh(new T.IcosahedronGeometry(0.086, 1), fabrics.get(hair), 225)
  for (let i = 0; i < curls.count; i++) {
    const z = i / curls.count,
      r = Math.sqrt(1 - z * z),
      a = i * 2.4
    curls.setMatrixAt(
      i,
      new T.Matrix4().makeTranslation(0.658 * r * Math.cos(a), 0.62 * r * Math.sin(a) - 0.08, 0.45 + 0.49 * z),
    )
  }
  head.add(curls)
  const hands: T.Group[] = []
  for (const s of [-1, 1]) {
    form(head, skin, s * 0.635, 0, -0.068, 0.104, 0.085, 0.184)
    form(head, 0xf5e8da, s * 0.24, 0.575, 0.014, 0.122, 0.046, 0.065)
    form(head, hair, s * 0.235, 0.612, 0.012, 0.056, 0.023, 0.061)
    form(head, 0xffffff, s * 0.218, 0.635, 0.036, 0.014, 0.01, 0.014)
    form(head, hair, s * 0.24, 0.574, 0.159, 0.147, 0.037, 0.033).rotation.y = s * 0.1
    form(figure, 0x263b52, s * 0.38, 0.476, 1.23, 0.202, 0.114, 0.715).rotation.y = s * 0.38
    form(figure, suit, s * 1.018, 0.155, 1.01, 0.335, 0.35, 0.837).rotation.x = 0.32
    const arm = form(figure, suit, s * 0.866, 1.01, 0.68, 0.28, 0.88, 0.285)
    arm.rotation.z = s * 0.31
    form(figure, 0xffffff, s * 0.662, 1.76, 0.72, 0.246, 0.12, 0.228)
    const hand = new T.Group()
    figure.add(hand)
    hands.push(hand)
    hand.position.set(s * 0.598, 2.065, 0.76)
    form(hand, skin, 0, 0, 0, 0.249, 0.293, 0.149)
    for (let i = 0; i < 4; i++) form(hand, skin, (i - 1.5) * 0.11, 0.244, -0.04, 0.062, 0.18, 0.077)
  }
  return (v: number, time: number) => {
    figure.visible = v > 0.001
    if (!figure.visible) return
    figure.scale.setScalar(v)
    head.rotation.x = -0.1 + 0.036 * Math.sin(time * 2)
    head.rotation.z = -0.2 + 0.14 * Math.sin(time * 0.9)
    hands.forEach((hand, i) => {
      hand.position.z = 0.818 + 0.063 * Math.sin(time * 11 + i * 3)
      hand.rotation.x = 0.16 * Math.sin(time * 11 + i * 3)
    })
  }
}
