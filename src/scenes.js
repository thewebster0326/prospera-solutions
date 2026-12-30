import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, MathUtils, Path, Raycaster, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, gold, groundShade, ivory, lacquer, mount, paint, solid, stone } from './kit.js'
import { PARTS } from './emblem.js'
import { sweepGeometry } from './sculpture.js'

const { damp } = MathUtils
const TURN = Math.PI * 2
const block = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, r)
const rod = (r, h, seg = 32) => new CylinderGeometry(r, r, h, seg)
const slab = (points, depth, bevel = 0.015) => {
  const geo = new ExtrudeGeometry(new Shape(points.map(p => new Vector2(...p))), { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3 })
  return geo.translate(0, 0, -(depth - bevel * 2) / 2)
}

/* ---- Five models, about 1.3 tall, standing on y = 0 and facing +z ---- */
const MODELS = {
  // Starting out: a sapling
  starting (g, { navy, brass }) {
    const pot = [[0, 0], [0.24, 0], [0.27, 0.03], [0.35, 0.4], [0.39, 0.4], [0.39, 0.5], [0.33, 0.5], [0.31, 0.44], [0, 0.44]]
    add(g, new LatheGeometry(pot.map(p => new Vector2(...p)), 64), navy)
    const stem = new CatmullRomCurve3([[0, 0.4, 0], [0.03, 0.7, 0], [-0.03, 1, 0.02], [0.02, 1.3, 0]].map(p => new Vector3(...p)))
    add(g, new TubeGeometry(stem, 40, 0.024, 12), brass)
    const leaf = new SphereGeometry(1, 32, 20).scale(0.23, 0.035, 0.1).translate(0.23, 0, 0)
    for (const [y, turn, lift, size] of [[0.72, 0.35, 0.5, 1], [0.86, 3.4, 0.55, 1.05], [1, 1.2, 0.6, 0.85], [1.1, 4.6, 0.65, 0.85], [1.18, 0.1, 0.8, 0.8], [1.24, 3.0, 0.95, 0.75]]) {
      const l = add(g, leaf, brass, 0, y, 0)
      l.rotation.set(0, turn, lift, 'YXZ')
      l.scale.setScalar(size)
    }
  },
  // Raising a family: a home
  family (g, { navy, brass, pale }) {
    add(g, block(1, 0.68, 0.8), navy, 0, 0.34)
    add(g, slab([[-0.5, 0.66], [0.5, 0.66], [0, 1.1]], 0.78), navy)
    for (const side of [-1, 1]) {
      const roof = add(g, block(0.76, 0.07, 0.98), brass, side * 0.29, 0.9)
      roof.rotation.z = -side * 0.72
    }
    add(g, block(0.13, 0.36, 0.13, 0.01), pale, 0.3, 1.08, -0.15)
    add(g, block(0.22, 0.42, 0.04, 0.01), brass, 0, 0.21, 0.4)
    for (const x of [-0.31, 0.31]) add(g, block(0.2, 0.2, 0.04, 0.01), pale, x, 0.4, 0.4)
  },
  // Running a business: a shop
  business (g, { navy, brass, pale }) {
    add(g, block(1.16, 0.98, 0.66), navy, 0, 0.49, -0.06)
    add(g, block(1.26, 0.09, 0.76), brass, 0, 1.02, -0.06)
    add(g, block(0.6, 0.15, 0.05, 0.02), brass, 0, 1.15, 0.2)
    for (let i = 0; i < 7; i++) {
      const strip = add(g, block(0.166, 0.03, 0.44, 0.012), i % 2 ? pale : brass, (i - 3) * 0.168, 0.78, 0.44)
      strip.rotation.x = 0.5
    }
    add(g, block(0.26, 0.5, 0.04, 0.01), brass, 0.34, 0.25, 0.28)
    add(g, block(0.58, 0.34, 0.04, 0.01), pale, -0.2, 0.36, 0.28)
  },
  // Nearing retirement: a parasol and somewhere to sit
  retiring (g, { navy, brass, pale }) {
    const shade = new Group()
    shade.position.set(-0.12, 0, 0)
    shade.rotation.z = 0.13
    g.add(shade)
    add(shade, rod(0.024, 1.3), brass, 0, 0.65)
    const dome = [[0.7, 0.98], [0.56, 1.13], [0.36, 1.25], [0.16, 1.31], [0.001, 1.33]].map(p => new Vector2(...p))
    const under = dome.map(p => new Vector2(p.x * 0.98, p.y - 0.02)).reverse()
    for (let i = 0; i < 8; i++) add(shade, new LatheGeometry([...dome, ...under, dome[0]], 10, i * TURN / 8, TURN / 8), i % 2 ? pale : navy)
    add(shade, new SphereGeometry(0.045, 24, 16), brass, 0, 1.36)
    const seat = add(g, block(0.34, 0.05, 0.52), navy, 0.3, 0.2, 0.18), back = add(g, block(0.34, 0.05, 0.5), navy, 0.3, 0.38, -0.2)
    seat.rotation.x = -0.08
    back.rotation.x = 1.05
    for (const [x, z] of [[0.16, 0.38], [0.44, 0.38], [0.16, -0.04], [0.44, -0.04]]) add(g, rod(0.018, 0.2, 16), brass, x, 0.1, z)
  },
  // Settling an estate: a sealed will
  estate (g, { navy, brass, pale }) {
    const sheet = new Group()
    sheet.position.y = 0.09
    sheet.rotation.x = -0.1
    g.add(sheet)
    add(sheet, block(0.84, 1.08, 0.03, 0.012), pale, 0, 0.58)
    for (const y of [0.04, 1.14]) {
      add(sheet, rod(0.075, 0.9), pale, 0, y).rotation.z = Math.PI / 2
      for (const x of [-0.49, 0.49]) add(sheet, rod(0.05, 0.1), brass, x, y).rotation.z = Math.PI / 2
    }
    for (const [y, w] of [[0.94, 0.4], [0.82, 0.6], [0.73, 0.6], [0.64, 0.6], [0.55, 0.38]]) add(sheet, block(w, 0.03, 0.02, 0.006), navy, (w - 0.6) / 2, y, 0.02)
    for (const t of [-0.28, 0.28]) {
      const tail = add(sheet, slab([[-0.05, 0], [0.05, 0], [0.05, -0.28], [0, -0.23], [-0.05, -0.28]], 0.02, 0.004), navy, 0.2, 0.34, 0.03)
      tail.rotation.z = t
    }
    add(sheet, rod(0.13, 0.05, 48), brass, 0.2, 0.36, 0.05).rotation.x = Math.PI / 2
    add(sheet, new TorusGeometry(0.085, 0.012, 12, 48), brass, 0.2, 0.36, 0.076)
  }
}

