import { WALLS, FURNITURE, WORLD } from './house.js'

export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x)
export const angleGap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

const CELL = 15

const segmentHits = (a, b, rects, pad = 0) => {
  const steps = Math.ceil(dist(a, b) / 6)
  for (let i = 1; i < steps; i++) {
    const x = a.x + ((b.x - a.x) * i) / steps
    const y = a.y + ((b.y - a.y) * i) / steps
    for (const s of rects) {
      if (x > s.x - pad && x < s.x + s.w + pad && y > s.y - pad && y < s.y + s.h + pad) return true
    }
  }
  return false
}

// The rules of walking and seeing for one map.
export const createGround = ({ world, walls, furniture = [] }) => {
  const solids = [...walls, ...furniture]
  const blocked = (x, y, radius) =>
    solids.some((s) => {
      const dx = x - Math.max(s.x, Math.min(x, s.x + s.w))
      const dy = y - Math.max(s.y, Math.min(y, s.y + s.h))
      return dx * dx + dy * dy < radius * radius
    })

  // Line of sight: walls block it, furniture doesn't.
  const canSee = (viewer, target, range = 330, halfAngle = 1.15) =>
    dist(viewer, target) < range &&
    angleGap(viewer.dir, angleTo(viewer, target)) < halfAngle &&
    !segmentHits(viewer, target, walls)

  // Route finding on a coarse grid.
  const cols = Math.ceil((world.w + 90) / CELL)
  const rows = Math.ceil(world.h / CELL)
  const free = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      free.push(!blocked(c * CELL + CELL / 2, r * CELL + CELL / 2, 13))
    }
  }

  const nearestFree = (p) => {
    let best = 0
    let bestD = Infinity
    free.forEach((ok, i) => {
      if (!ok) return
      const d = Math.hypot((i % cols) * CELL + 7 - p.x, Math.floor(i / cols) * CELL + 7 - p.y)
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    return best
  }

  const findPath = (from, to) => {
    const start = nearestFree(from)
    const goal = nearestFree(to)
    const cameFrom = new Map([[start, -1]])
    const queue = [start]
    for (let q = 0; q < queue.length && !cameFrom.has(goal); q++) {
      const i = queue[q]
      const c = i % cols
      for (const n of [c > 0 ? i - 1 : -1, c < cols - 1 ? i + 1 : -1, i - cols, i + cols]) {
        if (n < 0 || n >= free.length || !free[n] || cameFrom.has(n)) continue
        cameFrom.set(n, i)
        queue.push(n)
      }
    }
    if (!cameFrom.has(goal)) return [to]
    const cells = []
    for (let i = goal; i !== -1; i = cameFrom.get(i)) {
      cells.unshift({ x: (i % cols) * CELL + CELL / 2, y: Math.floor(i / cols) * CELL + CELL / 2 })
    }
    cells.push({ x: to.x, y: to.y })
    // Pull the route tight so people walk in straight lines where they can.
    const path = []
    let at = { x: from.x, y: from.y }
    let i = 0
    while (i < cells.length) {
      let j = cells.length - 1
      while (j > i && segmentHits(at, cells[j], solids, 12)) j--
      at = cells[j]
      path.push(at)
      i = j + 1
    }
    return path
  }

  const nearest = (p) => {
    const i = nearestFree(p)
    return { x: (i % cols) * CELL + CELL / 2, y: Math.floor(i / cols) * CELL + CELL / 2 }
  }
  return { blocked, canSee, findPath, nearest }
}

// Hermias's street, which was here first
export const { blocked, canSee, findPath } = createGround({
  world: WORLD,
  walls: WALLS,
  furniture: Object.values(FURNITURE),
})
