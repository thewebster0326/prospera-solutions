import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, MathUtils, Mesh, PerspectiveCamera, Scene, Vector3
} from 'three'
import { CY, UNIT, createRenderer, gold, groundShade, keyLight, lacquer, paint, solid, stone, studio, toWorld } from './kit.js'
import { PARTS, SWEEP_INNER, SWEEP_OUTER } from './emblem.js'

const FLOOR = (CY - 460) / UNIT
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

// How far in front of the pillar the sweep travels: starts behind, passes the front, comes back level.
const sweepDepth = t => -0.55 + 1.35 * smoothstep(t, 0, 0.42) - 0.8 * smoothstep(t, 0.55, 1)

export function sweepGeometry (flat = 0) {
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
      pos.push(mid.x + across.x * c, mid.y + across.y * c, (flat ? 0 : sweepDepth(t)) + (flat ? Math.min(thick, flat) : thick) * Math.sign(s) * Math.abs(s) ** 0.8)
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

export function createSculpture (canvas, panels, { still = false, opening = true } = {}) {
  const renderer = createRenderer(canvas)
  const scene = new Scene()
  scene.environment = studio(renderer)
  const camera = new PerspectiveCamera(24, 1, 0.1, 80)

  keyLight(scene)

  const mats = { pillar: [lacquer()], bars: [lacquer(), gold()], sweep: [gold()] }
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

  const plinth = stone()
  for (const [r, h, y] of [[2.25, 0.12, 0], [2.75, 0.12, -0.12]]) {
    const step = mesh(new CylinderGeometry(r, r, h, 128), plinth, mark)
    step.position.y = FLOOR + y - h / 2 - 0.005
  }
  groundShade(mark, 9, FLOOR - 0.26)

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
    const view = wide ? Math.max(4.9 * h / room, 5.9 / (aspect * 0.52)) : Math.max(4.25 * h / room, 6.3 / aspect)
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

    paint(mats.pillar, now.pillar[0])
    paint(mats.bars, now.bars[0])
    paint(mats.sweep, now.sweep[0])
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
