import { useEffect, useRef, useState } from 'react'
import type { CameraShot } from './scene/renderer'
import './driving.css'

export function DrivingScene({ shot = 'windshield', paused = false, cycleSeconds, onAvailable }: {
  shot?: CameraShot
  paused?: boolean
  cycleSeconds?: number
  onAvailable?: (available: boolean) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const update = useRef<() => void>(undefined)
  const settings = useRef({ shot, paused })
  const [available, setAvailable] = useState(false)
  settings.current = { shot, paused }
  useEffect(() => { update.current?.() }, [shot, paused])

  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let mounted = true
    let frame = 0
    let latestFrame = 0
    let timedShot = settings.current.shot
    let resources: (() => void) | undefined

    const markAvailable = (value: boolean) => {
      setAvailable(value)
      onAvailable?.(value)
    }

    void import('./scene/renderer').then(({ createDrivingRenderer, dayNightSeconds }) => {
      if (!mounted) return
      const duration = cycleSeconds && Number.isFinite(cycleSeconds) && cycleSeconds > 0 ? cycleSeconds : dayNightSeconds
      const scene = createDrivingRenderer(element, duration)
      const frozen = () => motion.matches || settings.current.paused || document.hidden
      let lost = false

      function animate(now: number) {
        scene.draw(now, latestFrame ? (now - latestFrame) / 1000 : 0)
        latestFrame = now
        frame = requestAnimationFrame(animate)
      }
      function sync() {
        if (lost) return
        cancelAnimationFrame(frame)
        latestFrame = 0
        const now = performance.now()
        const next = settings.current.shot
        if (timedShot !== next || frozen()) {
          timedShot = next
          scene.setShot(next, now, frozen())
        }
        if (frozen()) scene.draw(now, 0)
        else frame = requestAnimationFrame(animate)
      }
      function resize() {
        if (lost) return
        scene.resize()
        if (frozen()) scene.draw(performance.now(), 0)
      }
      function contextLost() {
        lost = true
        cancelAnimationFrame(frame)
        markAvailable(false)
      }

      const observer = new ResizeObserver(resize)
      resources = () => {
        observer.disconnect()
        update.current = undefined
        motion.removeEventListener('change', sync)
        document.removeEventListener('visibilitychange', sync)
        element?.removeEventListener('webglcontextlost', contextLost)
        scene.dispose()
      }
      update.current = sync
      element.addEventListener('webglcontextlost', contextLost)
      motion.addEventListener('change', sync)
      document.addEventListener('visibilitychange', sync)
      observer.observe(element)
      const now = performance.now()
      scene.resize()
      scene.setShot(timedShot, now, true)
      scene.draw(now, 0)
      markAvailable(true)
      sync()
    }).catch(() => {
      resources?.()
      cancelAnimationFrame(frame)
      if (mounted) markAvailable(false)
    })

    return () => {
      mounted = false
      cancelAnimationFrame(frame)
      resources?.()
    }
  }, [cycleSeconds, onAvailable])

  return <div className="driving-scene" data-webgl={available} aria-hidden="true">
    <picture className="driving-fallback">
      <source media="(max-width: 650px)" srcSet={new URL('./neighborhood-fallback-portrait.webp', document.baseURI).href} />
      <img src={new URL('./neighborhood-fallback.webp', document.baseURI).href} alt="" />
    </picture>
    <canvas ref={canvas} />
  </div>
}
