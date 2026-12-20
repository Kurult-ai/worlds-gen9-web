import { serviceVan } from './van.js'
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three'

// The drawings are camera projections. Build the facades, roofs, floor and
// foreground objects in the same perspective so a dolly changes their parallax.
// Coordinate triples are [image x, image y, distance from the reference camera].
function makeSet(texture, width, height, index, surfaces) {
  const aspect = width / height
  const pos = [],
    photo = [],
    tris = []
  function face(corners) {
    const start = pos.length / 3
    corners.forEach(([x, y, d]) => {
      pos.push(((x - width / 2) / height) * d, (0.5 - y / height) * d, -d)
      const u = x / width,
        v = y / height
      const s = index == null ? u : ((index % 2) + 0.003 + u * 0.994) / 2
      const t = index == null ? v : (Math.floor(index / 2) + 0.004 + v * 0.992) / 2
      photo.push(s * d, (1 - t) * d, d)
    })
    for (let j = 2; j < corners.length; j++) tris.push(start, start + j - 1, start + j)
  }
  // Distant skyline or back wall, then nearer surfaces in front of it.
  face([
    [0, 0, 1.36],
    [width, 0, 1.36],
    [width, height, 1.36],
    [0, height, 1.36],
  ])
  surfaces.forEach(face)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geometry.setAttribute('projected', new Float32BufferAttribute(photo, 3))
  geometry.setIndex(tris)
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { image: { value: texture } },
    vertexShader: `attribute vec3 projected;
      varying vec3 st;
      void main(){
        st=projected;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `uniform sampler2D image;
      varying vec3 st;
      void main(){gl_FragColor=texture2D(image,st.xy/st.z);}`,
  })
  const scene = new Scene()
  scene.add(new Mesh(geometry, material))
  return { scene, camera: new PerspectiveCamera((2 * Math.atan(0.5) * 180) / Math.PI, aspect, 0.03, 4) }
}

const citySurfaces = [
  // Graphite plinth, street and workshop.
  [
    [0, 460, 1.19],
    [1942, 460, 1.19],
    [1942, 809, 0.81],
    [0, 809, 0.81],
  ],
  [
    [82, 674, 0.919],
    [1927, 669, 0.92],
    [1928, 692, 0.92],
    [82, 698, 0.919],
  ],
  [
    [29, 412, 1.027],
    [310, 386, 1.046],
    [490, 421, 1.01],
    [148, 460, 0.975],
  ],
  [
    [29, 412, 1.027],
    [148, 460, 0.975],
    [148, 596, 0.975],
    [29, 554, 1.027],
  ],
  [
    [148, 460, 0.975],
    [490, 421, 1.01],
    [490, 546, 1.01],
    [148, 596, 0.975],
  ],
  // Brick apartment wings and recessed courtyard.
  [
    [229, 246, 1.146],
    [461, 263, 1.112],
    [461, 422, 1.112],
    [229, 373, 1.146],
  ],
  [
    [461, 263, 1.112],
    [564, 253, 1.128],
    [564, 431, 1.128],
    [461, 422, 1.112],
  ],
  [
    [564, 241, 1.164],
    [739, 236, 1.184],
    [739, 411, 1.184],
    [564, 431, 1.164],
  ],
  [
    [739, 236, 1.184],
    [935, 251, 1.12],
    [935, 448, 1.12],
    [739, 411, 1.184],
  ],
  [
    [935, 251, 1.12],
    [1021, 239, 1.142],
    [1021, 419, 1.142],
    [935, 448, 1.12],
  ],
  // Glass office and its roof.
  [
    [1056, 291, 1.09],
    [1310, 266, 1.13],
    [1525, 271, 1.102],
    [1300, 306, 1.044],
  ],
  [
    [1056, 291, 1.09],
    [1300, 306, 1.044],
    [1300, 549, 1.044],
    [1056, 516, 1.09],
  ],
  [
    [1300, 306, 1.044],
    [1525, 271, 1.102],
    [1525, 472, 1.102],
    [1300, 549, 1.044],
  ],
  // Founder’s porch and gable.
  [
    [1546, 442, 0.988],
    [1649, 350, 0.988],
    [1750, 445, 0.988],
    [1750, 596, 0.988],
    [1546, 582, 0.988],
  ],
  [
    [1649, 350, 0.988],
    [1730, 339, 1.018],
    [1813, 426, 1.018],
    [1750, 445, 0.988],
  ],
  [
    [1530, 503, 0.954],
    [1787, 518, 0.954],
    [1787, 617, 0.954],
    [1530, 587, 0.954],
  ],
  // Foreground street trees between the driveway and the road.
  [
    [657, 505, 0.902],
    [677, 485, 0.902],
    [707, 499, 0.902],
    [730, 532, 0.902],
    [720, 548, 0.902],
    [677, 541, 0.902],
  ],
  [
    [692, 528, 0.9],
    [699, 528, 0.9],
    [704, 637, 0.9],
    [698, 637, 0.9],
  ],
  [
    [626, 475, 0.911],
    [633, 475, 0.911],
    [633, 562, 0.911],
    [627, 562, 0.911],
  ],
  // Parked fleet.
  [
    [318, 575, 0.935],
    [388, 586, 0.932],
    [429, 614, 0.934],
    [426, 640, 0.933],
    [317, 619, 0.935],
  ],
  [
    [451, 552, 0.962],
    [516, 563, 0.95],
    [555, 588, 0.95],
    [551, 611, 0.95],
    [445, 596, 0.962],
  ],
]
const rooms = [
  // Bench, shelving, and the two sides of a van.
  [
    [
      [72, 98, 1.16],
      [564, 61, 1.22],
      [564, 345, 1.22],
      [72, 337, 1.16],
    ],
    [
      [530, 255, 0.98],
      [753, 282, 0.94],
      [752, 404, 0.94],
      [536, 368, 0.98],
    ],
    [
      [93, 211, 0.97],
      [220, 244, 0.88],
      [221, 376, 0.88],
      [92, 346, 0.97],
    ],
    [
      [220, 244, 0.88],
      [289, 227, 0.9],
      [311, 340, 0.905],
      [309, 381, 0.9],
      [221, 376, 0.88],
    ],
    [
      [327, 268, 0.94],
      [385, 270, 0.93],
      [384, 354, 0.93],
      [327, 350, 0.94],
    ],
  ],
  // Cabinets, map, desk, chair backs and model stand.
  [
    [
      [174, 93, 1.22],
      [595, 64, 1.22],
      [595, 326, 1.22],
      [174, 344, 1.22],
    ],
    [
      [600, 41, 1.15],
      [753, 84, 1.02],
      [754, 374, 1.02],
      [600, 342, 1.15],
    ],
    [
      [212, 291, 1.02],
      [532, 289, 1.02],
      [545, 316, 0.94],
      [201, 318, 0.94],
    ],
    [
      [201, 318, 0.94],
      [545, 316, 0.94],
      [533, 399, 0.94],
      [210, 398, 0.94],
    ],
    [
      [182, 320, 0.85],
      [258, 332, 0.86],
      [297, 423, 0.86],
      [182, 434, 0.85],
    ],
    [
      [470, 327, 0.86],
      [570, 316, 0.84],
      [566, 421, 0.84],
      [456, 421, 0.86],
    ],
    [
      [608, 302, 0.96],
      [755, 326, 0.91],
      [755, 422, 0.91],
      [608, 388, 0.96],
    ],
  ],
  // Paired workstations and server cabinet.
  [
    [
      [233, 193, 1.065],
      [595, 194, 1.06],
      [595, 274, 1.06],
      [233, 275, 1.065],
    ],
    [
      [182, 264, 1.06],
      [625, 254, 1.06],
      [640, 293, 0.94],
      [170, 300, 0.94],
    ],
    [
      [664, 117, 1.1],
      [759, 116, 1.015],
      [758, 366, 1.015],
      [664, 371, 1.1],
    ],
    [
      [223, 246, 0.89],
      [315, 243, 0.89],
      [334, 369, 0.9],
      [247, 369, 0.89],
    ],
    [
      [459, 243, 0.89],
      [553, 244, 0.89],
      [559, 369, 0.89],
      [462, 369, 0.89],
    ],
  ],
  // Bookcase, chair, writing surface and laptop.
  [
    [
      [91, 130, 0.98],
      [227, 122, 1.13],
      [227, 372, 1.13],
      [91, 413, 0.98],
    ],
    [
      [260, 234, 1.03],
      [379, 237, 0.99],
      [439, 349, 0.89],
      [298, 370, 0.93],
    ],
    [
      [485, 259, 1.07],
      [725, 274, 1.02],
      [729, 319, 0.91],
      [475, 295, 0.98],
    ],
    [
      [583, 226, 1.01],
      [637, 231, 1.035],
      [633, 279, 1.035],
      [577, 275, 1.01],
    ],
  ],
]
const studio = [
  [
    [0, 300, 1.26],
    [805, 300, 1.26],
    [805, 488, 0.75],
    [0, 488, 0.75],
  ],
  [
    [10, 38, 0.9],
    [163, 58, 1.29],
    [163, 363, 1.29],
    [10, 421, 0.9],
  ],
  [
    [645, 22, 1.28],
    [792, 52, 0.93],
    [790, 417, 0.93],
    [645, 366, 1.28],
  ],
]
const destinations = [
  [292, 491, 0.985],
  [640, 330, 1.143],
  [1287, 397, 1.055],
  [1652, 453, 0.99],
]
const anchors = [
  [14.6, 53, 0.985],
  [33.5, 32, 1.143],
  [66.5, 38, 1.055],
  [85.6, 50, 0.99],
]
const ease = (t) => t * t * (3 - 2 * t)
const loader = new TextureLoader()
export async function createScene(container, pins) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  canvas.setAttribute('aria-hidden', 'true')
  const texture = await loader.loadAsync('assets/raleigh.webp')
  const world = makeSet(texture, 1942, 809, null, citySurfaces)
  const van = serviceVan(world.scene)
  const interiors = new Map()
  let target,
    active,
    point = new Vector3(),
    frame,
    atlas,
    loadRooms
  function mount(el, set) {
    target?.classList.remove('rendering')
    el.append(canvas)
    target = el
    active = set
    resize()
    target.classList.add('rendering')
  }
  function paint() {
    const cam = active.camera
    cam.position.copy(point)
    cam.updateMatrixWorld()
    renderer.render(active.scene, cam)
    if (active === world) {
      anchors.forEach(([x, y, d], i) => {
        const v = new Vector3((x / 100 - 0.5) * cam.aspect * d, (0.5 - y / 100) * d, -d).project(cam)
        pins[i].style.setProperty('--px', (v.x + 1) * 50 + '%')
        pins[i].style.setProperty('--py', (1 - v.y) * 50 + '%')
      })
    }
  }
  function resize() {
    if (!target?.isConnected) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8))
    renderer.setSize(Math.max(1, target.clientWidth), Math.max(1, target.clientHeight), false)
    paint()
  }
  function move(end, zoom, ms, offsetX = 0, offsetY = 0) {
    cancelAnimationFrame(frame)
    const origin = point.clone()
    const camera = active.camera
    const startZoom = camera.zoom
    const x0 = camera.view?.offsetX || 0,
      y0 = camera.view?.offsetY || 0
    const start = performance.now()
    function animate(now) {
      const t = ms ? Math.max(0, Math.min(1, (now - start) / ms)) : 1
      point.lerpVectors(origin, end, ease(t))
      camera.zoom = startZoom + (zoom - startZoom) * ease(t)
      if (active === world) {
        camera.setViewOffset(
          1942,
          809,
          x0 + (offsetX - x0) * ease(t),
          y0 + (offsetY - y0) * ease(t),
          1942,
          809,
        )
      } else camera.updateProjectionMatrix()
      paint()
      frame = t < 1 ? requestAnimationFrame(animate) : null
    }
    animate(start)
  }
  function focus(index, amount, ms) {
    if (active !== world) mount(container, world)
    const [x, y, d] = destinations[index] || destinations[1]
    // Physically dolly between the stops, then tighten the lens into a room.
    const entering = amount > 0.2
    // Shift the lens parallel to the facade to avoid revealing unpainted surfaces.
    const pan = entering ? 0.045 : amount
    const end = new Vector3((((x - 971) * d) / 809) * pan, (((404.5 - y) * d) / 809) * pan, -d * pan)
    const zoom = entering ? 1 + amount * 3.8 : 1
    const shift = entering ? (zoom - 1) * 1.18 : 0
    move(end, zoom, ms, (x - 971) * shift, (y - 404.5) * shift)
    if (!entering)
      van(index, ms, () => {
        if (active === world && !frame) paint()
      })
  }
  function preload() {
    loadRooms ||= loader
      .loadAsync('assets/interiors.webp')
      .then((t) => {
        atlas = t
      })
      .catch(() => {})
    return loadRooms
  }
  function room(el, index, ms) {
    cancelAnimationFrame(frame)
    if (!atlas) return
    if (!interiors.has(index))
      interiors.set(index, makeSet(atlas, 805, 488, index, [...studio, ...rooms[index]]))
    point.set(index % 2 ? 0.025 : -0.025, -0.015, -0.07)
    if (!ms) point.set(0, 0, 0)
    mount(el, interiors.get(index))
    move(new Vector3(), 1, ms)
  }
  function reset(index, stop, ms) {
    cancelAnimationFrame(frame)
    point.set(0, 0, 0)
    world.camera.zoom = 1
    world.camera.clearViewOffset()
    if (world.camera.view) world.camera.view.offsetX = world.camera.view.offsetY = 0
    mount(container, world)
    if (ms) focus(index, 0.28, 0)
    focus(stop, stop >= 0 ? 0.105 : 0, ms)
  }
  mount(container, world)
  window.addEventListener('resize', resize)
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame)
    van(-1, 0, () => {})
    canvas.hidden = true
    window.removeEventListener('resize', resize)
    document.documentElement.classList.add('still-only')
    pins.forEach((p) => p.removeAttribute('style'))
  })
  return { focus, room, preload, reset }
}
