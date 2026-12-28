import { FURNITURE, PLACES, SPOTS, WALLS, WORLD } from './house.js'

const INK = '#1f1a17'
const PLASTER = '#efe3c8'
const TAU = Math.PI * 2

const box = (c, s, fill, radius = 3) => {
  c.fillStyle = fill
  c.beginPath()
  c.roundRect(s.x, s.y, s.w, s.h, radius)
  c.fill()
}
const disc = (c, x, y, r, fill) => {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

const tiles = (c, x, y, w, h, size, colours) => {
  let n = 3
  for (let ty = y; ty < y + h; ty += size) {
    for (let tx = x; tx < x + w; tx += size) {
      n = (n * 1103515245 + 12345) % 2147483648
      c.fillStyle = colours[Math.floor((n / 2147483648) * colours.length)]
      c.fillRect(tx + 0.5, ty + 0.5, Math.min(size, x + w - tx) - 1, Math.min(size, y + h - ty) - 1)
    }
  }
}

// Everything that never moves, painted once.
const paintHouse = (scale) => {
  const canvas = document.createElement('canvas')
  canvas.width = WORLD.w * scale
  canvas.height = WORLD.h * scale
  const c = canvas.getContext('2d')
  c.scale(scale, scale)
  c.fillStyle = '#5f6a63'
  c.fillRect(0, 0, WORLD.w, WORLD.h)
  c.fillStyle = '#70695c'
  c.fillRect(0, 444, WORLD.w, 156)
  tiles(c, 0, 450, WORLD.w, 140, 28, ['#867d6d', '#7e7667', '#8d8473'])
  c.fillStyle = '#8f4a34'
  c.fillRect(50, 60, 400, 380)
  tiles(c, 64, 74, 376, 356, 20, ['#c2775a', '#bb6f53', '#c98063', '#b96a4d'])
  c.fillStyle = '#a58d66'
  c.fillRect(454, 74, 142, 356)
  tiles(c, 454, 74, 142, 356, 12, ['#ab936b', '#a68e66', '#b09970', '#a0875f'])
  c.fillStyle = '#7e6a56'
  c.fillRect(690, 60, 220, 380)
  tiles(c, 704, 74, 192, 356, 20, ['#a98c6e', '#a08466', '#b19477'])
  // Doorsteps
  box(c, { x: 218, y: 428, w: 64, h: 18 }, '#d8c7a3', 0)
  box(c, { x: 768, y: 428, w: 66, h: 18 }, '#d8c7a3', 0)
  // Furniture shadows, then furniture
  for (const s of Object.values(FURNITURE)) box(c, { ...s, x: s.x + 4, y: s.y + 5 }, '#0003', 5)
  const wood = '#7a4f2d'
  for (const s of [FURNITURE.bed, FURNITURE.zBed]) {
    box(c, s, wood, 4)
    box(c, { x: s.x + 4, y: s.y + 4, w: s.w - 8, h: s.h - 8 }, '#d9cba8', 6)
  }
  box(c, { x: 152, y: 86, w: 38, h: 54 }, '#3f6a74', 4)
  box(c, { x: 78, y: 90, w: 22, h: 46 }, PLASTER, 6)
  box(c, FURNITURE.shelf, wood, 2)
  for (const [x, r, fill] of [
    [282, 8, '#a8492e'],
    [303, 9, '#c98b4a'],
    [325, 7, '#a8492e'],
    [345, 8, '#8d9a8a'],
  ]) {
    disc(c, x, 85, r, fill)
    disc(c, x, 85, r * 0.5, INK)
  }
  box(c, FURNITURE.hearth, '#57504a', 5)
  box(c, { x: 70, y: 222, w: 32, h: 56 }, '#2a211d', 4)
  box(c, FURNITURE.basket, '#94703f', 9)
  box(c, { x: 73, y: 305, w: 26, h: 24 }, '#5e4325', 7)
  c.strokeStyle = '#a07a4c'
  c.lineWidth = 4
  for (let i = 0; i < 5; i++) {
    c.beginPath()
    c.moveTo(75 + i * 5, 326)
    c.lineTo(78 + i * 5, 308)
    c.stroke()
  }
  box(c, FURNITURE.table, '#8a5a33', 4)
  box(c, { x: 209, y: 242, w: 100, h: 50 }, '#9c6a3e', 3)
  disc(c, 259, 318, 13, '#6d4627')
  disc(c, 410, 390, 19, '#a5492f')
  disc(c, 410, 390, 14, '#7e3421')
  disc(c, 410, 390, 11, '#4d5a2c')
  for (let i = 0; i < 9; i++) disc(c, 403 + (i % 3) * 7, 383 + Math.floor(i / 3) * 7, 3, '#8b9a4a')
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 7; i++) {
      disc(c, 485 + i * 13.5, 88 + row * 14, 7, '#7a5533')
      disc(c, 485 + i * 13.5, 88 + row * 14, 4.5, '#b98e5b')
    }
  }
  box(c, FURNITURE.trough, '#7d7466', 4)
  box(c, { x: 545, y: 389, w: 36, h: 16 }, '#4c463d', 3)
  box(c, FURNITURE.zChest, wood, 3)
  box(c, FURNITURE.zTable, '#8a5a33', 3)
  disc(c, 871, 399, 15, '#a5492f')
  // Walls
  for (const s of WALLS) box(c, { ...s, x: s.x + 3, y: s.y + 5 }, '#0004', 0)
  for (const s of WALLS) box(c, s, '#d9c9a5', 0)
  for (const s of WALLS) box(c, { x: s.x + 2, y: s.y + 2, w: s.w - 4, h: s.h - 4 }, PLASTER, 0)
  return canvas
}

