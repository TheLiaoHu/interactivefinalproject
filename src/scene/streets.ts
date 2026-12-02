import {
  BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry,
  Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, Vector3,
  type Material,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { generator, lightFalloffTexture, surfaceTexture } from './textures'

export const blockLength = 46
const blockCount = 7
const roadHalf = 5.5
const vertical = new Vector3(0, 1, 0)

export function makeMaterials() {
  const brick = surfaceTexture('brick', 31)
  const foliage = surfaceTexture('foliage', 59)
  const build = (color: number) => new MeshLambertMaterial({ color })
  return {
    brick: [0x846655, 0x796055, 0x88786c, 0x9b8067].map(color => new MeshLambertMaterial({ color, map: brick })),
    asphalt: new MeshLambertMaterial({ color: 0x555450, map: surfaceTexture('asphalt', 102) }),
    concrete: new MeshLambertMaterial({ color: 0xa6a59a, map: surfaceTexture('concrete', 134) }),
    grass: new MeshLambertMaterial({ color: 0x626748, map: surfaceTexture('grass', 202) }),
    limestone: build(0xa39f8e),
    storefront: build(0x65594c),
    trim: build(0x777c71),
    roof: build(0x45443d),
    shadow: build(0x403f36),
    metal: build(0x3c4540),
    wood: build(0x55483b),
    awning: build(0x48544d),
    foliage: [0x485438, 0x505b3d, 0x62694b].map(color => new MeshLambertMaterial({ color, map: foliage })),
    window: new MeshLambertMaterial({ color: 0x647278, emissive: 0x685d46, emissiveIntensity: 0 }),
    litWindow: new MeshLambertMaterial({ color: 0x68716e, emissive: 0xb89560, emissiveIntensity: 0 }),
    lamp: new MeshBasicMaterial({ color: 0xb8b6a0 }),
    lightPool: new MeshBasicMaterial({ color: 0xd4ab79, map: lightFalloffTexture(), transparent: true, opacity: 0, depthWrite: false }),
    stripe: build(0xa29565),
    pale: build(0xaaa898),
    carPaint: [0x555e60, 0x6f6a5f, 0x4e5456, 0x6d5954, 0xa19989].map(build),
    carGlass: build(0x414e51),
    rubber: build(0x272a27),
    rearLight: new MeshBasicMaterial({ color: 0x833d31 }),
  }
}

type Materials = ReturnType<typeof makeMaterials>
type Vertex = [number, number, number]

export class GeometryBatch {
  private byMaterial = new Map<Material, BufferGeometry[]>()

  add(geometry: BufferGeometry, material: Material) {
    const bucket = this.byMaterial.get(material)
    if (bucket) bucket.push(geometry)
    else this.byMaterial.set(material, [geometry])
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, material: Material, tiled = false) {
    const box = new BoxGeometry(w, h, d)
    if (tiled) {
      const uv = box.attributes.uv
      for (let i = 0; i < uv.count; i++) {
        const sideFace = i < 8
        uv.setXY(i, uv.getX(i) * (sideFace ? d : w) / 6, uv.getY(i) * h / 2.6)
      }
    }
    this.add(box.translate(x, y, z), material)
  }

  ground(x: number, y: number, z: number, w: number, d: number, material: Material, tile: number) {
    const plane = new PlaneGeometry(w, d)
    const uv = plane.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * d / tile)
    this.add(plane.rotateX(-Math.PI / 2).translate(x, y, z), material)
  }

  bar(a: Vertex, b: Vertex, radius: number, material: Material, sides = 7, taper = 1) {
    const start = new Vector3(...a)
    const end = new Vector3(...b)
    const delta = end.clone().sub(start)
    const length = delta.length()
    const rotation = new Quaternion().setFromUnitVectors(vertical, delta.normalize())
    const transform = new Matrix4().compose(start.lerp(end, .5), rotation, new Vector3(1, 1, 1))
    this.add(new CylinderGeometry(radius * taper, radius, length, sides).applyMatrix4(transform), material)
  }

  finish(castShadow = false) {
    const group = new Group()
    for (const [material, geometries] of this.byMaterial) {
      const normalized = geometries.map(geometry => geometry.index ? geometry.toNonIndexed() : geometry)
      const mesh = new Mesh(mergeGeometries(normalized), material)
      mesh.castShadow = castShadow && !(material instanceof MeshBasicMaterial)
      mesh.receiveShadow = true
      group.add(mesh)
      geometries.forEach(geometry => geometry.dispose())
      normalized.forEach((geometry, i) => { if (geometry !== geometries[i]) geometry.dispose() })
    }
    this.byMaterial.clear()
    return group
  }
}

