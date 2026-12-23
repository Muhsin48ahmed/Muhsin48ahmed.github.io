import { monogram } from './monogram'
import { serviceNetwork } from './serviceNetwork'
import { frameQuality } from './quality'
import { buildDesk } from './desk'
import { studioCamera } from './studioCamera'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export interface ArtOptions {
  keyboard: boolean
  push?: number
  screen?: HTMLVideoElement | null
  clock?: number
  mode: number
  paused: boolean
  reduced: boolean
  onKey?: (index: number) => void
}

function sculpture(scene: T.Scene) {
  const root = new T.Group()
  scene.add(root)
  const geo = new RoundedBoxGeometry(2.04, 1.13, 0.064, 3, 0.031)
  const material = new T.ShaderMaterial({
    uniforms: { dusk: { value: 0 }, lightShift: { value: 0 } },
    vertexShader: `
varying vec3 n,local,world;
void main(){
 local=position;
 n=normalMatrix*normal;
 world=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,
    fragmentShader: `
varying vec3 n,local,world;
uniform float dusk,lightShift;
float band(float x,float w){return exp(-x*x/(w*w));}
void main(){
 vec3 N=normalize(n),R=reflect(vec3(0.,0.,-1.),N);
 float l=dot(N,normalize(vec3(-.7,1.,.4)));
 float a=R.y+.38*R.x+lightShift;
 float v=.5+.5*sin(a*4.+world.y*.54+R.z);
 float f=pow(1.-abs(N.z),3.);
 float s=band(a-.65,.22)+.45*band(a+.45,.13)+.6*band(R.x-.73,.18);
 float ao=clamp(.57+world.z*.18+world.y*.09,.08,1.);
 vec3 jade=mix(vec3(.012,.098,.101),vec3(.055,.57,.51),v*.66+.32*l);
 vec3 brass=mix(vec3(.38,.19,.075),vec3(1.,.85,.57),v);
 float edge=smoothstep(.984,1.018,abs(local.x)) + smoothstep(.535,.564,abs(local.y));
 float gold=smoothstep(.35,1.38,world.x-world.y*.78+.32*sin(world.z*3.));
 float grain=fract(sin(floor(local.y*620.)*18.19)*4213.);
 float satin=band(a-.43,.055)*(.55+.45*grain);
 float frost=smoothstep(.45,1.7,-world.x+world.y*.45)*(.27+.41*f);
 vec3 base=mix(jade,brass,gold)*(1.+(grain-.5)*.076);
 base=mix(base,vec3(.68,.91,.87),frost*.52);
 base+=vec3(1.,.91,.66)*satin*(.08+.21*gold);
 base*=.84+.16*smoothstep(-2.9,-1.4,world.y);
 vec3 col=base*(.38+.9*ao+.19*l)+s*mix(vec3(.72,1.,1.),vec3(1.,.94,.72),gold)*(.15+.53*ao)+.18*f;
 col*=mix(.45,1.,smoothstep(.02,.97,max(abs(local.x),abs(local.y)*1.8)));
 col+=edge*(vec3(.16,.19,.16)+.22*s);
 col=mix(col,col*vec3(.72,.89,.95)+(.38*s+.34*f)*mix(vec3(.4,1.,.91),vec3(1.,.79,.41),gold),dusk);
 col=1.-exp(-1.12*max(col,vec3(0.)));
 gl_FragColor=vec4(pow(col,vec3(1.1)),1.);
}`,
  })
  const count = 122,
    parts = Array.from({ length: count }, () => {
      let o = new T.Mesh(geo, material)
      root.add(o)
      return o
    })
  const network = serviceNetwork(root)
  const q = new T.Object3D(),
    pi = Math.PI
  function pose(i: number, m: number, time: number) {
    const u = i / count,
      t = u * 2 * pi
    q.rotation.set(0, 0, 0)
    if (m === 3) {
      const mark = monogram(u)
      q.position.set(mark.x * 0.052, mark.y * 0.052, 0.12 * Math.sin(t * 3 + time))
      q.rotateZ(mark.angle)
      q.rotateX(0.48)
    } else if (m === 0) {
      q.position.set(2.14 * Math.cos(t), 2.14 * Math.sin(t), 0.44 * Math.sin(2 * t + time))
      q.rotateZ(t)
      q.rotateX(pi / 2)
      q.rotateZ(t * 1.5 + time + 0.4)
    } else if (m === 1) {
      q.position.set((u - 0.5) * 5.65, 1.04 * Math.sin(t + time + 0.3), 0.66 * Math.cos(t + time))
      q.rotateY(pi / 2)
      q.rotateX(0.78 * Math.cos(t + time))
      q.rotateZ(t + time)
    } else {
      q.position.set(1.05 * Math.cos(t * 2 + time), 4.9 * (u - 0.5), 1.05 * Math.sin(t * 2 + time))
      q.rotateY(-t * 2 - time)
      q.rotateX(pi / 2)
      q.rotateZ(t + time)
    }
  }
  let aim = -1,
    moveUntil = 0
  let firstFrame = -1
  let leavingMark = false
  let previous = -1,
    start = 0,
    x = 0,
    y = 0,
    light = 0,
    auto = 0
  return {
    move(e: PointerEvent, dragging: boolean, dx: number, dy: number) {
      if (!dragging && e.pointerType === 'mouse') {
        const canvas = e.currentTarget as HTMLCanvasElement
        aim = Math.atan2(canvas.clientHeight * 0.5 - e.offsetY, e.offsetX - canvas.clientWidth * 0.5) + 0.48
        moveUntil = performance.now() + 550
      }
      if (dragging) {
        x += dy * 0.009
        y += dx * 0.009
      }
    },
    draw(t: number, dt: number, scroll: number, options: ArtOptions, dragging: boolean) {
      const { mode, paused, reduced } = options
      if (firstFrame < 0) firstFrame = options.clock === undefined ? t : 0
      const morph =
        mode !== 0 || options.clock !== undefined || paused || reduced
          ? 0
          : T.MathUtils.smoothstep(window.scrollY / window.innerHeight, 0.025, 0.34)
      const assembling =
        morph === 0 &&
        !reduced &&
        (!paused || options.clock !== undefined) &&
        previous <= 0 &&
        mode === 0 &&
        t - firstFrame < 2050
      const shift = paused || reduced ? 0 : 0.34 * morph + (moveUntil > t ? 0.17 * Math.cos(aim) : 0)
      light += (shift - light) * (1 - Math.exp(-dt * 0.009))
      material.uniforms.lightShift!.value = light
      material.uniforms.dusk!.value = document.documentElement.dataset.theme === 'night' ? 1 : 0
      if (options.clock !== undefined) auto = reduced ? 0 : options.clock * 0.22
      else if (!paused && !dragging) auto += dt * 0.00022
      if (mode !== previous) {
        if (previous >= 0) {
          start = t
          for (const o of parts) {
            o.userData.size = o.scale.x
            o.userData.p = o.position.clone()
            o.userData.q = o.quaternion.clone()
          }
        }
        leavingMark = previous === 3
        previous = mode
      }
      const turn = reduced ? 1 : T.MathUtils.smoothstep(t - start, 0, 880)
      const face = (mode === 3 ? turn : leavingMark ? 1 - turn : 0) * (1 - morph)
      root.rotation.set(
        x + 0.48 * (1 - face) + 0.27 * morph,
        y - 0.52 * (1 - face) + scroll * 0.63,
        -0.48 * (1 - face) + 0.48 * morph,
      )
      root.position.y = (window.innerWidth > 800 ? -1.06 : -0.58) * morph
      root.scale.setScalar(1 - 0.21 * morph)
      network.update(morph, t)
      parts.forEach((o, i) => {
        pose(i, mode, auto)
        if (assembling && !o.userData.p) {
          const u = T.MathUtils.smoothstep(t - firstFrame, 410 + i * 4, 1470 + i * 4)
          o.position.copy(q.position).multiplyScalar(1 + (1 - u) * 0.52)
          o.position.z += (1 - u) * Math.sin(i * 0.38) * 2.4
          o.quaternion.copy(q.quaternion)
          o.rotateY((1 - u) * 1.34)
          o.scale.setScalar(0.001 + 0.999 * u)
          return
        }
        o.scale.setScalar(1)
        const a = reduced ? 1 : T.MathUtils.smoothstep(t - start - i * 1.8, 0, 880)
        o.scale.setScalar(T.MathUtils.lerp(o.userData.size ?? 1, mode === 3 ? 0.24 : 1, a))
        if (a < 1 && o.userData.p) {
          o.position.lerpVectors(o.userData.p, q.position, a)
          o.quaternion.slerpQuaternions(o.userData.q, q.quaternion, a)
        } else {
          o.position.copy(q.position)
          o.quaternion.copy(q.quaternion)
        }
        if (!reduced && !paused && !dragging && options.clock === undefined && moveUntil > t && morph === 0) {
          const distance =
            mode === 0 ? Math.cos((i / count) * 2 * pi - aim) : Math.cos((i / count) * 2 * pi - aim - auto)
          const force = Math.exp(12 * (distance - 1)) * T.MathUtils.smoothstep(moveUntil - t, 0, 510)
          o.position.multiplyScalar(1 + 0.047 * force)
          o.rotateY(0.105 * force)
        }
        network.plate(o, i, morph)
      })
    },
    dispose() {
      network.dispose()
      geo.dispose()
      material.dispose()
    },
  }
}

function keyboard(
  room: T.Scene,
  r: T.WebGLRenderer,
  cam: T.OrthographicCamera,
  pad: HTMLCanvasElement,
  select: (index: number) => void,
) {
  const board = new T.Group(),
    lamp = new T.DirectionalLight(0xfff7de, 1.9)
  const env = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(r)
  const targetMap = pmrem.fromScene(env, 0.03)
  room.environment = targetMap.texture
  env.dispose()
  pmrem.dispose()
  lamp.position.set(-4, 7, 4)
  room.add(lamp)
  function metal(color: number, metalness = 0.38, roughness = 0.37) {
    return new T.MeshStandardMaterial({ color, metalness, roughness })
  }
  const brass = metal(0xc39a54, 0.83, 0.23),
    ink = metal(0x092724, 0.66),
    ivory = metal(0xf6efdb, 0.17),
    jade = metal(0x0a5046, 0.22)
  function block(parent: T.Group, m: T.Material, width: number, height: number, d: number, z: number, b: number) {
    const ob = new T.Mesh(new RoundedBoxGeometry(width, height, d, 3, b), m)
    ob.position.z = z
    parent.add(ob)
    return ob
  }
  block(board, ink, 5.18, 5.18, 0.56, -0.29, 0.24)
  block(board, brass, 5.17, 5.17, 0.105, -0.22, 0.05)
  block(board, brass, 4.97, 4.97, 0.12, -0.005, 0.059)
  block(board, ink, 4.87, 4.87, 0.12, 0.02, 0.059)
  const keys: T.Group[] = [],
    hit: T.Mesh[] = [],
    ray = new T.Raycaster()
  const names = [
    ['Go', 'TS', 'SQL', 'R'],
    ['React', 'Gin', 'Nx', 'NATS'],
    ['NLP', 'NumPy', 'XGB', 'pandas'],
    ['PG', 'BI', 'MySQL', 'Mongo'],
  ]
  names.flat().forEach((tag, i) => {
    const key = new T.Group(),
      row = Math.floor(i / 4),
      col = i % 4
    board.add(key)
    keys.push(key)
    key.position.set((col - 1.5) * 1.155, (1.5 - row) * 1.155, 0)
    const m = i === 10 ? brass : col === 0 || row === 3 ? jade : ivory
    const cap = block(key, m, 1.107, 1.107, 0.57, 0.373, 0.135)
    cap.userData.id = i
    hit.push(cap)
    const cv = document.createElement('canvas')
    cv.width = cv.height = 256
    const ctx = cv.getContext('2d')!
    ctx.fillStyle = m === jade ? '#fff6d7' : '#132e26'
    ctx.textAlign = 'center'
    ctx.font = 'bold ' + (tag.length > 4 ? 56 : tag.length > 2 ? 67 : 90) + 'px Helvetica'
    ctx.fillText(tag, 128, 151)
    const map = new T.CanvasTexture(cv)
    map.colorSpace = T.SRGBColorSpace
    const text = new T.Mesh(new T.PlaneGeometry(0.91, 0.91), new T.MeshBasicMaterial({ map, transparent: true }))
    text.position.z = 0.662
    key.add(text)
  })
  const { desk, props, display } = buildDesk(board, hit)
  room.add(desk)
  const idleScreen = display.material.map
  const center = new T.Vector3()
  let movie: T.CanvasTexture | undefined
  let capturedTime = -1
  let hovered = -1,
    pressed = -1,
    until = 0,
    mx = 0,
    my = 0
  function target(e: MouseEvent) {
    const b = pad.getBoundingClientRect()
    mx = ((e.clientX - b.left) / b.width) * 2 - 1
    my = 1 - ((e.clientY - b.top) / b.height) * 2
    ray.setFromCamera(new T.Vector2(mx, my), cam)
    return ray.intersectObjects(hit, false)[0]?.object.userData.id ?? -1
  }
  const reset = () => {
    mx = my = 0
    hovered = -1
  }
  const press = (e: MouseEvent) => {
    const i = target(e)
    if (i < 0) return
    pressed = i
    until = performance.now() + 370
    select(i)
  }
  pad.addEventListener('pointerleave', reset)
  pad.addEventListener('click', press)
  return {
    move(e: PointerEvent) {
      hovered = target(e)
    },
    draw(t: number, dt: number, scroll: number, { reduced, mode, push = 0, screen }: ArtOptions) {
      // Resolve the keyboard into its resting pose as it reaches the viewport centre.
      const arrival = T.MathUtils.smoothstep(scroll, 0.04, 0.68)
      lamp.position.set(-4 + mx * 4, 7 + my * 3, 4)
      lamp.intensity = document.documentElement.dataset.theme === 'night' ? 1.2 : 1.9
      // Move to the laptop's optical axis, then match its screen to the film frame.
      if (screen && screen.readyState >= 2 && !movie) {
        // A paused video may never issue a frame callback. Freeze its decoded opening
        // frame on the laptop while the full-size player takes over.
        const still = document.createElement('canvas')
        still.width = screen.videoWidth
        still.height = screen.videoHeight
        still.getContext('2d')!.drawImage(screen, 0, 0)
        movie = new T.CanvasTexture(still)
        movie.colorSpace = T.SRGBColorSpace
        capturedTime = screen.currentTime
      } else if (
        movie &&
        screen?.paused &&
        !screen.seeking &&
        screen.readyState >= 2 &&
        capturedTime !== screen.currentTime
      ) {
        // On the return trip, keep the exact frame where the film paused.
        movie.image.getContext('2d')!.drawImage(screen, 0, 0)
        movie.needsUpdate = true
        capturedTime = screen.currentTime
      }
      display.material.map = push > 0.04 && movie ? movie : idleScreen
      const align = T.MathUtils.smoothstep(push, 0, 0.73)
      const drift = 1 - align
      desk.rotation.set(
        (-0.6 + (reduced ? 0 : my * 0.08)) * drift - 1.27 * align,
        (scroll * 0.2 + (reduced ? 0 : mx * 0.09)) * drift,
        (-0.1 - arrival * 0.18) * drift,
      )
      // The inline canvas overhangs its column. Match the visible film width before dissolving.
      const container = pad.closest<HTMLElement>('.desk-scene')
      const ratio = container ? container.clientWidth / pad.clientWidth : 1
      const zoom = T.MathUtils.smoothstep(push, 0.17, 0.86)
      desk.scale.setScalar(T.MathUtils.lerp(0.91, ((cam.right - cam.left) * ratio) / cam.zoom / 3.51, zoom))
      desk.position.set(0, -0.35, 0)
      display.getWorldPosition(center)
      desk.position.x -= center.x * align
      desk.position.y -= center.y * align
      props.forEach((item, i) => {
        const lift = hovered === 16 + i || mode === 16 + i ? 0.22 : 0
        const end = ([0.105, 0.16, 0.08][i] ?? 0) + lift
        item.position.z += (end - item.position.z) * (reduced ? 1 : 1 - Math.exp(-dt * 0.021))
      })
      keys.forEach((k, i) => {
        // Land diagonally across the four rows. Interaction takes precedence.
        const delay = (Math.floor(i / 4) + (i % 4)) * 0.045
        const lift = T.MathUtils.smoothstep(scroll, 0.03 + delay, 0.39 + delay)
        const destination =
          pressed === i && t < until ? -0.19 : hovered === i ? 0.17 : mode === i ? 0.36 : lift * 0.92
        k.position.z += (destination - k.position.z) * (reduced ? 1 : 1 - Math.exp(-dt * 0.025))
      })
    },
    dispose() {
      pad.removeEventListener('pointerleave', reset)
      pad.removeEventListener('click', press)
      display.material.map = idleScreen
      movie?.dispose()
      targetMap.dispose()
      desk.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose()
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.map?.dispose()
          o.material.dispose()
        }
      })
    },
  }
}

/** Each canvas renders only while visible. Keep the pose when scrolling away. */
export function mountArt(
  canvas: HTMLCanvasElement,
  options: { current: ArtOptions },
  ready: () => void,
  fail: () => void,
) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const cam = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 60)
  cam.position.z = 16
  const scene = new T.Scene()
  const isPad = options.current.keyboard
  const art = isPad ? keyboard(scene, r, cam, canvas, (i) => options.current.onKey?.(i)) : sculpture(scene)
  let visible = false
  let dirtyUntil = 0
  const wake = () => {
    dirtyUntil = performance.now() + 1100
    if (visible && !frameId) frameId = requestAnimationFrame(frame)
  }
  const resize = new ResizeObserver(() => {
    wake()
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const v = Math.max(7.92, (7.45 * h) / w)
    cam.left = -(cam.right = (v * w) / h / 2)
    cam.bottom = -(cam.top = v / 2)
    cam.updateProjectionMatrix()
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
    r.setSize(w, h, false)
  })
  resize.observe(canvas)
  let dragging = false,
    last = 0,
    frameId = 0,
    lastMode = -1
  let lastPush: number | undefined, lastClock: number | undefined
  let lastScrollY = -1
  window.addEventListener('studio-light', wake)
  canvas.addEventListener('pointerleave', wake)
  canvas.addEventListener('click', wake)
  const update = () => {
    if (visible) wake()
  }
  canvas.addEventListener('pose-change', wake)
  window.addEventListener('scroll', update, { passive: true })
  document.addEventListener('visibilitychange', update)
  document.addEventListener('close', update, true)
  const main = canvas.closest('main')
  const modalObserver = main ? new MutationObserver(update) : null
  if (main) modalObserver?.observe(main, { attributes: true, attributeFilter: ['inert'] })
  function frame(t: number) {
    frameId = 0
    if (
      options.current.clock === undefined &&
      (document.hidden || document.querySelector('dialog[open],.cinema[data-case]'))
    )
      return
    if (lastPush !== options.current.push || lastClock !== options.current.clock) {
      lastPush = options.current.push
      lastClock = options.current.clock
      wake()
    }
    if (lastMode !== options.current.mode || lastScrollY !== window.scrollY) {
      wake()
      lastMode = options.current.mode
      lastScrollY = window.scrollY
    }
    // No GPU work for a resting keyboard or a paused sculpture.
    if (t > dirtyUntil && (isPad || options.current.paused || options.current.reduced)) return
    if (!frameId) frameId = requestAnimationFrame(frame)
    const quality = frameQuality(t)
    if (last && !quality.effects && t - last < 32) return
    const ratio = Math.min(quality.maxDpr, devicePixelRatio, 1.65)
    if (r.getPixelRatio() !== ratio) r.setPixelRatio(ratio)
    scene.environmentIntensity = quality.effects ? 1 : 0.65
    const bounds = canvas.getBoundingClientRect()
    const { travel: scroll, zoom } = studioCamera(
      bounds,
      options.current.reduced || options.current.paused || lastClock !== undefined,
    )
    cam.zoom = zoom
    cam.updateProjectionMatrix()
    if (!isPad && lastClock === undefined)
      canvas
        .closest('figure')
        ?.style.setProperty('--assembly', String(T.MathUtils.smoothstep(scrollY / innerHeight, 0.26, 0.34)))
    art.draw(
      lastClock === undefined ? t : lastClock * 1000,
      Math.min(50, t - last),
      scroll,
      options.current,
      dragging,
    )
    r.render(scene, cam)
    if (!last) ready()
    last = t
  }
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frameId)
    visible = !!entry?.isIntersecting
    frameId = 0
    if (visible) wake()
  })
  visibility.observe(canvas)
  let lastX = 0
  let lastY = 0
  canvas.onpointerdown = (e) => {
    lastX = e.clientX
    lastY = e.clientY
    if (!isPad) {
      canvas.setPointerCapture(e.pointerId)
      dragging = true
    }
  }
  canvas.onlostpointercapture = () => {
    dragging = false
  }
  canvas.onpointermove = (e) => {
    wake()
    art.move(e, dragging, e.clientX - lastX, e.clientY - lastY)
    lastX = e.clientX
    lastY = e.clientY
  }
  canvas.addEventListener('webglcontextlost', fail)
  return () => {
    cancelAnimationFrame(frameId)
    visible = false
    modalObserver?.disconnect()
    canvas.removeEventListener('pose-change', wake)
    window.removeEventListener('scroll', update)
    document.removeEventListener('visibilitychange', update)
    document.removeEventListener('close', update, true)
    visibility.disconnect()
    resize.disconnect()
    canvas.onpointerdown = canvas.onlostpointercapture = canvas.onpointermove = null
    window.removeEventListener('studio-light', wake)
    canvas.removeEventListener('pointerleave', wake)
    canvas.removeEventListener('click', wake)
    canvas.removeEventListener('webglcontextlost', fail)
    art.dispose()
    r.dispose()
  }
}
