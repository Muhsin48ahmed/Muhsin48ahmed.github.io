import * as T from 'three'

// Reuse every blade of the sculpture as a plate in a connected service stack.
export function serviceNetwork(root: T.Group) {
  const centers = [new T.Vector3()]
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    centers.push(new T.Vector3(2.38 * Math.cos(a), 0.24 * Math.sin(2 * a), 2.38 * Math.sin(a)))
  }
  const connections = new T.Group()
  root.add(connections)
  const brass = new T.MeshBasicMaterial({ color: 0xb38b49 })
  const light = new T.MeshBasicMaterial({ color: 0xffe6ac })
  const routes = centers.slice(1).flatMap((point, i) =>
    [centers[0]!, centers[((i + 1) % 6) + 1]!].map((end) => {
      const path = new T.LineCurve3(point, end)
      const rail = new T.Mesh(new T.TubeGeometry(path, 1, 0.024, 6, false), brass)
      const packet = new T.Mesh(new T.BoxGeometry(0.105, 0.105, 0.105), light)
      connections.add(rail, packet)
      return { path, packet }
    }),
  )
  const rotation = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0))
  const aim = new T.Vector3()
  return {
    update(progress: number, time: number) {
      connections.visible = progress > 0.86
      if (!connections.visible) return
      connections.scale.setScalar(T.MathUtils.smoothstep(progress, 0.86, 1))
      routes.forEach(({ path, packet }, i) => path.getPoint((time * 0.00038 + i * 0.17) % 1, packet.position))
    },
    plate(o: T.Mesh, i: number, p: number) {
      if (!p) return
      const stack = i % 7
      aim.copy(centers[stack]!)
      aim.y += (Math.floor(i / 7) - 8) * (stack ? 0.074 : 0.113)
      o.position.lerp(aim, p)
      o.quaternion.slerp(rotation, p)
      const size = T.MathUtils.lerp(o.scale.x, 1, p)
      o.scale.set(size - 0.37 * p, size + 0.09 * p, size)
    },
    dispose() {
      connections.traverse((o) => {
        if (o instanceof T.Mesh) o.geometry.dispose()
      })
      brass.dispose()
      light.dispose()
    },
  }
}
