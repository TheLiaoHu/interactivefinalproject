import {
  BackSide, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, Scene, ShaderMaterial, SphereGeometry,
  Texture, Vector3, WebGLRenderer,
} from 'three'
import { blockLength, createStreet } from './streets'
import { createCockpit } from './cockpit'

export type CameraShot = 'windshield' | 'reader' | 'notification'
export const dayNightSeconds = 24

const cameraPoses = {
  windshield: { x: 0, y: 1.56, z: 0, yaw: 0, pitch: 0, zoom: 1 },
  reader: { x: .25, y: 1.51, z: -.27, yaw: -.27, pitch: -.12, zoom: 1.22 },
  notification: { x: .13, y: 1.55, z: -.13, yaw: -.11, pitch: -.035, zoom: 1.07 },
}
type CameraPose = typeof cameraPoses.windshield
const poseKeys = Object.keys(cameraPoses.windshield) as (keyof CameraPose)[]
const cameraDuration = 1650

// Match the mounted phone's CSS timing curve while dollying the world camera.
function cameraEase(progress: number) {
  const bezier = (t: number, p1: number, p2: number) =>
    3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3
  let low = 0
  let high = 1
  for (let i = 0; i < 10; i++) {
    const t = (low + high) / 2
    if (bezier(t, .55, .22) < progress) low = t
    else high = t
  }
  return bezier((low + high) / 2, .03, 1)
}