const LOOKS = {
  hermias: { robe: '#d99a3d', trim: '#a56a1f', hair: '#4b3a2c', size: 1 },
  child: { robe: '#e9ddbd', trim: '#7fa08e', hair: '#3a281d', size: 0.68 },
  zosime: { robe: '#7f2f3a', trim: '#5c1f29', hair: '#7f2f3a', size: 0.96 },
  soldier: { robe: '#a83327', trim: '#d6b45c', hair: '#c7c2b4', size: 1.1, helmet: true },
  guard: { robe: '#a83327', trim: '#d6b45c', hair: '#c7c2b4', size: 1.1, helmet: true },
  clerk: { robe: '#e8e2d2', trim: '#39586b', hair: '#77706a', size: 0.98, tablet: true },
}

const drawBowl = (c, x, y, olives, r = 11) => {
  disc(c, x + 1.5, y + 2.5, r, '#0004')
  disc(c, x, y, r, '#8b5e34')
  disc(c, x, y, r * 0.76, '#5f3d20')
  if (olives) {
    for (const [dx, dy] of [
      [-3, -2],
      [3, -3],
      [0, 2],
      [-4, 3],
      [4, 3],
    ])
      disc(c, x + dx, y + dy, 2.7, '#93a34f')
  }
}

const drawRoll = (c, x, y, angle, whole) => {
  const long = 30 * Math.max(0.45, whole)
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  box(c, { x: -long / 2 + 1, y: -3, w: long, h: 10 }, '#0004', 4)
  box(c, { x: -long / 2, y: -5, w: long, h: 10 }, '#ead9a9', 4)
  c.fillStyle = '#b9a472'
  c.fillRect(-long / 2, -1, long, 1.4)
  if (whole < 1) box(c, { x: long / 2 - 4, y: -5, w: 5, h: 10 }, '#2c211a', 2)
  c.restore()
}

const drawPerson = (c, p, g) => {
  const look = LOOKS[p.id]
  if (p.id === 'child' && g.childInBed && Math.hypot(p.x - PLACES.lie.x, p.y - PLACES.lie.y) < 4) {
    disc(c, 104, 113, 9, look.hair)
    box(c, { x: 112, y: 96, w: 74, h: 34 }, '#4d7f8a', 12)
    return
  }
  if (p.gaze.length) {
    // Where they are looking, only while something has caught their eye
    const beam = c.createRadialGradient(p.x, p.y, 10, p.x, p.y, 105)
    beam.addColorStop(0, 'rgba(255,240,200,0.42)')
    beam.addColorStop(1, 'rgba(255,240,200,0)')
    c.fillStyle = beam
    c.beginPath()
    c.moveTo(p.x, p.y)
    c.arc(p.x, p.y, 105, p.dir - 0.26, p.dir + 0.26)
    c.fill()
  }
  const swing = p.moving ? Math.sin(p.stride / 9) : 0
  c.save()
  c.translate(p.x, p.y)
  c.rotate(p.dir)
  c.scale(look.size, look.size)
  c.fillStyle = '#0004'
  c.beginPath()
  c.ellipse(2, 4, 13, 18, 0, 0, TAU)
  c.fill()
  // Feet
  disc(c, 5 * swing + 2, -6, 5, '#5b4030')
  disc(c, -5 * swing + 2, 6, 5, '#5b4030')
  // Shoulders
  c.fillStyle = look.trim
  c.beginPath()
  c.ellipse(0, 0, 11.5, 17.5, 0, 0, TAU)
  c.fill()
  c.fillStyle = look.robe
  c.beginPath()
  c.ellipse(-1, 0, 10, 15, 0, 0, TAU)
  c.fill()
  // Hands
  const reach = p.rummaging ? 15 + Math.sin(g.time * 16) * 3 : g.busy && p.id === 'hermias' ? 15 : 9
  disc(c, reach, -9, 4, '#c98f66')
  disc(c, reach, 9, 4, '#c98f66')
  if (look.tablet) box(c, { x: 10, y: -7, w: 9, h: 14 }, '#6b3f22', 1)
  // Head, with a nose so you can see where they are looking
  disc(c, 6.5, 0, 4, '#c98f66')
  disc(c, 1, 0, 8.6, look.hair)
  if (look.helmet) {
    c.fillStyle = '#a83327'
    c.fillRect(-7, -1.8, 15, 3.6)
  }
  if (p.id === 'zosime') disc(c, 1, 0, 6.4, '#94404c')
  c.restore()
}

