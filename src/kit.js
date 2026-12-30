import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh,
  MeshBasicMaterial, MeshPhysicalMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, Vector2, WebGLRenderer
} from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

/* Shared by every 3D scene: logo units, materials, lighting and the render loop. */
export const CX = 546, CY = 298, UNIT = 100
export const toWorld = ([x, y]) => [(x - CX) / UNIT, (CY - y) / UNIT]
const { lerp } = MathUtils

function shapeFrom (d) {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`)
  const pts = paths[0].toShapes()[0].getPoints(36).map(p => new Vector2(...toWorld([p.x, p.y])))
  return new Shape(pts)
}

export function solid (d, depth, bevel = 0.022) {
  const geo = new ExtrudeGeometry(shapeFrom(d), {
    depth: depth - bevel * 2, bevelSize: bevel * 0.7, bevelOffset: -bevel * 0.7, bevelThickness: bevel, bevelSegments: 3, curveSegments: 1
  })
  geo.translate(0, 0, -(depth - bevel * 2) / 2)
  return toCreasedNormals(geo, 0.3)
}

/* A photographic studio, only ever seen as reflections: white room, tall soft boxes, dark flags for contrast. */
export function studio (renderer) {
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

export function softShadow () {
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

/* Finishes. `paint` fades a material between its real finish (0) and plain plaster (1). */
const remember = m => { m.userData = { color: m.color.clone(), metalness: m.metalness, roughness: m.roughness, clearcoat: m.clearcoat }; return m }
export const lacquer = () => remember(new MeshPhysicalMaterial({ color: '#05264d', metalness: 0.12, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }))
export const gold = () => remember(new MeshPhysicalMaterial({ color: '#cf9f48', metalness: 1, roughness: 0.24 }))
export const ivory = () => remember(new MeshPhysicalMaterial({ color: '#f1ede4', metalness: 0, roughness: 0.5 }))
export const stone = () => remember(new MeshPhysicalMaterial({ color: '#e9eef3', metalness: 0, roughness: 0.55 }))
const PLASTER = new Color('#b4c2d1')
export function paint (list, plaster) {
  for (const m of list) {
    const u = m.userData
    m.color.lerpColors(u.color, PLASTER, plaster)
    m.metalness = lerp(u.metalness, 0, plaster)
    m.roughness = lerp(u.roughness, 0.72, plaster)
    m.clearcoat = lerp(u.clearcoat, 0, plaster)
  }
}

export function add (parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  parent.add(m)
  return m
}

export function keyLight (scene, reach = 3.4) {
  const key = new DirectionalLight('#fff6e6', 2.1)
  key.position.set(-3.6, 6, 5)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 16 })
  key.shadow.radius = 5
  key.shadow.normalBias = 0.03
  scene.add(key)
}

export function groundShade (parent, size, y) {
  const shade = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: softShadow(), transparent: true, depthWrite: false, toneMapped: false }))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = y
  parent.add(shade)
}

export function createRenderer (canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.02
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  return renderer
}

/* A self-contained scene that fills its parent box. `build` returns the function that moves it.
   size: [width, height] in scene units that must stay in view. */
export function mount (canvas, { still, size, rise = 0, look = 0, build }) {
  const renderer = createRenderer(canvas), scene = new Scene(), root = new Group()
  scene.environment = studio(renderer)
  scene.add(root)
  keyLight(scene, Math.max(...size) * 0.62)
  const camera = new PerspectiveCamera(24, 1, 0.1, 80)
  const box = canvas.parentElement, pointer = { x: 0, y: 0 }
  let frame = 0, visible = false, last = 0, clock = 0
  const update = build({ scene, root, camera, canvas, pointer })
  const draw = dt => {
    clock += dt
    const r = box.getBoundingClientRect()
    // 0 as the box enters from below, 1 as it leaves at the top
    const passed = MathUtils.clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1)
    update({ dt: still ? 1e3 : dt, clock: still ? 0 : clock, passed: still ? 0.5 : passed })
    renderer.render(scene, camera)
  }
  const tick = time => {
    frame = visible ? requestAnimationFrame(tick) : 0
    draw(Math.min((time - last) / 1000, 0.05))
    last = time
  }
  const wake = () => {
    if (still) return draw(0)
    if (visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) }
  }
  const layout = () => {
    const w = Math.max(1, box.clientWidth), h = Math.max(1, box.clientHeight)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const dist = Math.max(size[1], size[0] / camera.aspect) / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2))
    camera.position.set(0, look + dist * rise, dist)
    camera.lookAt(0, look, 0)
    camera.updateProjectionMatrix()
    draw(0)
  }
  new ResizeObserver(layout).observe(box)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }).observe(box)
  if (!still && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', e => {
      pointer.x = e.clientX / innerWidth * 2 - 1
      pointer.y = e.clientY / innerHeight * 2 - 1
    }, { passive: true })
  }
  return { redraw: wake }
}
