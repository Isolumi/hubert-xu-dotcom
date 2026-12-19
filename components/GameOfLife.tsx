'use client'

import { useEffect, useRef } from 'react'
import { getPointerGlow, stepLife, type LifeGrid } from '@/lib/gameOfLife'

const GLOW_RADIUS = 170
const GLOW_RADIUS_SQUARED = GLOW_RADIUS * GLOW_RADIUS
const BASE_CELL_COLOR = 'rgba(205, 218, 210, 0.1)'

type Props = {
  cellSize: number
  stepDelay: number
  glowStrength: number
  refresh: number
}

type Cell = { x: number, y: number, color: string }

function createGrid(rows: number, columns: number): LifeGrid {
  return Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => Number(Math.random() > 0.86)),
  )
}

export default function GameOfLife({ cellSize, stepDelay, glowStrength, refresh }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stepDelayRef = useRef(stepDelay)
  const glowStrengthRef = useRef(glowStrength)
  const repaintRef = useRef<() => void>(() => {})

  useEffect(() => {
    stepDelayRef.current = stepDelay
  }, [stepDelay])

  useEffect(() => {
    glowStrengthRef.current = glowStrength
    repaintRef.current()
  }, [glowStrength])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const stable: Cell[] = []
    const born: Cell[] = []
    const dying: Cell[] = []
    let grid: LifeGrid = []
    let pendingPointer: PointerEvent | undefined
    let pointerX = -999
    let pointerY = -999
    let frame: number | undefined
    let lastTime = 0
    let progress = 0
    let repaintAll = true

    const cellColor = (x: number, y: number) => {
      const dx = pointerX - x
      const dy = pointerY - y
      if (dx * dx + dy * dy >= GLOW_RADIUS_SQUARED) return BASE_CELL_COLOR

      const glow = getPointerGlow(Math.hypot(dx, dy), GLOW_RADIUS)
      const red = Math.round(205 - 70 * glow)
      const green = Math.round(218 - 33 * glow)
      const blue = Math.round(210 + 45 * glow)
      const alpha = Math.min(1, 0.1 + 0.4 * glow * glowStrengthRef.current)
      return `rgba(${red}, ${green}, ${blue}, ${alpha})`
    }

    const prepareStep = () => {
      const next = motionQuery?.matches ? grid : stepLife(grid)
      stable.length = born.length = dying.length = 0
      for (let row = 0; row < grid.length; row += 1) {
        for (let col = 0; col < grid[row].length; col += 1) {
          const alive = grid[row][col]
          const willLive = next[row][col]
          if (!alive && !willLive) continue
          const x = col * cellSize
          const y = row * cellSize
          const cells = alive === willLive ? stable : alive ? dying : born
          cells.push({ x, y, color: cellColor(x, y) })
        }
      }
      grid = next
    }

    const drawCells = (cells: Cell[], visibility: number) => {
      const scale = 0.8 + 0.2 * visibility
      const size = (cellSize - 2) * scale
      const inset = (cellSize - size) / 2
      // Compensate for the smaller area so a swap doesn't dim the whole pattern.
      context.globalAlpha = visibility / (scale * scale)
      let fill = ''
      for (const cell of cells) {
        const { x, y } = cell
        if (repaintAll) cell.color = cellColor(x, y)
        else context.clearRect(x, y, cellSize, cellSize)
        if (visibility === 0) continue
        if (fill !== cell.color) {
          context.fillStyle = cell.color
          fill = cell.color
        }
        context.fillRect(x + inset, y + inset, size, size)
      }
    }

    const paint = () => {
      if (pendingPointer) {
        const rect = canvas.getBoundingClientRect()
        pointerX = pendingPointer.clientX - rect.left
        pointerY = pendingPointer.clientY - rect.top
        pendingPointer = undefined
      }
      if (repaintAll) {
        context.clearRect(0, 0, canvas.width, canvas.height)
        drawCells(stable, 1)
      }
      const t = Math.min(1, progress)
      const eased = t * t * (3 - 2 * t)
      drawCells(born, eased)
      drawCells(dying, 1 - eased)
      repaintAll = false
    }

    const animate = (time: number) => {
      frame = undefined
      const elapsed = Math.max(0, time - lastTime)
      lastTime = time
      progress += Math.min(1, elapsed / stepDelayRef.current)
      paint()
      if (!born.length && !dying.length) return
      if (progress >= 1) {
        prepareStep()
        progress -= 1
      }
      if (born.length || dying.length) frame = requestAnimationFrame(animate)
    }

    const repaint = () => {
      repaintAll = true
      frame ??= requestAnimationFrame(animate)
    }

    const resetAnimation = () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      prepareStep()
      progress = 0
      lastTime = performance.now()
      repaintAll = true
      animate(lastTime)
    }

    const resize = () => {
      const density = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(rect.width * density))
      canvas.height = Math.max(1, Math.floor(rect.height * density))
      context.setTransform(density, 0, 0, density, 0, 0)
      grid = createGrid(Math.ceil(rect.height / cellSize), Math.ceil(rect.width / cellSize))
      resetAnimation()
    }

    const updatePointer = (event: PointerEvent) => {
      pendingPointer = event
      repaint()
    }

    repaintRef.current = repaint
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', updatePointer, { passive: true })
    motionQuery?.addEventListener('change', resetAnimation)

    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      repaintRef.current = () => {}
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', updatePointer)
      motionQuery?.removeEventListener('change', resetAnimation)
    }
  }, [cellSize, refresh])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
    />
  )
}