const drawGoat = (c, p) => {
  c.save()
  c.translate(p.x, p.y)
  c.rotate(p.dir)
  c.fillStyle = '#0004'
  c.beginPath()
  c.ellipse(1, 4, 19, 10, 0, 0, TAU)
  c.fill()
  c.fillStyle = '#d8d0bf'
  c.beginPath()
  c.ellipse(0, 0, 18, 9, 0, 0, TAU)
  c.fill()
  disc(c, 19, 0, 6, '#b9ad97')
  c.strokeStyle = INK
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(18, -4)
  c.lineTo(11, -7)
  c.moveTo(18, 4)
  c.lineTo(11, 7)
  c.stroke()
  c.restore()
}

export const createView = (canvas) => {
  const ctx = canvas.getContext('2d')
  const house = paintHouse(2)
  const night = document.createElement('canvas')
  night.width = WORLD.w / 2
  night.height = WORLD.h / 2
  const n = night.getContext('2d')
  let camera = { x: 0, y: 0, scale: 1 }

  const resize = () => {
    const width = canvas.clientWidth
    const narrow = width < 720
    canvas.style.height = narrow ? `${Math.min(innerHeight * 0.6, 480)}px` : `${width * 0.625}px`
    if (!narrow) canvas.style.maxHeight = ''
    const ratio = Math.min(2, devicePixelRatio || 1)
    canvas.width = width * ratio
    canvas.height = canvas.clientHeight * ratio
  }

  const lamp = (x, y, r, strength = 1) => {
    const glow = n.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, r / 2)
    glow.addColorStop(0, `rgba(0,0,0,${strength})`)
    glow.addColorStop(0.45, `rgba(0,0,0,${strength * 0.75})`)
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    n.fillStyle = glow
    n.fillRect((x - r) / 2, (y - r) / 2, r, r)
  }

  const drawNight = (g) => {
    const flicker = 1 + Math.sin(g.time * 7) * 0.02 + Math.sin(g.time * 17) * 0.015
    n.globalCompositeOperation = 'source-over'
    n.clearRect(0, 0, night.width, night.height)
    n.fillStyle = 'rgba(13,24,42,0.7)'
    n.fillRect(0, 0, night.width, night.height)
    n.globalCompositeOperation = 'destination-out'
    lamp(86, 250, (150 + g.fire * 190) * flicker, 0.5 + g.fire * 0.5)
    lamp(290, 262, 250, 0.95)
    lamp(520, 260, 150, 0.4)
    if (!g.ransacked || g.lampLit) lamp(764, 322, 190, 0.9)
    for (const id of ['soldier', 'guard']) {
      const p = g.people[id]
      if (p.visible) lamp(p.x, p.y, 160 * flicker, 0.9)
    }
    ctx.drawImage(night, 0, 0, WORLD.w, WORLD.h)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const warm = ctx.createRadialGradient(86, 250, 0, 86, 250, 190)
    warm.addColorStop(0, `rgba(255,140,50,${0.34 * g.fire})`)
    warm.addColorStop(1, 'rgba(255,120,40,0)')
    ctx.fillStyle = warm
    ctx.fillRect(64, 74, 220, 356)
    ctx.restore()
  }

  const drawFire = (g) => {
    for (let i = 0; i < 4; i++) {
      const y = 232 + i * 12
      const size = (4 + 8 * g.fire) * (0.85 + 0.15 * Math.sin(g.time * 9 + i * 2))
      disc(ctx, 86 + Math.sin(g.time * 6 + i) * 2, y, size, '#d8541f')
      disc(ctx, 86, y, size * 0.55, '#ffc65a')
    }
  }

  const hand = (p, side) => ({
    x: p.x + Math.cos(p.dir) * 17 - Math.sin(p.dir) * side,
    y: p.y + Math.sin(p.dir) * 17 + Math.cos(p.dir) * side,
  })

  const drawSupper = (g) => {
    if (g.supper) {
      disc(ctx, 296, 280, 9, '#a8492e')
      disc(ctx, 296, 280, 6.5, '#d8c08a')
    }
  }

  const drawThings = (g) => {
    const { bowl, roll, people } = g
    // Until she knocks, they are only things in Zosime's house
    if (g.phase === 'home') return drawSupper(g)
    const holder = people[roll.at]
    if (holder && holder.visible) {
      const h = hand(holder, 8)
      drawRoll(ctx, h.x, h.y, holder.dir + 0.5, roll.whole)
    } else if (roll.at === 'floor') drawRoll(ctx, roll.x, roll.y, 0.4, roll.whole)
    else if (roll.at === 'table') drawRoll(ctx, 288, 270, -0.4, 1)
    else if (roll.at === 'shelf') drawRoll(ctx, 330, 78, 0.1, roll.whole)
    else if (roll.at === 'hearth') drawRoll(ctx, 87, 312, 1.4, roll.whole)
    else if (roll.at === 'jar') drawRoll(ctx, 413, 380, 1.3, roll.whole * 0.6)
    else if (roll.at === 'woodpile') drawRoll(ctx, 540, 82, 0.1, roll.whole)
    else if (roll.at === 'bed') drawRoll(ctx, 150, 143, 0.05, roll.whole)
    const keeper = people[bowl.at]
    if (keeper && keeper.visible) {
      const h = hand(keeper, -8)
      drawBowl(ctx, h.x, h.y, bowl.olives)
    } else if (bowl.at === 'floor') drawBowl(ctx, bowl.x, bowl.y, false)
    else if (SPOTS[bowl.at]) {
      const at = SPOTS[bowl.at].prop
      drawBowl(ctx, at.x, at.y, bowl.olives, bowl.at === 'jar' ? 16 : 11)
    }
    drawSupper(g)
    disc(ctx, 764, 322, 6, '#a5492f')
    if (!g.ransacked || g.lampLit) disc(ctx, 764, 320, 3, '#ffd27a')
    if (g.ransacked) {
      // What they left of Zosime's house
      for (const [x, y, a] of [
        [738, 274, 0.4],
        [836, 330, 1.2],
        [812, 354, 2.2],
        [724, 392, 0.9],
        [780, 190, 1.8],
        [852, 172, 0.2],
      ]) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(a)
        box(ctx, { x: -11, y: -4, w: 22, h: 8 }, '#d9cba8', 2)
        box(ctx, { x: 6, y: 5, w: 10, h: 6 }, '#a5492f', 2)
        ctx.restore()
      }
    }
    if (g.wine) {
      disc(ctx, 226, 258, 8, '#a8492e')
      disc(ctx, 226, 258, 5, '#4d1220')
    }
  }

  const drawLine = (p) => {
    const { text } = p.line
    const size = Math.max(19, 17 / camera.scale)
    ctx.font = `${size}px Cardo, Georgia, serif`
    const w = ctx.measureText(text).width + size * 1.1
    const h = size * 1.6
    const left = camera.x + 6
    const right = camera.x + camera.w - w - 6
    const x = Math.max(left, Math.min(right, p.x - w / 2))
    const y = Math.max(camera.y + 6, p.y - 34 - h)
    box(ctx, { x, y, w, h }, '#17242bee', 4)
    ctx.fillStyle = PLASTER
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x + size * 0.55, y + h / 2 + 1)
  }

  const draw = (g) => {
    const ratio = canvas.width / canvas.clientWidth
    const cssW = canvas.clientWidth
    const cssH = canvas.clientHeight
    const scale = Math.max(cssW / WORLD.w, cssH / WORLD.h)
    const w = cssW / scale
    const h = cssH / scale
    const me = g.people.hermias
    camera = {
      scale,
      w,
      h,
      x: Math.max(0, Math.min(WORLD.w - w, me.x - w / 2)),
      y: Math.max(0, Math.min(WORLD.h - h, me.y - h / 2)),
    }
    const s = scale * ratio
    ctx.setTransform(s, 0, 0, s, -camera.x * s, -camera.y * s)
    ctx.drawImage(house, 0, 0, WORLD.w, WORLD.h)
    drawFire(g)
    drawThings(g)
    drawGoat(ctx, g.people.goat)
    const crowd = Object.values(g.people).filter((p) => p.visible && LOOKS[p.id])
    crowd.sort((a, b) => a.y - b.y).forEach((p) => drawPerson(ctx, p, g))
    drawNight(g)
    if (g.busy) {
      ctx.strokeStyle = PLASTER
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(me.x, me.y, 27, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - g.busy.left / g.busy.total))
      ctx.stroke()
    }
    crowd.filter((p) => p.line).forEach(drawLine)
  }

  const toWorld = (event) => {
    const b = canvas.getBoundingClientRect()
    return {
      x: camera.x + (event.clientX - b.left) / camera.scale,
      y: camera.y + (event.clientY - b.top) / camera.scale,
    }
  }

  return { draw, resize, toWorld }
}