function building(batch: GeometryBatch, side: number, z: number, width: number, floors: number, style: number, shops: boolean, random: () => number, mats: Materials) {
  const front = side * (8.35 + random() * 2.1)
  const depth = 4.6 + random() * 4
  const floorHeight = shops ? 3.05 : 2.75
  const height = floors * floorHeight
  const face = front - side * .06
  batch.box(front + side * depth / 2, height / 2, z, depth, height, width, mats.brick[style], true)
  batch.box(front + side * depth / 2, height, z, depth + .25, .24, width + .28, mats.limestone)
  batch.box(front + side * depth / 2, height + .17, z, depth, .28, width, mats.roof)
  batch.box(face, .33, z, .14, .65, width, mats.limestone)
  const bays = Math.max(3, Math.round(width / 2.3))
  for (let floor = 0; floor < floors; floor++) {
    for (let bay = 0; bay < bays; bay++) {
      const at = z + (bay + .5 - bays / 2) * width / bays
      const base = floor * floorHeight
      const isDoor = floor === 0 && bay === Math.floor(bays / 2)
      const wide = shops && floor === 0
      const openingWidth = wide ? width / bays * .8 : isDoor ? 1.08 : .93 + (style % 2) * .2
      const openingHeight = wide || isDoor ? 2.02 : 1.51
      const mid = base + (isDoor ? 1.03 : wide ? 1.26 : 1.53)
      batch.box(face, mid, at, .12, openingHeight + .14, openingWidth + .14, wide ? mats.storefront : mats.trim)
      batch.box(face - side * .075, mid, at, .04, openingHeight, openingWidth, random() < .22 ? mats.litWindow : mats.window)
      batch.box(face - side * .105, mid + .04, at, .04, .05, openingWidth, mats.trim)
      if (wide) {
        batch.box(face - side * .10, mid, at, .05, openingHeight, .06, mats.trim)
      } else {
        batch.box(face - side * .025, mid - openingHeight / 2, at, .25, .12, openingWidth + .25, mats.limestone)
        batch.box(face - side * .015, mid + openingHeight / 2 + .10, at, .14, .11, openingWidth + .18, mats.limestone)
      }
    }
  }
  if (shops) {
    batch.box(face - side * .43, 2.72, z, .94, .16, width * .91, mats.awning)
    batch.box(face, 2.93, z, .18, .26, width * .86, mats.storefront)
  } else {
    for (let step = 0; step < 3; step++) {
      batch.box(front - side * (.68 - step * .18), step * .063 + .065, z, .72 - step * .15, .13 + step * .126, 1.48, mats.concrete)
    }
  }
}