/* "Where are you now?": five models on a turntable, the chosen one comes to the front */
export function createTurntable (canvas, { still, inputs }) {
  const names = inputs.map(i => i.value), step = TURN / names.length
  const chosen = () => inputs.findIndex(i => i.checked)
  const scene = mount(canvas, {
    still, size: [5.3, 3.9], rise: 0.32, look: 0.42,
    build ({ root, camera, pointer }) {
      const table = new Group(), base = stone()
      root.add(table)
      add(table, new CylinderGeometry(2.2, 2.2, 0.14, 128), base, 0, -0.07)
      add(root, new CylinderGeometry(2.42, 2.42, 0.14, 128), base, 0, -0.215)
      add(table, new TorusGeometry(2.2, 0.012, 12, 160), gold(), 0, -0.005).rotation.x = Math.PI / 2
      groundShade(root, 8, -0.29)
      const spots = names.map((name, i) => {
        const g = new Group(), mats = { navy: lacquer(), brass: gold(), pale: ivory() }
        MODELS[name](g, mats)
        g.position.set(Math.sin(i * step) * 1.42, 0, Math.cos(i * step) * 1.42)
        g.rotation.y = i * step
        g.userData.index = i
        table.add(g)
        return { g, list: Object.values(mats), on: i === chosen() ? 1 : 0 }
      })
      const ray = new Raycaster(), at = new Vector2()
      const pick = e => {
        const r = canvas.getBoundingClientRect()
        at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2)
        ray.setFromCamera(at, camera)
        let o = ray.intersectObjects(spots.map(s => s.g))[0]?.object
        while (o && o.userData.index === undefined) o = o.parent
        return o?.userData.index
      }
      canvas.addEventListener('pointermove', e => { canvas.style.cursor = pick(e) === undefined ? '' : 'pointer' })
      canvas.addEventListener('click', e => { const i = pick(e); if (i !== undefined) inputs[i].click() })
      let angle = -chosen() * step
      return ({ dt, clock }) => {
        const goal = -chosen() * step
        const nearest = goal + Math.round((angle - goal) / TURN) * TURN
        angle = damp(angle, nearest, 3.6, dt)
        table.rotation.y = angle
        root.rotation.y = still ? -0.12 : -0.12 + pointer.x * 0.12 + Math.sin(clock * 0.5) * 0.03
        spots.forEach((s, i) => {
          s.on = damp(s.on, i === chosen() ? 1 : 0, 4.5, dt)
          s.g.scale.setScalar(0.72 + s.on * 0.62)
          paint(s.list, 1 - s.on)
        })
      }
    }
  })
  for (const i of inputs) i.addEventListener('change', scene.redraw)
}

