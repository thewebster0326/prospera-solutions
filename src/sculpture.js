import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3,
  Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, Vector2,
  Vector3, WebGLRenderer
} from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { PARTS, SWEEP_INNER, SWEEP_OUTER } from './emblem.js'

const CX = 546, CY = 298, UNIT = 100, FLOOR = (CY - 460) / UNIT
const toWorld = ([x, y]) => [(x - CX) / UNIT, (CY - y) / UNIT]
const { damp, lerp, clamp, smoothstep } = MathUtils

/* One pose per scroll panel. `plaster` turns a part from its real finish (0) into
   unpainted plaster (1), so the part being described is the one in colour. */
const REST = { turn: 0, tilt: 0.04, size: 1, pillar: [0, 0], bars: [0, 0], sweep: [0, 0], fan: 0, grow: 0, orbit: 0 }
const POSES = {
  hero: { ...REST, turn: -0.5, tilt: 0.07 },
  about: { ...REST, turn: 0.45, tilt: 0.05, size: 1.06 },
  // [plaster, forward]
  longterm: { ...REST, turn: -0.62, tilt: 0.06, bars: [1, 0.75], sweep: [1, 0.35] },
  invest: { ...REST, turn: 0.55, tilt: 0.09, pillar: [1, -0.35], sweep: [1, 0.15], bars: [0, 0.25], fan: 0.42, grow: 0.32 },
  shortterm: { ...REST, turn: -0.35, tilt: 0.16, pillar: [1, 0], bars: [1, 0], orbit: 0.4 },
  estates: { ...REST, turn: 0, tilt: 0.02, size: 1.04 }
}

function shapeFrom (d) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
  const pts = paths[0].toShapes()[0].getPoints(36).map(p => new Vector2(...toWorld([p.x, p.y])))
  return new Shape(pts)
}

function solid (d, depth, bevel = 0.022) {
  const geo = new ExtrudeGeometry(shapeFrom(d), {
    depth: depth - bevel * 2, bevelSize: bevel * 0.7, bevelOffset: -bevel * 0.7, bevelThickness: bevel, bevelSegments: 3, curveSegments: 1
  })
  geo.translate(0, 0, -(depth - bevel * 2) / 2)
  return toCreasedNormals(geo, 0.3)
}

// How far in front of the pillar the sweep travels: starts behind, passes the front, comes back level.
const sweepDepth = t => -0.55 + 1.35 * smoothstep(t, 0, 0.42) - 0.8 * smoothstep(t, 0.55, 1)

