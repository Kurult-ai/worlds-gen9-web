import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  DirectionalLight,
  HemisphereLight,
  CatmullRomCurve3,
  Vector3,
} from 'three'

// Separate model so the van can turn through the junction on its own axles.
// A road point is a ground contact in reference pixels plus its camera depth.
function ground(x, y, z) {
  return new Vector3(((x - 971) * z) / 809, ((404.5 - y) * z) / 809, -z)
}

export function serviceVan(scene) {
  const road = new CatmullRomCurve3([
    ground(516, 510, 1.025),
    ground(633, 532, 0.984),
    ground(752, 553, 0.943),
    ground(805, 556, 0.937),
    ground(831, 539, 0.97),
    ground(878, 516, 1.019),
  ])
  const car = new Group()
  const tires = []
  const sun = new DirectionalLight(0xffe0b2, 2.25)
  sun.position.set(2, 4, -2)
  scene.add(sun, new HemisphereLight(0xfff3e6, 0xa78570, 1.86))
  const paint = (color) => new MeshLambertMaterial({ color })
  const rubber = paint(0x231d1b),
    trim = paint(0x453b34),
    metal = paint(0xb9b3aa)
  const cream = paint(0xe5d5c6),
    glass = paint(0x393438),
    orange = paint(0xc24c20)
  const side = paint(0xc4aea0),
    top = paint(0xffe7cd)
  function box(x, y, z, w, h, d, material) {
    const part = new Mesh(new BoxGeometry(w, h, d), material)
    part.position.set(x, y, z)
    car.add(part)
    return part
  }
  box(
    0,
    1,
    0,
    91,
    1,
    34,
    new MeshBasicMaterial({ color: 0x130902, transparent: true, opacity: 0.55, depthWrite: false }),
  )
  box(0, 9, 0, 85, 7, 30, trim)
  box(-7, 23, 0, 69, 28, 32, [cream, side, top, trim, side, cream])
  box(34, 17, 0, 18, 15, 31, side)
  box(34, 25, 0, 18, 2, 31, cream)
  box(28, 30, 0, 4, 13, 29, glass).rotation.z = 0.46
  box(43, 18, 0, 1.6, 9, 22, rubber)
  box(43, 10, 0, 3, 4, 32, trim)
  box(-9, 38, 0, 63, 2, 30, cream)
  for (const sign of [-1, 1]) {
    box(17, 30, sign * 16, 17, 11, 1, glass)
    box(-7, 15, sign * 16, 67, 2, 1, trim)
    box(5, 23, sign * 16, 1, 28, 1, metal)
    box(-42, 28, sign * 7, 1.8, 9, 11, glass)
    box(-40, 19, sign * 16, 3, 9, 1, paint(0xf84921))
    box(42, 20, sign * 13, 4, 4, 5, paint(0xffe9a5))
    box(-10, 41, 10 * sign, 68, 3, 2, orange)
    box(sign * 17, 39, 0, 3, 3, 37, trim)
    for (const x of [-26, 28]) {
      const wheel = new Group()
      wheel.position.set(x, 8, sign * 14.5)
      car.add(wheel)
      tires.push(wheel)
      for (const [r, offset, mat] of [
        [8, 0, rubber],
        [4.7, 1, metal],
        [2.5, 1.5, trim],
      ]) {
        const disk = new Mesh(new CylinderGeometry(r, r, 5, 16), mat)
        disk.rotation.x = Math.PI / 2
        disk.position.z = offset * sign
        wheel.add(disk)
      }
    }
  }
  for (let i = 0; i < 8; i++) box(-40 + i * 8.5, 41, 0, 1.6, 1, 20, metal)
  scene.add(car)
  car.visible = false
  let frame,
    progress = 0
  function position(t) {
    progress = t
    const point = road.getPointAt(t)
    const dir = road.getTangentAt(t)
    car.rotation.y = -Math.atan2(dir.z, dir.x)
    car.position.copy(point)
    car.scale.setScalar(0.91 / 809)
    tires.forEach((w) => (w.rotation.z = (-t * road.getLength() * 809) / 8))
  }
  return (stop, ms, paintScene) => {
    cancelAnimationFrame(frame)
    car.visible = stop >= 0
    if (!car.visible) {
      progress = 0
      return
    }
    const target = stop === 0 ? 0.33 : 1
    const initial = progress
    const start = performance.now()
    const duration = ms ? Math.abs(target - initial) * 3000 : 0
    function drive(now) {
      const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1
      position(initial + (target - initial) * t * t * (3 - 2 * t))
      paintScene()
      if (t < 1) frame = requestAnimationFrame(drive)
    }
    drive(start)
  }
}