/* Values: each one raises a column, and the last brings the roof down to rest on all five */
export function createTemple (canvas, { still, items }) {
  let active = 0
  const scene = mount(canvas, {
    still, size: [5.4, 4.5], rise: 0.1, look: 1.35,
    build ({ root, pointer }) {
      const base = stone(), roofMats = [lacquer(), gold()]
      for (const [w, y] of [[4.3, -0.08], [4.65, -0.24], [5, -0.4]]) add(root, block(w, 0.16, w * 0.36, 0.015), base, 0, y)
      groundShade(root, 9, -0.49)
      const flutes = new Shape()
      for (let i = 0; i <= 160; i++) {
        const a = i / 160 * TURN, r = 0.2 - 0.02 * Math.abs(Math.sin(a * 10))
        flutes[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
      }
      const shaft = new ExtrudeGeometry(flutes, { depth: 1.86, bevelEnabled: false }).rotateX(-Math.PI / 2)
      const columns = items.map((_, i) => {
        const g = new Group(), blue = lacquer(), brass = gold(), x = (i - 2) * 0.86
        add(g, shaft, blue, 0, 0.12)
        add(g, block(0.56, 0.08, 0.56), brass, 0, 0.04)
        add(g, new TorusGeometry(0.21, 0.04, 16, 64), brass, 0, 0.11).rotation.x = Math.PI / 2
        add(g, new CylinderGeometry(0.29, 0.2, 0.12, 64), brass, 0, 2.02)
        add(g, block(0.6, 0.08, 0.6), brass, 0, 2.12)
        g.position.x = x
        root.add(g)
        return { g, blue, brass, up: i ? 0 : 1, lit: i ? 0 : 1, cold: blue.color.clone(), warm: brass.color.clone() }
      })
      const roof = new Group()
      root.add(roof)
      add(roof, block(4.3, 0.2, 0.9), roofMats[0], 0, 2.26)
      add(roof, block(4.44, 0.07, 1.02), roofMats[1], 0, 2.4)
      add(roof, slab([[-2.1, 2.43], [2.1, 2.43], [0, 3.2]], 0.8), roofMats[0])
      for (const side of [-1, 1]) {
        const edge = add(roof, block(2.36, 0.08, 1), roofMats[1], side * 1.1, 2.85)
        edge.rotation.z = -side * 0.3515
      }
      add(roof, new TorusGeometry(0.17, 0.028, 16, 64), roofMats[1], 0, 2.76, 0.42)
      let done = 0
      return ({ dt, clock }) => {
        done = damp(done, active === items.length - 1 ? 1 : 0, 3.2, dt)
        columns.forEach((c, i) => {
          c.up = damp(c.up, i <= active ? 1 : 0, 4, dt)
          c.lit = damp(c.lit, i === active ? 1 : 0, 5, dt)
          c.g.scale.y = 0.03 + c.up * 0.97
          const u = c.blue.userData
          paint([c.blue, c.brass], 1 - c.up)
          // The value being read turns gold
          c.blue.color.lerp(c.warm, c.lit)
          c.blue.metalness = Math.max(c.blue.metalness, c.lit)
          c.blue.clearcoat = u.clearcoat * c.up * (1 - c.lit)
        })
        roof.position.y = (1 - done) * 0.42 + (still ? 0 : Math.sin(clock * 0.8) * 0.03 * (1 - done))
        paint(roofMats, 1 - done)
        root.rotation.y = -0.3 + active * 0.12 + pointer.x * 0.14
      }
    }
  })
  const watch = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) {
      active = items.indexOf(e.target)
      items.forEach((el, i) => el.classList.toggle('active', i === active))
      scene.redraw()
    }
  }, { rootMargin: matchMedia('(min-width: 960px)').matches ? '-50% 0px -50% 0px' : '-68% 0px -32% 0px' })
  items.forEach(el => watch.observe(el))
}

