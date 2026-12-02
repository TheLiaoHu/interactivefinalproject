import { useEffect, useRef } from 'react'

const mix = (a: number[], b: number[], t: number) => 'rgb(' + a.map((value, i) => Math.round(value + (b[i] - value) * t)).join(',') + ')'
const random = (n: number) => ((Math.sin(n * 127.1 + 48.2) * 43758.5453) % 1 + 1) % 1

export function DrivingScene() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let width = 1
    let height = 1
    const start = performance.now()
    const texture = new Image()
    texture.src = new URL('./chicago-night.webp', document.baseURI).href
    const redrawTexture = () => { if (motion.matches) draw(start, true) }
    texture.addEventListener('load', redrawTexture)

    function draw(now: number, staticFrame = false) {
      if (!ctx) return
      const seconds = staticFrame ? 0 : (now - start) / 1000
      const cycle = (seconds / 20 + .76) % 1
      const orbital = Math.sin(cycle * Math.PI * 2)
      const light = Math.max(0, orbital) ** .62
      const twilight = Math.max(0, 1 - Math.abs(orbital) * 3.6)
      const horizon = height * .52
      const center = width * .59
      const sky = ctx.createLinearGradient(0, 0, 0, horizon)
      sky.addColorStop(0, mix([11, 22, 33], [72, 120, 147], light))
      sky.addColorStop(1, mix([34 + 98 * twilight, 52 + 26 * twilight, 66], [197, 186, 153], light))
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, width, height)
      const sun = cycle < .5
      const arc = (cycle % .5) * 2
      const orbX = width * (.15 + .72 * arc)
      const orbY = horizon - Math.abs(orbital) * height * .40
      ctx.globalAlpha = Math.min(1, Math.abs(orbital) * 4)
      ctx.fillStyle = sun ? '#ffdf9f' : '#c4d9dd'
      ctx.shadowColor = sun ? '#edba72' : '#bbcdd9'
      ctx.shadowBlur = sun ? 30 : 15
      ctx.beginPath()
      ctx.arc(orbX, orbY, Math.max(8, height * (sun ? .027 : .017)), 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.globalAlpha = 1

      for (let layer = 0; layer < 2; layer++) {
        const span = width / (layer ? 15 : 27)
        const movement = seconds * (layer ? 11 : 4)
        for (let i = 0; i < (layer ? 19 : 31); i++) {
          const index = i + Math.floor(movement / span)
          const x = i * span - movement % span - span
          const tall = height * (.07 + random(index + 40 * layer) * (layer ? .24 : .17))
          const base = horizon + layer * height * .022
          const top = base - tall
          if (layer && x > center - span * 1.6 && x < center + span) continue
          ctx.fillStyle = layer ? mix([16, 27, 37], [62, 83, 92], light) : mix([26, 40, 50], [105, 126, 132], light)
          ctx.fillRect(x, top, span * .85, tall)
          if (random(index + 389) > .79) ctx.fillRect(x + span * .37, top - tall * .2, span * .042, tall * .2)
          ctx.fillStyle = '#edba72'
          ctx.globalAlpha = (1 - light) * (layer ? .52 : .24)
          for (let row = 1; row < 11; row++) {
            for (let col = 1; col < 5; col++) {
              if (random(index * 61 + row * 5 + col) > .61) ctx.fillRect(x + col * span * .16, top + row * tall / 12, Math.max(1, span * .045), Math.max(1, tall * .025))
            }
          }
          ctx.globalAlpha = 1
        }
      }

      const point = (depth: number, lane: number) => [center + (lane * width * .79 - width * .09) * depth, horizon + height * .55 * depth]
      function shape(vertices: number[][], color: string) {
        if (!ctx) return
        ctx.fillStyle = color
        ctx.beginPath()
        vertices.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
        ctx.closePath()
        ctx.fill()
      }
      ctx.fillStyle = mix([23, 33, 36], [74, 81, 79], light)
      ctx.fillRect(0, horizon + height * .023, width, height)
      shape([point(0, 0), point(1, -1.12), point(1, 1.12)], mix([12, 19, 26], [53, 63, 69], light))
      for (const side of [-1, 1]) {
        shape([point(0, 0), point(1, side), point(1, side * 1.018)], mix([123, 110, 87], [197, 183, 148], light))
      }

      for (let n = 19; n >= 0; n--) {
        const phase = ((n / 20 + seconds * .49) % 1)
        const depth = 1 / (1 + (1 - phase) * 36)
        const far = 1 / (1 + (1 - phase) * 36 + .82)
        for (const lane of [-.36, .36]) {
          shape([point(depth, lane - .012), point(depth, lane + .012), point(far, lane + .012), point(far, lane - .012)], mix([166, 151, 113], [213, 195, 151], light))
        }
        if (n % 5 === 0) {
          for (const side of [-1, 1]) {
            const [x, y] = point(depth, side * 1.34)
            const facade = height * depth * (1.25 + random(n + side) * 1.3)
            const span = width * depth * .14
            const outside = x + side * span
            const left = Math.min(x, outside)
            shape([[x, y], [outside, y + facade * .17], [outside, y - facade], [x, y - facade * .75]], mix([20, 34, 42], [81, 99, 103], light))
            ctx.fillStyle = '#ffc07c'
            ctx.globalAlpha = (1 - light) * .68
            for (let row = 0; row < 6; row++) {
              for (let column = 0; column < 3; column++) {
                if (random(row * 3 + column + n + side * 29) > .3) {
                  ctx.fillRect(left + span * (.13 + column * .28), y - facade * (.68 - row * .105), span * .1, facade * .026)
                }
              }
            }
            ctx.globalAlpha = 1
          }
        }
        if (n % 2 === 0) {
          for (const side of [-1, 1]) {
            const [x, y] = point(depth, side * 1.12)
            const pole = height * depth * .75
            ctx.fillStyle = mix([19, 26, 31], [75, 79, 76], light)
            ctx.fillRect(x, y - pole, Math.max(1, depth * 4), pole)
            ctx.fillStyle = mix([255, 192, 100], [128, 143, 147], light)
            ctx.shadowColor = '#ffac61'
            ctx.shadowBlur = (1 - light) * depth * 17
            ctx.fillRect(x - 5 * depth, y - pole, 13 * depth, 4 * depth)
            ctx.shadowBlur = 0
          }
        }
      }

      if (texture.complete && texture.naturalWidth) {
        const scale = Math.max(width / texture.naturalWidth, height / texture.naturalHeight)
        const paintedWidth = texture.naturalWidth * scale
        const paintedHeight = texture.naturalHeight * scale
        ctx.globalCompositeOperation = 'soft-light'
        ctx.globalAlpha = .2 + (1 - light) * .22
        ctx.drawImage(texture, (width - paintedWidth) * .62, (height - paintedHeight) / 2, paintedWidth, paintedHeight)
        ctx.globalAlpha = 1
        ctx.globalCompositeOperation = 'source-over'
      }

      const dash = ctx.createLinearGradient(0, height * .77, 0, height)
      dash.addColorStop(0, mix([20, 27, 32], [49, 54, 55], light))
      dash.addColorStop(1, '#0a1014')
      ctx.fillStyle = dash
      ctx.beginPath()
      ctx.moveTo(0, height * .85)
      ctx.bezierCurveTo(width * .36, height * .79, width * .7, height * .84, width, height * .79)
      ctx.lineTo(width, height)
      ctx.lineTo(0, height)
      ctx.fill()
      const wheelX = width * .27
      const wheelY = height * 1.008
      const wheelR = height * .19
      ctx.lineWidth = height * .025
      ctx.strokeStyle = mix([13, 20, 26], [35, 43, 48], light)
      ctx.beginPath()
      ctx.ellipse(wheelX, wheelY, wheelR * 1.18, wheelR, 0, 0, 2 * Math.PI)
      ctx.stroke()
      ctx.lineWidth = 1
      ctx.strokeStyle = mix([147, 126, 97], [139, 147, 148], light)
      ctx.beginPath()
      ctx.ellipse(wheelX, wheelY, wheelR * 1.26, wheelR * 1.06, 0, Math.PI, 2 * Math.PI)
      ctx.stroke()
      ctx.strokeStyle = mix([56, 56, 49], [107, 110, 105], light)
      ctx.beginPath()
      ctx.moveTo(0, height * .85)
      ctx.bezierCurveTo(width * .36, height * .79, width * .7, height * .84, width, height * .79)
      ctx.stroke()
      ctx.globalAlpha = 1 - light * .7
      ctx.fillStyle = '#edba72'
      for (let i = 0; i < 5; i++) ctx.fillRect(wheelX - 20 + i * 9, height * .945, 4, 2)
      ctx.globalAlpha = 1
    }

    function animate(now: number) {
      draw(now)
      frame = requestAnimationFrame(animate)
    }
    function resize() {
      if (!element || !ctx) return
      width = element.clientWidth
      height = element.clientHeight
      const ratio = Math.min(devicePixelRatio, 2)
      element.width = width * ratio
      element.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (motion.matches) draw(start, true)
    }
    function syncMotion() {
      cancelAnimationFrame(frame)
      if (motion.matches) draw(start, true)
      else frame = requestAnimationFrame(animate)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    resize()
    syncMotion()
    motion.addEventListener('change', syncMotion)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      texture.removeEventListener('load', redrawTexture)
      motion.removeEventListener('change', syncMotion)
    }
  }, [])

  return <canvas ref={canvas} className="driving-scene" aria-hidden="true" />
}