function tree(batch: GeometryBatch, x: number, z: number, size: number, random: () => number, mats: Materials) {
  const topX = x + (random() - .5) * .45
  batch.bar([x, .15, z], [topX, size * .70, z], size * .035, mats.wood, 6, .45)
  for (let branch = 0; branch < 5; branch++) {
    const angle = branch * 2.4
    const reach = size * (.18 + random() * .12)
    const branchX = topX + Math.cos(angle) * reach
    const branchZ = z + Math.sin(angle) * reach
    const y = size * (.66 + random() * .29)
    batch.bar([topX, size * .46, z], [branchX, y, branchZ], size * .014, mats.wood, 5, .37)
    for (let leaf = 0; leaf < 5; leaf++) {
      const radius = size * (.09 + random() * .15)
      const crown = new IcosahedronGeometry(radius, 1)
      const positions = crown.attributes.position
      for (let vertex = 0; vertex < positions.count; vertex++) {
        const variation = 1 + .19 * Math.sin(positions.getX(vertex) * 17 + positions.getZ(vertex) * 23 + leaf)
        positions.setXYZ(vertex, positions.getX(vertex) * variation, positions.getY(vertex) * variation, positions.getZ(vertex) * variation)
      }
      crown.computeVertexNormals()
      crown.scale(1, .77 + random() * .35, .83).translate(branchX + (random() - .5) * radius * 1.4, y + (random() - .4) * radius, branchZ + (random() - .5) * radius * 1.4)
      batch.add(crown, mats.foliage[Math.floor(random() * mats.foliage.length)])
    }
  }
}

function streetlight(batch: GeometryBatch, side: number, z: number, mats: Materials) {
  const x = side * 5.97
  batch.bar([x, .1, z], [x, 5.65, z], .075, mats.metal, 7, .59)
  batch.bar([x, .12, z], [x, .53, z], .13, mats.metal)
  const tip = x - side * 1.8
  batch.bar([x, 5.6, z], [x - side * .72, 6.13, z], .032, mats.metal)
  batch.bar([x - side * .72, 6.13, z], [tip, 6.15, z], .031, mats.metal)
  batch.bar([x, 5.48, z], [x - side * 1.18, 6.14, z], .022, mats.metal)
  batch.box(tip, 6.13, z, .41, .108, .19, mats.metal)
  batch.box(tip, 6.075, z, .31, .018, .138, mats.lamp)
  batch.add(new PlaneGeometry(7.1, 9.2).rotateX(-Math.PI / 2).translate(tip - side * .85, .003, z), mats.lightPool)
}

function busShelter(batch: GeometryBatch, side: number, z: number, mats: Materials) {
  const x = side * 7.35
  for (const offset of [-1.4, 1.4]) {
    batch.bar([x + side * .55, .12, z + offset], [x + side * .55, 2.41, z + offset], .044, mats.metal, 6)
    batch.bar([x - side * .53, .12, z + offset], [x - side * .53, 2.41, z + offset], .044, mats.metal, 6)
  }
  batch.box(x, 2.44, z, 1.38, .105, 3.09, mats.roof)
  batch.box(x + side * .52, 1.28, z, .045, 1.82, 2.79, mats.window)
  batch.box(x + side * .23, .61, z, .44, .10, 1.92, mats.wood)
  batch.box(x + side * .04, 1.34, z + 1.32, .68, 1.46, .06, mats.trim)
  batch.box(x + side * .04, 1.34, z + 1.27, .56, 1.29, .044, mats.pale)
}

function appendCar(batch: GeometryBatch, x: number, z: number, direction: number, paint: Material, mats: Materials) {
  batch.box(x, .57, z, 1.76, .52, 4.22, paint)
  batch.box(x, .8, z, 1.64, .15, 3.98, paint)
  const vertices = new Float32Array([
    x - .76, .87, z - 1.24, x + .76, .87, z - 1.24, x + .76, .87, z + 1.27, x - .76, .87, z + 1.27,
    x - .65, 1.38, z - .73, x + .65, 1.38, z - .73, x + .65, 1.38, z + .68, x - .65, 1.38, z + .68,
  ])
  const glass = new BufferGeometry()
  glass.setAttribute('position', new BufferAttribute(vertices, 3))
  glass.setAttribute('uv', new BufferAttribute(new Float32Array(16), 2))
  glass.setIndex([0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2, 2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0])
  glass.computeVertexNormals()
  batch.add(glass, mats.carGlass)
  batch.box(x, 1.38, z - .02, 1.36, .09, 1.48, paint)
  for (const side of [-1, 1]) {
    for (const axle of [-1.29, 1.28]) {
      const at = x + side * .78
      batch.bar([at, .33, z + axle], [at + side * .155, .33, z + axle], .32, mats.rubber, 12)
      batch.bar([at + side * .151, .33, z + axle], [at + side * .166, .33, z + axle], .155, mats.trim, 10)
    }
    batch.box(x + side * .62, .62, z + direction * 2.12, .28, .12, .045, mats.rearLight)
    batch.box(x + side * .61, .63, z - direction * 2.12, .29, .115, .042, mats.pale)
    batch.box(x + side * .83, 1.01, z - direction * .96, .2, .1, .22, paint)
  }
  batch.box(x, .43, z + direction * 2.11, 1.7, .14, .10, mats.metal)
  batch.box(x, .55, z + direction * 2.16, .34, .14, .018, mats.pale)
}