/* Closing call: the mark struck on a gold coin */
export function createCoin (canvas, { still }) {
  mount(canvas, {
    still, size: [4, 3.9],
    build ({ root, pointer }) {
      const coin = new Group(), brass = gold(), navy = lacquer()
      root.add(coin)
      const edge = new Shape()
      for (let i = 0; i <= 720; i++) {
        const a = i / 720 * TURN, r = 1.6 - (i % 4 < 2 ? 0 : 0.02)
        edge[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
      }
      edge.holes.push(new Path().absarc(0, 0, 1.42, 0, TURN))
      add(coin, new ExtrudeGeometry(edge, { depth: 0.24, bevelEnabled: false, curveSegments: 128 }).translate(0, 0, -0.12), brass)
      for (const z of [-0.12, 0.12]) add(coin, new TorusGeometry(1.5, 0.075, 20, 160), brass, 0, 0, z)
      add(coin, rod(1.45, 0.16, 128), navy).rotation.x = Math.PI / 2
      for (const flip of [0, Math.PI]) {
        const face = new Group(), mark = new Group()
        face.rotation.y = flip
        mark.scale.setScalar(0.56)
        mark.position.set(0, 0, 0.1)
        for (const part of Object.values(PARTS)) add(mark, solid(part, 0.16, 0.03), brass)
        add(mark, sweepGeometry(0.12), brass, 0, 0, 0.03)
        face.add(mark)
        for (let i = 0; i < 48; i++) {
          const a = i / 48 * TURN
          add(face, new SphereGeometry(0.022, 12, 8), brass, Math.cos(a) * 1.34, Math.sin(a) * 1.34, 0.085)
        }
        coin.add(face)
      }
      let x = 0, y = 0
      return ({ dt, clock, passed }) => {
        x = damp(x, pointer.x, 4, dt)
        y = damp(y, pointer.y, 4, dt)
        coin.rotation.set(0.1 + y * 0.12, (passed - 0.5) * 5 - 0.45 + x * 0.3 + Math.sin(clock * 0.6) * 0.12, 0.06)
        coin.position.y = still ? 0 : Math.sin(clock * 0.9) * 0.05
      }
    }
  })
}
