import {
  BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, TorusGeometry,
} from 'three'
import { GeometryBatch } from './streets'
import { surfaceTexture } from './textures'

export function createCockpit() {
  const cabin = new Group()
  const vinyl = new MeshLambertMaterial({ color: 0x42443d, map: surfaceTexture('vinyl', 308), side: DoubleSide })
  const inset = new MeshLambertMaterial({ color: 0x242722 })
  const trim = new MeshLambertMaterial({ color: 0x4e5048 })
  const rim = new MeshLambertMaterial({ color: 0x30322d, map: vinyl.map })
  const cloth = new MeshLambertMaterial({ color: 0x53534b, map: vinyl.map })
  const glass = new MeshBasicMaterial({ color: 0xb6c9c7, transparent: true, opacity: .045, side: DoubleSide, depthWrite: false })
  const gauges = new MeshBasicMaterial({ color: 0x766c52 })

  // A curved dash tapers away from the driving position and rises over the instrument binnacle.
  const points: number[] = []
  const uv: number[] = []
  const faces: number[] = []
  const dashWidth = 25
  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < dashWidth; column++) {
      const u = column / (dashWidth - 1)
      const x = (u - .5) * 2.85
      const instrumentHood = .12 * Math.exp(-((x + .27) ** 2) / .075)
      const y = [.70, 1.04, 1.08, 1.00][row] + (row === 1 || row === 2 ? instrumentHood : 0) - .08 * Math.abs(x)
      const z = [-.44, -.56, -1.0, -1.88][row] + .15 * x * x
      points.push(x, y, z)
      uv.push(u * 3.4, row * .6)
      if (row && column) {
        const i = row * dashWidth + column
        faces.push(i - dashWidth - 1, i - dashWidth, i, i - dashWidth - 1, i, i - 1)
      }
    }
  }
  const dashboard = new BufferGeometry()
  dashboard.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  dashboard.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  dashboard.setIndex(faces)
  dashboard.computeVertexNormals()
  cabin.add(new Mesh(dashboard, vinyl))

  const fittings = new GeometryBatch()
  for (const side of [-1, 1]) {
    const foot: [number, number, number] = [side * 1.19, .94, -1.7]
    const shoulder: [number, number, number] = [side * .98, 1.81, -1.27]
    const head: [number, number, number] = [side * .83, 2.19, -.87]
    fittings.bar(foot, shoulder, .081, cloth, 8, .83)
    fittings.bar(shoulder, head, .068, cloth, 8, .91)
    fittings.bar([side * 1.25, .95, -.15], foot, .065, vinyl, 8)
  }
  fittings.bar([-.83, 2.19, -.87], [.83, 2.19, -.87], .093, cloth, 8)
  fittings.box(.15, 2.025, -1.5, .32, .075, .058, inset)
  fittings.box(.15, 2.025, -1.46, .285, .052, .009, trim)
  fittings.bar([.15, 2.05, -1.50], [.15, 2.34, -1.43], .018, inset, 6)
  fittings.box(.38, .94, -.74, .36, .145, .05, inset)
  for (let i = 0; i < 4; i++) {
    fittings.box(.38, .892 + i * .026, -.709, .316, .008, .011, trim)
  }
  fittings.box(.40, .77, -.67, .31, .055, .049, trim)
  for (let i = 0; i < 4; i++) fittings.box(.315 + i * .055, .77, -.64, .030, .023, .011, inset)
  for (const x of [-.39, -.15]) {
    fittings.bar([x, 1.071, -.65], [x, 1.071, -.61], .083, inset, 16)
    for (let mark = 0; mark < 8; mark++) {
      const angle = .35 + mark * .44
      const x1 = x + Math.cos(angle) * .069
      const y1 = 1.071 + Math.sin(angle) * .069
      fittings.bar([x1, y1, -.605], [x + Math.cos(angle) * .060, 1.071 + Math.sin(angle) * .060, -.605], .002, gauges, 5)
    }
  }
  cabin.add(fittings.finish())

  const wheel = new Group()
  wheel.position.set(-.29, 1.225, -.69)
  wheel.rotation.x = -.25
  wheel.add(new Mesh(new TorusGeometry(.218, .027, 10, 54), rim))
  wheel.add(new Mesh(new TorusGeometry(.218, .028, 7, 54, Math.PI * .87).rotateZ(.18).translate(0, 0, -.005), vinyl))
  const spokes = new GeometryBatch()
  spokes.box(0, -.036, .012, .168, .121, .042, rim)
  spokes.bar([-.06, -.032, .006], [-.204, .023, 0], .025, trim, 7, .74)
  spokes.bar([.06, -.032, .006], [.204, .023, 0], .025, trim, 7, .74)
  spokes.bar([0, -.069, .008], [0, -.21, 0], .035, rim, 7, .77)
  wheel.add(spokes.finish())
  cabin.add(wheel)

  const reflection = new BufferGeometry()
  reflection.setAttribute('position', new BufferAttribute(new Float32Array([
    -.94, 1.82, -1.43, -.90, 1.85, -1.42, -.21, 1.02, -1.85,
    -.21, 1.02, -1.85, -.90, 1.85, -1.42, -.14, 1.02, -1.85,
    .80, 1.14, -1.73, .91, 1.16, -1.72, .59, 1.57, -1.54,
  ]), 3))
  cabin.add(new Mesh(reflection, glass))
  return { cabin, glass, gauges }
}