function createBlock(index: number, mats: Materials) {
  const random = generator(1831 + index * 30521)
  const ground = new GeometryBatch()
  const details = new GeometryBatch()

  ground.ground(0, -.014, -blockLength / 2, roadHalf * 2, blockLength, mats.asphalt, 5.4)
  ground.ground(0, -.021, -blockLength / 2, 79, blockLength, mats.grass, 5)
  for (const side of [-1, 1]) {
    ground.ground(side * 7.26, .103, -blockLength / 2, 1.48, blockLength, mats.concrete, 1.65)
    ground.box(side * 5.55, .055, -blockLength / 2, .14, .14, blockLength, mats.limestone)
    ground.ground(side * 5.91, .093, -blockLength / 2, .73, blockLength, mats.grass, 2.2)
    for (let slot = 0; slot < 3; slot++) {
      const z = -7.2 - slot * 14.9 + (random() - .5) * 2.1
      building(details, side, z, 10.9 + random() * 2.3, 3 + Number(random() > .57), Math.floor(random() * mats.brick.length), slot === 1 && (index + side) % 3 === 0, random, mats)
      if (random() > .18) tree(details, side * (6.17 + random() * .22), z + 4.3, 3.6 + random() * 2.65, random, mats)
      if (random() > .42) tree(details, side * 8.5, z + 4.7, .65 + random() * .74, random, mats)
      if (random() > .48) appendCar(details, side * 4.05, z - .85, side, mats.carPaint[Math.floor(random() * mats.carPaint.length)], mats)
    }
    if (index === 0 && side === 1) streetlight(details, side, -19, mats)
    else if ((index + side) % 2 === 0) streetlight(details, side, -12, mats)
    if ((index + side) % 4 === 0) {
      const x = side * 8.0
      details.bar([x, .12, -33], [x, 7.1, -32.85], .10, mats.wood, 7, .65)
      details.bar([x - .77, 6.8, -32.85], [x + .77, 6.8, -32.85], .045, mats.wood)
      for (const offset of [-.63, .64]) details.bar([x + offset, 6.85, -32.85], [x + offset, 6.54, 13.15], .014, mats.metal, 4)
    }
    if (side === 1 && (index === 0 || index % 4 === 1) || side === -1 && index === 4) busShelter(details, side, index === 0 ? -23 : -14, mats)
  }
  for (let mark = 0; mark < 6; mark++) {
    const z = -3.1 - mark * blockLength / 6
    ground.ground(-.13, -.002, z, .079, 3.45, mats.stripe, 2)
    ground.ground(.13, -.002, z, .079, 3.45, mats.stripe, 2)
  }
  const block = ground.finish()
  block.add(details.finish(true))
  return block
}

export function createStreet() {
  const mats = makeMaterials()
  mats.carGlass.side = DoubleSide
  const root = new Group()
  const blocks = Array.from({ length: blockCount }, (_, index) => {
    const block = createBlock(index, mats)
    block.position.z = 6 - index * blockLength
    root.add(block)
    return block
  })
  const traffic = [-1, 1].map((lane, index) => {
    const builder = new GeometryBatch()
    appendCar(builder, lane < 0 ? -1.65 : 1.95, 0, lane, mats.carPaint[index + 1], mats)
    const car = builder.finish(true)
    car.position.z = -57 - index * 32
    root.add(car)
    return car
  })
  return { root, mats, blocks, traffic, length: blockCount * blockLength }
}
