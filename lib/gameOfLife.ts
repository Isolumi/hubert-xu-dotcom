export type LifeGrid = number[][]

export function getPointerGlow(distance: number, radius: number): number {
  if (radius <= 0 || distance >= radius) return 0
  if (distance <= 0) return 1

  const progress = distance / radius
  const smoothProgress = progress * progress * (3 - 2 * progress)
  return 1 - smoothProgress
}

export function stepLife(grid: LifeGrid): LifeGrid {
  const rows = grid.length
  const columns = grid[0]?.length ?? 0
  const next = Array.from({ length: rows }, () => new Array<number>(columns))

  for (let y = 0; y < rows; y += 1) {
    const above = grid[y - 1]
    const current = grid[y]
    const below = grid[y + 1]
    const nextRow = next[y]

    for (let x = 0; x < columns; x += 1) {
      const left = x - 1
      const right = x + 1
      const neighbors =
        (above?.[left] ?? 0) + (above?.[x] ?? 0) + (above?.[right] ?? 0) +
        (current[left] ?? 0) + (current[right] ?? 0) +
        (below?.[left] ?? 0) + (below?.[x] ?? 0) + (below?.[right] ?? 0)

      nextRow[x] = Number(neighbors === 3 || (current[x] === 1 && neighbors === 2))
    }
  }

  return next
}
