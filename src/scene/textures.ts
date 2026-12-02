import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

export function generator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

type Surface = 'brick' | 'asphalt' | 'concrete' | 'grass' | 'foliage' | 'vinyl'

export function surfaceTexture(kind: Surface, seed: number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const context = canvas.getContext('2d')!
  const random = generator(seed)
  const image = context.createImageData(256, 256)
  const brickTones = Array.from({ length: 24 * 8 }, () => .71 + random() * .32)

  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const mottling = Math.sin(x * Math.PI / 32) * Math.cos(y * Math.PI / 32)
        + .4 * Math.sin((x + y) * Math.PI / 8)
      let shade = 218 + mottling * 8 + (random() - .5) * 31
      if (kind === 'brick') {
        const row = Math.floor(y / 10.6667)
        const brickX = (x + (row % 2) * 16) % 256
        const mortar = y % 10.6667 < 1.15 || brickX % 32 < 1.7
        shade = mortar ? 126 + random() * 27 : shade * brickTones[row * 8 + Math.floor(brickX / 32)] + 14
      } else if (kind === 'asphalt' && (x % 77 === 0 || random() < .018)) {
        shade -= 28
      } else if (kind === 'concrete') {
        shade += 21
        if (x < 2 || y < 2) shade -= 61
      } else if (kind === 'grass') {
        shade += mottling * 30 + (random() - .5) * 37
      } else if (kind === 'foliage') {
        const flecks = Math.cos(x * 1.8 + Math.sin(y * .93)) * Math.cos(y * .79 - x * .5)
        shade += mottling * 23 + flecks * 26 + (random() - .5) * 42
      } else if (kind === 'vinyl') {
        shade = 219 + (random() - .5) * 25 + 6 * Math.sin(y * 2.8)
      }
      const pixel = (y * 256 + x) * 4
      image.data[pixel] = image.data[pixel + 1] = image.data[pixel + 2] = shade
      image.data[pixel + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  if (kind === 'asphalt') {
    context.strokeStyle = '#8c8c88'
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(24, 124)
    context.lineTo(35, 120)
    context.lineTo(48, 122)
    context.lineTo(75, 111)
    context.stroke()
  }
  const texture = new CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = kind === 'asphalt' || kind === 'brick' ? 4 : 2
  return texture
}

export function lightFalloffTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')!
  const fade = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(.55, '#ffffff73')
  fade.addColorStop(1, '#ffffff00')
  context.fillStyle = fade
  context.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}