function sweepGeometry () {
  const curve = pts => new CatmullRomCurve3(pts.map(p => new Vector3(...toWorld(p), 0)), false, 'centripetal')
  const outer = curve(SWEEP_OUTER), inner = curve(SWEEP_INNER)
  const LONG = 220, ROUND = 28, pos = [], index = []
  const mid = new Vector3(), across = new Vector3()
  for (let i = 0; i <= LONG; i++) {
    const t = i / LONG, a = outer.getPoint(t), b = inner.getPoint(t)
    mid.addVectors(a, b).multiplyScalar(0.5)
    across.subVectors(a, b).multiplyScalar(0.5)
    const thick = across.length() * 0.62
    for (let j = 0; j < ROUND; j++) {
      const q = (j / ROUND) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q)
      pos.push(mid.x + across.x * c, mid.y + across.y * c, sweepDepth(t) + thick * Math.sign(s) * Math.abs(s) ** 0.8)
      if (i < LONG) {
        const n = (j + 1) % ROUND, k = i * ROUND
        index.push(k + j, k + n, k + ROUND + j, k + n, k + ROUND + n, k + ROUND + j)
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

/* A photographic studio, only ever seen as reflections: white room, tall soft boxes, dark flags for contrast. */
function studio (renderer) {
  const room = new Scene()
  const box = (w, h, d, x, y, z, color, power = 1) => {
    const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  room.add(new Mesh(new BoxGeometry(24, 16, 24), new MeshBasicMaterial({ color: '#8d9cad', side: BackSide })))
  // Key strips sit side-on, so they catch curves and edges but not the flat faces
  box(3, 9, 0.1, -10, 2, -0.5, '#ffffff', 7)
  box(1.8, 9, 0.1, 10, 1, -1, '#fff3dc', 6)
  box(10, 5, 0.1, 0, 7.5, 1, '#ffffff', 3.4)
  // Broad, dim panels that the flat gold faces reflect
  box(6, 9, 0.1, -7, 1, 7.5, '#fff8ea', 1.15)
  box(6, 9, 0.1, 7, 1, 7.5, '#fff8ea', 1)
  box(6, 9, 0.1, 0, 1, 11, '#dfe8f5', 0.42)
  box(4, 8, 0.1, -7, 0, -8, '#1b2a3c')
  box(4, 8, 0.1, 8, 0, -8, '#33475c')
  const pmrem = new PMREMGenerator(renderer)
  const map = pmrem.fromScene(room, 0.025).texture
  pmrem.dispose()
  return map
}

function softShadow () {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(7,27,49,.42)')
  r.addColorStop(0.45, 'rgba(7,27,49,.16)')
  r.addColorStop(1, 'rgba(7,27,49,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 256, 256)
  return new CanvasTexture(c)
}

export function createSculpture (canvas, panels, { still = false, opening = true } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.environment = studio(renderer)
  const camera = new PerspectiveCamera(24, 1, 0.1, 80)

  const key = new DirectionalLight('#fff6e6', 2.1)
  key.position.set(-3.6, 6, 5)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 16 })
  key.shadow.radius = 5
  key.shadow.normalBias = 0.03
  scene.add(key)

  const lacquer = () => new MeshPhysicalMaterial({ color: '#05264d', metalness: 0.12, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 })
  const gold = () => new MeshPhysicalMaterial({ color: '#cf9f48', metalness: 1, roughness: 0.24 })
  const mats = { pillar: [lacquer()], bars: [lacquer(), gold()], sweep: [gold()] }
  const PLASTER = new Color('#b4c2d1')
  for (const m of Object.values(mats).flat()) {
    m.userData = { color: m.color.clone(), metalness: m.metalness, roughness: m.roughness, clearcoat: m.clearcoat }
  }
  const finish = (list, plaster) => {
    for (const m of list) {
      const u = m.userData
      m.color.lerpColors(u.color, PLASTER, plaster)
      m.metalness = lerp(u.metalness, 0, plaster)
      m.roughness = lerp(u.roughness, 0.72, plaster)
      m.clearcoat = lerp(u.clearcoat, 0, plaster)
    }
  }
  const mesh = (geo, mat, parent) => {
    const m = new Mesh(geo, mat)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  // A group whose origin sits at its own foot, so scaling makes it grow upwards.
  const footed = (y, parent) => {
    const g = new Group(), inner = new Group()
    g.position.y = y
    inner.position.y = -y
    g.add(inner)
    parent.add(g)
    return [g, inner]
  }

  const mark = new Group()
  scene.add(mark)
  const [pillar, pillarIn] = footed(FLOOR, mark)
  mesh(solid(PARTS.pillarTop, 0.62), mats.pillar[0], pillarIn)
  mesh(solid(PARTS.pillarBase, 0.62), mats.pillar[0], pillarIn)
  const bars = [['bar1', 390, 0], ['bar2', 380, 0], ['bar3', 359, 1]].map(([name, foot, m]) => {
    const [g, inner] = footed((CY - foot) / UNIT, mark)
    mesh(solid(PARTS[name], 0.5), mats.bars[m], inner)
    return g
  })
  const sweep = new Group()
  mark.add(sweep)
  const ribbon = mesh(sweepGeometry(), mats.sweep[0], sweep)
  const tip = toWorld([722, 222])
  const head = new Group()
  head.position.set(...tip, sweepDepth(1))
  sweep.add(head)
  mesh(solid(PARTS.arrowHead, 0.13, 0.03).translate(-tip[0], -tip[1], 0), mats.sweep[0], head)

  const stone = new MeshPhysicalMaterial({ color: '#e9eef3', roughness: 0.55, metalness: 0 })
  for (const [r, h, y] of [[2.25, 0.12, 0], [2.75, 0.12, -0.12]]) {
    const step = mesh(new CylinderGeometry(r, r, h, 128), stone, mark)
    step.position.y = FLOOR + y - h / 2 - 0.005
  }
  const shade = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: softShadow(), transparent: true, depthWrite: false, toneMapped: false }))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = FLOOR - 0.26
  mark.add(shade)

  /* ---- framing ---- */
  let w = 1, h = 1, tops = []
  function layout () {
    const box = canvas.parentElement.getBoundingClientRect()
    w = Math.max(1, box.width)
    h = Math.max(1, box.height)
    const wide = w >= 960
    renderer.setPixelRatio(Math.min(devicePixelRatio, wide ? 2 : 2.25))
    renderer.setSize(w, h, false)
    const aspect = w / h
    // The clear area for the sculpture: below the header, and above the text on small screens
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
    const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head')) * rem
    const room = (wide ? h : h / 2) - top
    // Visible height, in scene units, that fits it into that area
    const view = wide ? Math.max(4.9 * h / room, 5.9 / (aspect * 0.52)) : Math.max(4.25 * h / room, 5.7 / aspect)
    const dist = view / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2))
    camera.aspect = aspect
    camera.position.set(0, dist * 0.075, dist)
    camera.lookAt(0, -0.12, 0)
    camera.setViewOffset(w, h, wide ? -w * 0.225 : 0, h / 2 - (top + room / 2), w, h)
    tops = panels.map(p => p.getBoundingClientRect().top + scrollY)
  }

  const names = panels.map(p => p.dataset.pose)
  function poseAt () {
    let i = 0, t = 0
    for (let n = 1; n < tops.length; n++) {
      const k = smoothstep((scrollY + h - tops[n]) / h, 0.2, 0.8)
      if (k > 0) { i = n - 1; t = k }
    }
    const a = POSES[names[i]], b = POSES[names[Math.min(i + 1, names.length - 1)]], out = {}
    for (const k in a) out[k] = Array.isArray(a[k]) ? a[k].map((v, n) => lerp(v, b[k][n], t)) : lerp(a[k], b[k], t)
    return out
  }

  /* ---- motion ---- */
  let now = null, clock = opening ? 0 : 12, last = 0, px = 0, py = 0, sx = 0, sy = 0
  const ease = (from, len) => 1 - (1 - clamp((clock - from) / len, 0, 1)) ** 4
  function draw (dt) {
    const goal = poseAt()
    const follow = (v, g) => still || !now ? g : damp(v, g, 7, dt)
    const next = {}
    for (const k in goal) next[k] = Array.isArray(goal[k]) ? goal[k].map((g, n) => follow(now?.[k][n], g)) : follow(now?.[k], goal[k])
    now = next
    clock = still ? 99 : clock + dt
    sx = damp(sx, px, 4, dt)
    sy = damp(sy, py, 4, dt)

    const sway = still ? 0 : Math.sin(clock * 0.5) * 0.045
    mark.rotation.set(now.tilt + sy * 0.05, now.turn + sx * 0.22 + sway, 0)
    mark.scale.setScalar(now.size)

    // Opening: the pillar stands up, the bars grow, then the sweep is drawn around them
    pillar.scale.y = Math.max(0.001, ease(0.15, 1.3))
    pillar.position.z = now.pillar[1]
    bars.forEach((b, i) => {
      b.scale.y = Math.max(0.001, ease(0.75 + i * 0.16, 1.1) * (1 + now.grow * (0.35 + i * 0.4)))
      b.position.z = now.bars[1] + now.fan * (2 - i)
      b.position.x = now.fan * (i - 1) * 0.35
    })
    const drawn = ease(1.35, 1.5)
    ribbon.geometry.setDrawRange(0, Math.floor(ribbon.geometry.index.count * drawn / 168) * 168)
    head.scale.setScalar(Math.max(0.001, ease(2.0, 0.7)))
    sweep.position.z = now.sweep[1]
    sweep.rotation.y = now.orbit * (still ? 0.5 : 0.5 + Math.sin(clock * 0.7) * 0.5)
    sweep.scale.setScalar(1 + now.orbit * 0.12)

    finish(mats.pillar, now.pillar[0])
    finish(mats.bars, now.bars[0])
    finish(mats.sweep, now.sweep[0])
    renderer.render(scene, camera)
  }

  let frame = 0, visible = false
  const tick = time => {
    frame = visible ? requestAnimationFrame(tick) : 0
    const dt = Math.min((time - last) / 1000, 0.05)
    last = time
    draw(dt)
  }
  const wake = () => {
    if (still) return draw(0)
    if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
  }
  layout()
  new ResizeObserver(() => { layout(); wake() }).observe(canvas.parentElement)
  new ResizeObserver(() => { layout(); wake() }).observe(panels[0].parentElement)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }).observe(canvas.parentElement)
  if (still) addEventListener('scroll', () => visible && draw(0), { passive: true })
  else if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', e => {
      px = e.clientX / innerWidth * 2 - 1
      py = e.clientY / innerHeight * 2 - 1
    }, { passive: true })
  }
  draw(0)
}
