'use client'

import { useEffect, useRef, type RefObject } from 'react'

type Props = {
  bioRef: RefObject<HTMLDivElement | null>
  density: number
  size: number
  speed: number
  glow: number
  refresh: number
}

// Keep the same distribution as the preview, including the faint specks behind the flock.
function sample(index: number) {
  const value = Math.sin(index * 17.21 + 1.9) * 14712.1
  return value - Math.floor(value)
}

function makeGlow() {
  const image = document.createElement('canvas')
  image.width = image.height = 160
  const context = image.getContext('2d')!
  const gradient = context.createRadialGradient(80, 80, 0, 80, 80, 80)
  gradient.addColorStop(0, 'rgba(255,212,126,.81)')
  gradient.addColorStop(.18, 'rgba(255,189,93,.42)')
  gradient.addColorStop(.49, 'rgba(255,164,75,.12)')
  gradient.addColorStop(1, 'rgba(255,148,62,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 160, 160)
  return image
}

export default function GoldenDots({ bioRef, density, size, speed, glow, refresh }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const settings = useRef({ density, size, speed, glow })
  const repaint = useRef<(() => void) | null>(null)

  useEffect(() => {
    settings.current = { density, size, speed, glow }
    repaint.current?.()
  }, [density, size, speed, glow])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    const bio = bioRef.current
    const orb = bio?.parentElement?.querySelector('.orb-character')
    if (!canvas || !context || !bio || !orb) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const halo = makeGlow()
    const dust = Array.from({ length: 135 }, (_, i) => ({
      x: sample(i), y: sample(i - 41), speed: 1 + sample(i + 11) * 4,
    }))
    const pointer = { x: 0, y: 0, active: false, weight: 0 }
    let width = 0
    let height = 0
    let centerX = 0
    let centerY = 0
    let clearance = 0
    let time = 3.5 + refresh * 23
    let previous = 0
    let frame: number | undefined
    type Light = { x: number, y: number, depth: number, level: number }
    let dots: (Light & { heading: number, orbit: number })[] = []
    let wanderers: Light[] = []
    let currentDensity = settings.current.density

    // Fade each additional group without restarting the dots already in flight.
    const visibility = (level: number) => Math.min(1, Math.max(0, currentDensity + 1 - level))

    const paint = (elapsed: number) => {
      const dt = elapsed * settings.current.speed
      const difference = settings.current.density - currentDensity
      if (motion.matches || Math.abs(difference) < .002) currentDensity = settings.current.density
      else currentDensity += difference * (1 - Math.exp(-elapsed * 16))
      time += dt
      pointer.weight += (Number(pointer.active) - pointer.weight) * (1 - Math.exp(-elapsed * 5))
      context.clearRect(0, 0, width, height)
      context.fillStyle = '#96c1f8'
      for (let i = 0; i < dust.length; i++) {
        const mote = dust[i]
        context.globalAlpha = .195 + .065 * Math.sin(time + 4 * i)
        context.fillRect((mote.x * width + time * mote.speed) % width,
          mote.y * height + 7 * Math.sin(time * .39 + i), 1.3, 1.3)
      }

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i]
        const opacity = visibility(dot.level)
        if (!opacity) continue
        const phase = i * 2.4 + time * (.19 + dot.depth * .09)
        const pull = pointer.weight * (.4 + .6 * dot.depth)
        const orbit = dot.orbit * (1 - .55 * pull)
        const offsetX = (pointer.x - centerX) * pull + Math.cos(phase) * orbit + 24 * Math.sin(time * .7 + i)
        const offsetY = (pointer.y - centerY) * pull + Math.sin(phase) * orbit * .79 + 17 * Math.cos(time * .52 + i)
        const outward = Math.max(1, clearance / Math.max(1, Math.hypot(offsetX, offsetY)))
        const dx = centerX + offsetX * outward - dot.x
        const dy = centerY + offsetY * outward - dot.y
        const turn = Math.atan2(dy, dx) - dot.heading
        dot.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 6))
        const travel = Math.min(Math.hypot(dx, dy) * 2, 60 + dot.depth * 85) * dt
        dot.x += Math.cos(dot.heading) * travel
        dot.y += Math.sin(dot.heading) * travel
        drawDot(dot.x, dot.y, dot.depth, i, opacity)
      }

      // Keep some lights near the edges even when the main flock follows the pointer.
      for (let i = 0; i < wanderers.length; i++) {
        const dot = wanderers[i]
        const opacity = visibility(dot.level)
        if (!opacity) continue
        const phase = time * (.27 + dot.depth * .13) + i * 2.4
        const x = dot.x + Math.min(width * .06, 62) * Math.cos(phase)
        const y = dot.y + Math.min(height * .06, 48) * Math.sin(phase * 1.4)
        drawDot(x, y, dot.depth, i + dots.length / 2, opacity)
      }
    }

    const drawDot = (x: number, y: number, depth: number, index: number, opacity: number) => {
      const { size, glow } = settings.current
      const pulse = (.5 + .5 * Math.sin(time * 2.6 + index * 2.8 + Math.sin(time * .82 + index))) ** 2
      const scale = (3.5 + depth * 6) * size
      const reach = scale * (1.7 + 1.74 * pulse) * Math.sqrt(glow)
      const light = .28 + depth * .6
      context.globalAlpha = opacity * Math.min(1, light * (.4 + .6 * pulse) * glow)
      context.drawImage(halo, x - reach, y - reach, reach * 2, reach * 2)
      const radius = scale * (.245 + .074 * pulse)
      context.globalAlpha = opacity * Math.min(1, light * (.9 + pulse))
      context.fillStyle = '#ffdf94'
      context.beginPath()
      context.arc(x, y, radius, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#fff7df'
      context.beginPath()
      context.arc(x, y, radius * .62, 0, Math.PI * 2)
      context.fill()
    }

    const animate = (now: number) => {
      paint(previous ? Math.min(.05, (now - previous) / 1000) : 0)
      previous = now
      frame = requestAnimationFrame(animate)
    }

    const resume = () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      previous = 0
      if (motion.matches) paint(0)
      else frame = requestAnimationFrame(animate)
    }

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const character = orb.getBoundingClientRect()
      const text = bio.getBoundingClientRect()
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      width = bounds.width
      height = bounds.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      centerX = character.left - bounds.left + character.width / 2
      centerY = character.top - bounds.top + character.height / 2
      clearance = character.width * .44 + 12
      const columns = Math.min(7, Math.max(2, Math.round(width / 310)))
      const rows = Math.min(5, Math.max(2, Math.round(height / 280)))
      const tiles = columns * rows
      wanderers = Array.from({ length: tiles * 2 }, (_, i) => {
        const column = i % columns
        const row = Math.floor((i % tiles) / columns)
        return {
          x: width * (column + .22 + .56 * sample(i + 71)) / columns,
          y: height * (row + .23 + .54 * sample(i + 85)) / rows,
          depth: .34 + .51 * sample(i + 107),
          level: i >= tiles ? 2 : (column + row) % 2,
        }
      })
      const textX = text.left - bounds.left + text.width / 2
      const textY = text.top - bounds.top + text.height / 2
      canvas.style.maskImage = `radial-gradient(ellipse ${text.width * .91}px ${text.height * .91}px at ${textX}px ${textY}px, #0002, #0005 62%, #000)`
      const normalCount = width < 500 ? 24 : 38
      dots = Array.from({ length: normalCount * 2 }, (_, i) => {
        const depth = sample(i + 5)
        const phase = i * 2.4 + time * (.19 + depth * .09)
        const orbit = clearance + 18 + sample(i - 7) ** 1.6 * width * .42
        return {
          x: centerX + Math.cos(phase) * orbit,
          y: centerY + Math.sin(phase) * orbit * .79,
          heading: phase + Math.PI / 2, depth, orbit,
          level: i >= normalCount ? 2 : i % 2,
        }
      })
      paint(0)
    }

    const move = (event: PointerEvent) => {
      pointer.x = event.pageX
      pointer.y = event.pageY
      pointer.active = true
    }
    const release = () => { pointer.active = false }
    const endTouch = (event: PointerEvent) => {
      if (event.pointerType === 'touch') release()
    }

    repaint.current = () => { if (motion.matches) paint(0) }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    observer.observe(orb)
    observer.observe(bio)
    resume()
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', move, { passive: true })
    window.addEventListener('pointerup', endTouch)
    window.addEventListener('pointercancel', release)
    document.documentElement.addEventListener('pointerleave', release)
    motion.addEventListener('change', resume)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      observer.disconnect()
      repaint.current = null
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', move)
      window.removeEventListener('pointerup', endTouch)
      window.removeEventListener('pointercancel', release)
      document.documentElement.removeEventListener('pointerleave', release)
      motion.removeEventListener('change', resume)
    }
  }, [bioRef, refresh])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full opacity-[.89]" />
}
