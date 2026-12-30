import { angleTo, dist, findPath, angleGap } from './geometry.js'

export const createPerson = (id, at, extra = {}) => ({
  id,
  x: at.x,
  y: at.y,
  dir: Math.PI / 2,
  speed: 82,
  path: [],
  stride: 0,
  moving: false,
  visible: true,
  line: null, // { text, left }
  lookAt: null,
  gaze: [], // things to stop and look at, in turn: { at, left }
  ...extra,
})

export const walkTo = (p, to) => {
  p.path = (p.ground?.findPath ?? findPath)(p, to)
}

export const arrived = (p) => p.path.length === 0

export const say = (p, text, seconds = 1.4 + text.length * 0.055) => {
  p.line = { text, left: seconds }
}

export const turn = (p, dir, dt, rate = 9) => {
  const gap = Math.atan2(Math.sin(dir - p.dir), Math.cos(dir - p.dir))
  p.dir += Math.sign(gap) * Math.min(Math.abs(gap), rate * dt)
}

export const updatePerson = (p, dt) => {
  if (p.line && (p.line.left -= dt) <= 0) p.line = null
  p.moving = false
  if (p.gaze.length) {
    const [now] = p.gaze
    turn(p, angleTo(p, now.at), dt, 6)
    if ((now.left -= dt) <= 0) p.gaze.shift()
    return
  }
  if (p.path.length) {
    const next = p.path[0]
    const d = dist(p, next)
    const step = p.speed * dt
    turn(p, angleTo(p, next), dt)
    if (d <= step) {
      p.x = next.x
      p.y = next.y
      p.path.shift()
    } else {
      p.x += ((next.x - p.x) / d) * step
      p.y += ((next.y - p.y) / d) * step
    }
    p.moving = true
    p.stride += step
  } else if (p.lookAt && angleGap(p.dir, angleTo(p, p.lookAt)) > 0.02) {
    turn(p, angleTo(p, p.lookAt), dt, 5)
  }
}

// Walking by hand. Slides along walls instead of stopping dead.
export const steer = (p, input, dt, keepIn = () => true) => {
  const push = Math.hypot(input.x, input.y)
  if (push < 0.1) return false
  const step = (p.speed * dt) / Math.max(1, push)
  const nx = p.x + input.x * step
  const ny = p.y + input.y * step
  if (keepIn(nx, p.y) && !p.ground.blocked(nx, p.y, 12)) p.x = nx
  if (keepIn(p.x, ny) && !p.ground.blocked(p.x, ny, 12)) p.y = ny
  p.path = []
  p.lookAt = null
  p.dir = Math.atan2(input.y, input.x)
  p.stride += p.speed * dt
  return true
}
