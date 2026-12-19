'use client'

import { useEffect, useRef } from 'react'
import {
  BASE_GAZE,
  EYE_SCALE,
  LEFT_EYE_VERTICES,
  RIGHT_EYE_VERTICES,
  SURFACE_LIMIT,
  projectEyePath,
  scalePolygon,
  toPathData,
  type Point2D,
} from '@/lib/orbEyes'
import { ORB_BODY_PATH, ORB_VIEW_BOX } from '@/lib/orbArt'

const LEFT_EYE = scalePolygon(LEFT_EYE_VERTICES, EYE_SCALE)
const RIGHT_EYE = scalePolygon(RIGHT_EYE_VERTICES, EYE_SCALE)

function eyePath(points: Point2D[], target: Point2D) {
  return toPathData(projectEyePath(points, target))
}

const INITIAL_LEFT_PATH = eyePath(LEFT_EYE, BASE_GAZE)
const INITIAL_RIGHT_PATH = eyePath(RIGHT_EYE, BASE_GAZE)
const REST_THRESHOLD = 0.0001

export default function OrbCharacter() {
  const svgRef = useRef<SVGSVGElement>(null)
  const hintRef = useRef<HTMLSpanElement>(null)
  const leftEyeRef = useRef<SVGPathElement>(null)
  const rightEyeRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    const hint = hintRef.current
    const leftEye = leftEyeRef.current
    const rightEye = rightEyeRef.current
    if (!svg || !leftEye || !rightEye) return

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionQuery?.matches ?? false
    let current = { ...BASE_GAZE }
    let goal = { ...BASE_GAZE }
    const velocity = { x: 0, y: 0 }
    let animationFrame: number | undefined
    let blinkTimer = 0
    let blinkEndTimer = 0
    let hintTimer = 0
    let hintIsVisible = false
    let pointerDistance = 0
    let previousPointer: Point2D | null = null
    let pendingPointer: Point2D | null = null

    const renderEyes = () => {
      leftEye.setAttribute('d', eyePath(LEFT_EYE, current))
      rightEye.setAttribute('d', eyePath(RIGHT_EYE, current))
    }

    const draw = () => {
      animationFrame = undefined
      if (pendingPointer) {
        const rect = svg.getBoundingClientRect()
        if (rect.width > 0 && rect.height > 0) {
          const x = (pendingPointer.x - (rect.left + rect.width / 2)) / (rect.width * 0.55)
          const y = (pendingPointer.y - (rect.top + rect.height / 2)) / (rect.height * 0.55)
          const distance = Math.max(1, Math.hypot(x, y))
          goal = { x: x / distance * SURFACE_LIMIT, y: y / distance * SURFACE_LIMIT }
        }
        pendingPointer = null
      }

      if (reducedMotion || (
        Math.abs(goal.x - current.x) < REST_THRESHOLD &&
        Math.abs(goal.y - current.y) < REST_THRESHOLD &&
        Math.abs(velocity.x) < REST_THRESHOLD &&
        Math.abs(velocity.y) < REST_THRESHOLD
      )) {
        if (current.x !== goal.x || current.y !== goal.y) {
          current = { ...goal }
          renderEyes()
        }
        velocity.x = 0
        velocity.y = 0
        return
      }

      for (const key of ['x', 'y'] as const) {
        velocity[key] += (goal[key] - current[key]) * 0.11
        velocity[key] *= 0.7
        current[key] += velocity[key]
      }
      renderEyes()
      requestDraw()
    }

    const requestDraw = () => {
      if (animationFrame === undefined) animationFrame = window.requestAnimationFrame(draw)
    }

    const cancelDraw = () => {
      if (animationFrame !== undefined) window.cancelAnimationFrame(animationFrame)
      animationFrame = undefined
    }

    const pointAt = (event: PointerEvent) => {
      if (hintIsVisible && hint && !hint.classList.contains('is-dismissed')) {
        if (previousPointer) {
          pointerDistance += Math.hypot(
            event.clientX - previousPointer.x,
            event.clientY - previousPointer.y,
          )
        }
        previousPointer = { x: event.clientX, y: event.clientY }
        if (pointerDistance > 80) hint.classList.add('is-dismissed')
      }

      pendingPointer = { x: event.clientX, y: event.clientY }
      requestDraw()
    }

    const reset = () => {
      pendingPointer = null
      goal = { ...BASE_GAZE }
      requestDraw()
    }

    const scheduleBlink = () => {
      window.clearTimeout(blinkTimer)
      if (reducedMotion) return
      blinkTimer = window.setTimeout(() => {
        svg.classList.add('is-blinking')
        blinkEndTimer = window.setTimeout(() => svg.classList.remove('is-blinking'), 120)
        scheduleBlink()
      }, 2800 + Math.random() * 3500)
    }

    const updateMotion = () => {
      reducedMotion = motionQuery?.matches ?? false
      cancelDraw()
      window.clearTimeout(blinkTimer)
      window.clearTimeout(blinkEndTimer)
      svg.classList.remove('is-blinking')

      requestDraw()
      scheduleBlink()
    }

    window.addEventListener('pointermove', pointAt, { passive: true })
    hintTimer = window.setTimeout(() => {
      hintIsVisible = true
      hint?.classList.add('is-visible')
    }, 900)
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    motionQuery?.addEventListener('change', updateMotion)
    updateMotion()

    return () => {
      cancelDraw()
      window.clearTimeout(blinkTimer)
      window.clearTimeout(blinkEndTimer)
      window.clearTimeout(hintTimer)
      window.removeEventListener('pointermove', pointAt)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      motionQuery?.removeEventListener('change', updateMotion)
    }
  }, [])

  return (
    <div className="orb-wrap">
      <div className="orb-shadow" />
      <svg
        ref={svgRef}
        className="orb-character"
        viewBox={ORB_VIEW_BOX}
        role="img"
        aria-label="Soft blue orb character looking toward the pointer"
      >
        <path className="orb-body" d={ORB_BODY_PATH} />
        <path className="orb-edge" d={ORB_BODY_PATH} />
        <g className="orb-eyes">
          <path ref={leftEyeRef} className="orb-eye" d={INITIAL_LEFT_PATH} />
          <path ref={rightEyeRef} className="orb-eye" d={INITIAL_RIGHT_PATH} />
        </g>
      </svg>
      <span ref={hintRef} className="orb-hint" aria-hidden="true">move your cursor around :)</span>
    </div>
  )
}