const vertexShader = `
  varying vec3 direction;
  void main() {
    direction = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const fragmentShader = `
  uniform vec3 horizon;
  uniform vec3 zenith;
  uniform vec3 source;
  uniform vec3 discColor;
  uniform float discSize;
  uniform float discStrength;
  uniform float cloudLight;
  varying vec3 direction;
  void main() {
    vec3 ray = normalize(direction);
    float altitude = max(ray.y, 0.);
    vec3 color = mix(horizon, zenith, smoothstep(0., .74, altitude));
    vec2 p = ray.xz * 9. + ray.y * vec2(10., 18.);
    float cloud = sin(p.x * 1.12 + sin(p.y)) * .43
      + sin(p.y * 1.65 - p.x * .42) * .32
      + cos(dot(p, vec2(3.1, 1.4))) * .12
      + sin(dot(p, vec2(-2., 5.))) * .08;
    float cover = smoothstep(.02, .73, cloud) * smoothstep(.015, .5, altitude);
    color = mix(color, color * 1.13 + .025, cover * cloudLight);
    float angular = distance(ray, source);
    float disc = (1. - smoothstep(discSize * .8, discSize, angular)) * discStrength;
    float halo = (1. - smoothstep(discSize, discSize * 4., angular)) * discStrength * .095;
    color = mix(color, discColor, disc + halo * (1. - disc));
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`

export function createDrivingRenderer(canvas: HTMLCanvasElement, cycleSeconds: number) {
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power', antialias: false, alpha: false })
  const scene = new Scene()
  const camera = new PerspectiveCamera(55, 1, .055, 190)
  camera.rotation.order = 'YXZ'
  const horizon = new Color()
  const zenith = new Color()
  const skySource = new Vector3()
  const sky = new Mesh(new SphereGeometry(168, 26, 18), new ShaderMaterial({
    side: BackSide, depthWrite: false,
    uniforms: {
      horizon: { value: horizon },
      zenith: { value: zenith },
      source: { value: skySource },
      discColor: { value: new Color() },
      discSize: { value: .022 },
      discStrength: { value: 1 },
      cloudLight: { value: 1 },
    },
    vertexShader, fragmentShader,
  }))
  sky.renderOrder = -10
  const fog = new Fog(0x919c9e, 41, 161)
  scene.fog = fog
  const ambient = new HemisphereLight(0xc5d0d7, 0x645a49, 1.38)
  const key = new DirectionalLight(0xffe6c4, 1.45)
  key.target.position.set(0, 0, -20)
  scene.add(sky, ambient, key, key.target)

  const street = createStreet()
  const { cabin, glass, gauges } = createCockpit()
  const lane = 1.75
  cabin.position.x = lane
  scene.add(street.root, cabin)

  const compact = matchMedia('(max-width: 650px)').matches
  const gl = renderer.getContext()
  const rendererInfo = gl.getExtension('WEBGL_debug_renderer_info')
  const software = rendererInfo && /swiftshader|llvmpipe|software/i.test(String(gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL)))
  const shadows = !compact && !software && navigator.hardwareConcurrency >= 5
  const minimumRatio = software ? .48 : .62
  if (shadows) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    renderer.shadowMap.autoUpdate = false
    key.castShadow = true
    key.shadow.mapSize.set(768, 768)
    key.shadow.camera.left = -25
    key.shadow.camera.right = 25
    key.shadow.camera.top = 26
    key.shadow.camera.bottom = -26
    key.shadow.camera.near = 1
    key.shadow.camera.far = 110
    key.shadow.normalBias = .08
    key.shadow.bias = -.00022
  }

  const nightTop = new Color(0x253441)
  const dayTop = new Color(0x889bac)
  const nightHorizon = new Color(0x4e5659)
  const dayHorizon = new Color(0xb1b3a8)
  const twilight = new Color(0xb6a18e)
  const dayKey = new Color(0xffeada)
  const duskKey = new Color(0xffd6b0)
  const nightKey = new Color(0x9caec2)
  const sunColor = new Color(0xffecce)
  const moonColor = new Color(0xc4ced6)
  const lampsOff = new Color(0xb4b29d)
  const lampsOn = new Color(0xf6d8a2)

  let elapsed = 0
  let frameCount = 0
  let currentPose = { ...cameraPoses.windshield }
  let from = currentPose
  let goal = currentPose
  let transitionAt = -cameraDuration
  let width = 1
  let height = 1
  let ratio = 1
  let slowFrames = 0
  const uniforms = sky.material.uniforms

  function resize() {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    ratio = Math.min(devicePixelRatio || 1, software ? .7 : compact ? 1 : 1.35, Math.sqrt(1_230_000 / (width * height)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = camera.aspect < .8 ? 67 : 55
  }

  function setShot(shot: CameraShot, now: number, immediate: boolean) {
    from = currentPose
    goal = cameraPoses[shot]
    transitionAt = now - (immediate ? cameraDuration : 0)
  }

  function draw(now: number, delta: number) {
    const progress = Math.min(1, Math.max(0, (now - transitionAt) / cameraDuration))
    if (progress === 1) {
      currentPose = goal
    } else {
      const eased = cameraEase(progress)
      currentPose = { ...from }
      for (const part of poseKeys) currentPose[part] += (goal[part] - from[part]) * eased
    }
    const pose = currentPose
    camera.position.set(lane + pose.x, pose.y, pose.z)
    camera.rotation.set(pose.pitch, pose.yaw, 0)
    camera.zoom = pose.zoom
    camera.updateProjectionMatrix()

    elapsed += delta
    const movement = Math.min(delta, .06) * 8.1
    if (movement) {
      for (const block of street.blocks) {
        block.position.z += movement
        if (block.position.z > blockLength + 15) block.position.z -= street.length
      }
      street.traffic[0].position.z += movement * 1.78
      if (street.traffic[0].position.z > 12) street.traffic[0].position.z -= street.length * .66
      street.traffic[1].position.z -= movement * .13
      if (street.traffic[1].position.z < -173) street.traffic[1].position.z += 105
    }

    const phase = (elapsed / cycleSeconds + .325) % 1
    const angle = phase * Math.PI * 2
    const orbital = Math.sin(angle)
    const daylight = Math.max(0, orbital) ** .58
    const dusk = Math.max(0, 1 - Math.abs(orbital) * 4.4)
    const moon = orbital < 0
    const path = Math.cos(angle) * (moon ? -1 : 1)
    skySource.set(path * .56, Math.abs(orbital) * .43, -.94).normalize()
    horizon.lerpColors(nightHorizon, dayHorizon, daylight).lerp(twilight, dusk * .64)
    zenith.lerpColors(nightTop, dayTop, daylight)
    uniforms.discColor.value.copy(moon ? moonColor : sunColor)
    uniforms.discStrength.value = Math.min(1, Math.abs(orbital) * 8) * (moon ? .84 : 1)
    uniforms.discSize.value = moon ? .018 : .028
    uniforms.cloudLight.value = .52 + daylight * .48
    fog.color.copy(horizon)
    ambient.intensity = .57 + .88 * daylight + .12 * dusk
    key.intensity = .24 + .96 * daylight
    key.color.copy(moon ? nightKey : dayKey).lerp(duskKey, dusk * .55)
    key.position.set(skySource.x * 43, Math.max(12, skySource.y * 48), -20 + skySource.z * 41)
    street.mats.lamp.color.copy(lampsOn).lerp(lampsOff, daylight)
    street.mats.lightPool.opacity = .17 * (1 - daylight) ** 3
    street.mats.litWindow.emissiveIntensity = .55 * (1 - daylight) ** 3
    street.mats.window.emissiveIntensity = .065 * (1 - daylight)
    gauges.color.set(0x887954).multiplyScalar(.72 + (1 - daylight) * .54)
    glass.opacity = .018 + daylight * .027

    if (shadows && (frameCount % 7 === 0 || progress < 1 && delta === 0)) renderer.shadowMap.needsUpdate = true
    renderer.render(scene, camera)
    frameCount++
    if (delta > .043 && ratio > minimumRatio) {
      slowFrames++
      if (slowFrames >= 12) {
        ratio = Math.max(minimumRatio, ratio * .8)
        renderer.setPixelRatio(ratio)
        renderer.setSize(width, height, false)
        slowFrames = 0
      }
    } else {
      slowFrames = Math.max(0, slowFrames - 1)
    }
  }

  function dispose() {
    const materials = new Set<ShaderMaterial | MeshBasicMaterial | MeshLambertMaterial>()
    const textures = new Set<Texture>()
    scene.traverse(object => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      const material = object.material as ShaderMaterial | MeshBasicMaterial | MeshLambertMaterial
      if ((material instanceof MeshLambertMaterial || material instanceof MeshBasicMaterial) && material.map) textures.add(material.map)
      materials.add(material)
    })
    materials.forEach(material => material.dispose())
    textures.forEach(texture => texture.dispose())
    key.shadow.dispose()
    renderer.dispose()
  }

  return { draw, resize, setShot, dispose }
}
