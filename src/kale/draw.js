// Constantinople, painted like an icon: gold ground, flat colour, dark outlines,
// and no shadows, because in an icon the light comes from everywhere.
import { aim, drawLine, toWorld } from '../camera.js'
import { MAPS } from './maps.js'
import { CITY } from './episode.js'

const TAU = Math.PI * 2
const LINE = '#2b1710'
const GOLD = '#d9a93c'
const PALE = '#f1d98f'
const IVORY = '#f0e4c6'
const CRIMSON = '#98262a'
const LAPIS = '#274a86'
const GREEN = '#4a6246'

const box = (c, { x, y, w, h }, fill, { r = 0, line = 2 } = {}) => {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = fill
  c.fill()
  if (line) {
    c.strokeStyle = LINE
    c.lineWidth = line
    c.stroke()
  }
}
const disc = (c, x, y, r, fill, line = 0) => {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = fill
  c.fill()
  if (line) {
    c.strokeStyle = LINE
    c.lineWidth = line
    c.stroke()
  }
}
const shape = (c, points, fill, line = 2) => {
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fillStyle = fill
  c.fill()
  if (line) {
    c.strokeStyle = LINE
    c.lineWidth = line
    c.stroke()
  }
}

// Squares of gold leaf, no two quite alike
const goldGround = (c) => {
  let n = 11
  c.fillStyle = GOLD
  c.fillRect(0, 0, 960, 600)
  const leaf = ['#dcae42', '#d6a438', '#e0b54c', '#d39f33']
  for (let y = 0; y < 600; y += 40) {
    for (let x = 0; x < 960; x += 40) {
      n = (n * 16807) % 2147483647
      c.fillStyle = leaf[n % 4]
      c.fillRect(x, y, 39.4, 39.4)
    }
  }
}

const cross = (c, x, y, s, fill) => {
  c.fillStyle = fill
  c.fillRect(x - s * 0.16, y - s, s * 0.32, s * 2)
  c.fillRect(x - s * 0.66, y - s * 0.42, s * 1.32, s * 0.32)
}

const paintChurch = (c) => {
  goldGround(c)
  c.fillStyle = '#c9b48a'
  c.fillRect(116, 56, 728, 438)
  // Cut marble: rounds inside squares
  for (let y = 56; y < 494; y += 73) {
    for (let x = 116; x < 840; x += 72.8) {
      const odd = (Math.round((x - 116) / 72.8) + Math.round((y - 56) / 73)) % 2
      c.fillStyle = odd ? '#6f8668' : '#a9544a'
      c.fillRect(x + 4, y + 4, 65, 65)
      disc(c, x + 36.4, y + 36.5, 24, odd ? '#dccba3' : '#e6d8b4')
      disc(c, x + 36.4, y + 36.5, 13, odd ? '#a9544a' : '#6f8668')
    }
  }
  c.fillStyle = '#7c2a2c'
  c.fillRect(446, 114, 68, 380)
  c.fillStyle = GOLD
  c.fillRect(451, 114, 3, 380)
  c.fillRect(506, 114, 3, 380)
  const { walls, columns, things } = MAPS.church
  for (const w of walls) box(c, w, IVORY)
  for (const p of columns) {
    box(c, p, IVORY)
    disc(c, p.x + 15, p.y + 15, 11, '#b9c3b4', 2)
  }
  box(c, things.candles, '#8a5a33')
  // The gold everybody comes for
  box(c, things.casket, PALE, { r: 4, line: 3 })
  box(c, { x: 420, y: 70, w: 120, h: 34 }, GOLD, { r: 3 })
  for (let i = 0; i < 5; i++)
    disc(c, 436 + i * 22, 87, 6, [CRIMSON, LAPIS, GREEN, LAPIS, CRIMSON][i], 1.5)
  // and the shelf beside it
  box(c, things.shelf, '#8a5a33')
  box(c, { x: 604, y: 66, w: 34, h: 20 }, '#a9794a')
  box(c, things.stall, '#8a5a33')
  for (let i = 0; i < 4; i++) box(c, { x: 646 + i * 13, y: 562, w: 8, h: 13 }, IVORY, { line: 1.3 })
}

const ROOFS = [
  '#b1563c',
  '#c4704c',
  '#7f8f7a',
  '#b1563c',
  '#a84a38',
  '#c4704c',
  '#b1563c',
  '#7f8f7a',
  '#a84a38',
]
// The way out is the way to the water, so that is what you see
const paintDocks = (c) => {
  box(c, { x: 926, y: -10, w: 50, h: 620 }, '#3f6f93', { line: 3 })
  for (const y of [200, 300, 430]) {
    box(c, { x: 918, y: y - 20, w: 60, h: 40 }, '#a5714a', { line: 2.5 })
    for (const x of [932, 946]) box(c, { x, y: y - 18, w: 1, h: 36 }, LINE, { line: 0.8 })
  }
}

const paintStreets = (c) => {
  goldGround(c)
  paintDocks(c)
  MAPS.streets.walls.forEach((w, i) => {
    box(c, w, IVORY, { line: 3 })
    const inner = { x: w.x + 9, y: w.y + 9, w: w.w - 18, h: w.h - 18 }
    box(c, inner, ROOFS[i])
    c.strokeStyle = '#2b171044'
    c.lineWidth = 1.5
    for (let y = inner.y + 11; y < inner.y + inner.h; y += 11) {
      c.beginPath()
      c.moveTo(inner.x, y)
      c.lineTo(inner.x + inner.w, y)
      c.stroke()
    }
    if ([1, 5, 7].includes(i)) {
      const x = w.x + w.w / 2
      const y = w.y + w.h / 2
      disc(c, x, y, 42, LAPIS, 3)
      disc(c, x, y, 30, '#3a63a6')
      cross(c, x, y, 13, PALE)
    }
  })
}

const ship = (c, x, y, sail, gold) => {
  c.beginPath()
  c.moveTo(x - 118, y)
  c.quadraticCurveTo(x - 90, y - 46, x, y - 46)
  c.quadraticCurveTo(x + 86, y - 46, x + 126, y)
  c.quadraticCurveTo(x + 86, y + 46, x, y + 46)
  c.quadraticCurveTo(x - 90, y + 46, x - 118, y)
  c.fillStyle = '#7a4a2a'
  c.fill()
  c.strokeStyle = LINE
  c.lineWidth = 3
  c.stroke()
  c.strokeStyle = '#a9794a'
  c.lineWidth = 2
  for (let i = -3; i < 4; i++) {
    c.beginPath()
    c.moveTo(x - 88, y + i * 10)
    c.lineTo(x + 92, y + i * 10)
    c.stroke()
  }
  box(c, { x: x - 22, y: y - 64, w: 20, h: 128 }, sail, { r: 9 })
  c.fillStyle = PALE
  c.fillRect(x - 15, y - 58, 3, 116)
  if (gold)
    for (let i = 0; i < 9; i++)
      box(c, { x: x + 22 + (i % 3) * 18, y: y - 26 + Math.floor(i / 3) * 18, w: 15, h: 15 }, PALE, {
        line: 1.5,
      })
}

const paintHarbour = (c) => {
  goldGround(c)
  c.fillStyle = '#3f6f8f'
  c.fillRect(0, 0, 960, 190)
  c.strokeStyle = '#7fa9bd'
  c.lineWidth = 2
  for (let y = 14; y < 186; y += 17) {
    for (let x = (y % 34) - 20; x < 960; x += 46) {
      c.beginPath()
      c.arc(x, y, 12, Math.PI * 1.15, Math.PI * 1.85)
      c.stroke()
    }
  }
  box(c, { x: -4, y: 186, w: 968, h: 13 }, IVORY)
  const { walls, crates } = MAPS.harbour
  for (const w of walls.slice(1)) {
    box(c, w, IVORY, { line: 3 })
    box(c, { x: w.x + 9, y: w.y + 9, w: w.w - 18, h: w.h }, '#b1563c')
  }
  for (const k of crates) {
    box(c, k, '#8a5a33')
    c.beginPath()
    c.moveTo(k.x, k.y)
    c.lineTo(k.x + k.w, k.y + k.h)
    c.moveTo(k.x + k.w, k.y)
    c.lineTo(k.x, k.y + k.h)
    c.stroke()
  }
}

const LOOKS = {
  kale: { robe: LAPIS, trim: '#7fa1d6', hair: IVORY },
  priest: { robe: '#3a2a2a', trim: GOLD, hair: '#e8e3d8' },
  carver: { robe: '#8f6a3a', trim: '#c99a5c', hair: '#4b3524' },
  woman: { robe: '#7d3b5c', trim: '#c388a4', hair: '#7d3b5c' },
  man: { robe: GREEN, trim: '#8da887', hair: '#3a281d' },
  old: { robe: '#8b7f6a', trim: '#c5b99f', hair: '#e8e3d8' },
  amalfi: { robe: '#35608f', trim: '#a9c3df', hair: '#3a281d' },
  venice: { robe: CRIMSON, trim: '#d98b80', hair: '#5b4030' },
  notary: { robe: '#54303a', trim: '#b9838f', hair: '#2f2320', tablet: true },
  soldier: { robe: '#eeeae0', trim: '#8d959b', hair: '#a7afb4', cross: true },
}
const CROWD = [
  ['#a5562f', '#dd9a72'],
  ['#4a6246', '#93ad8c'],
  ['#7d3b5c', '#c388a4'],
  ['#8b7f6a', '#c5b99f'],
  ['#35608f', '#a9c3df'],
]
const lookOf = (id) => {
  if (id.startsWith('soldier')) return LOOKS.soldier
  if (id.startsWith('runner')) {
    const [robe, trim] = CROWD[Number(id.slice(6)) % CROWD.length]
    return { robe, trim, hair: '#3a281d' }
  }
  return LOOKS[id] ?? LOOKS.man
}

const bowl = (c, x, y, r) => {
  disc(c, x, y, r, '#94643a', 2)
  disc(c, x, y, r * 0.68, '#65421f')
}

const leafShape = (c, x, y, spin) => {
  c.save()
  c.translate(x, y)
  c.rotate(spin)
  box(c, { x: -8, y: -10, w: 16, h: 20 }, IVORY, { line: 1.6 })
  c.strokeStyle = '#7a5a3a'
  c.lineWidth = 1.2
  for (let i = -6; i < 8; i += 4) {
    c.beginPath()
    c.moveTo(-5, i)
    c.lineTo(5, i)
    c.stroke()
  }
  c.restore()
}

const person = (c, p, g) => {
  const look = lookOf(p.id)
  const lying = p === g.me && g.lying
  const swing = p.moving ? Math.sin(p.stride / 9) : 0
  c.save()
  c.translate(p.x, p.y)
  c.rotate(p.dir)
  if (lying) c.scale(1.5, 0.9)
  disc(c, 5 * swing + 2, -7, 5, '#5b3a28', 1.4)
  disc(c, -5 * swing + 2, 7, 5, '#5b3a28', 1.4)
  if (p === g.me) {
    if (g.bowls.bowlA.at === 'kale') bowl(c, 2, 20, 9)
    if (g.bowls.bowlB.at === 'kale') bowl(c, 2, -20, 9)
  }
  c.beginPath()
  c.ellipse(0, 0, 12, 18, 0, 0, TAU)
  c.fillStyle = look.robe
  c.fill()
  c.strokeStyle = LINE
  c.lineWidth = 2.2
  c.stroke()
  // Folds, drawn as an icon painter would
  c.strokeStyle = look.trim
  c.lineWidth = 1.8
  for (const y of [-11, -6, 6, 11]) {
    c.beginPath()
    c.moveTo(-7, y)
    c.lineTo(6, y * 0.72)
    c.stroke()
  }
  if (look.cross) cross(c, -6, 0, 7, CRIMSON)
  disc(c, 12, -9, 3.8, '#c08a5e', 1.4)
  disc(c, 12, 9, 3.8, '#c08a5e', 1.4)
  disc(c, 8, 0, 4, '#c08a5e', 1.4)
  disc(c, 2, 0, 9, look.hair, 2)
  if (look.tablet) box(c, { x: 13, y: -7, w: 9, h: 14 }, IVORY, { line: 1.4 })
  if (p === g.me && g.hasPapers && g.papers > 0 && !g.lying && g.phase !== 'church')
    box(c, { x: 12, y: -5, w: 7, h: 11 }, IVORY, { line: 1.4 })
  if (p.load) box(c, { x: 12, y: -9, w: 16, h: 18 }, PALE, { line: 1.8 })
  c.restore()
}

const rider = (c, p) => {
  c.save()
  c.translate(p.x, p.y)
  c.rotate(p.dir)
  for (const [x, y] of [
    [24, -11],
    [24, 11],
    [-22, -11],
    [-22, 11],
  ])
    disc(c, x + Math.sin(p.stride / 14 + x) * 9, y, 5, '#3a2418', 1.4)
  c.beginPath()
  c.ellipse(0, 0, 36, 14, 0, 0, TAU)
  c.fillStyle = '#6d3d24'
  c.fill()
  c.strokeStyle = LINE
  c.lineWidth = 2.4
  c.stroke()
  shape(
    c,
    [
      [30, -7],
      [52, -5],
      [56, 0],
      [52, 5],
      [30, 7],
    ],
    '#6d3d24',
  )
  disc(c, -2, 0, 12, '#eeeae0', 2.2)
  cross(c, -4, 0, 8, CRIMSON)
  disc(c, 2, 0, 7.5, '#a7afb4', 2)
  c.restore()
}

// Tongues of flame, all alike, as they always are in paintings of hell
const flames = (c, w, time) => {
  for (let i = 0; i < w.w / 34; i++) {
    for (let j = 0; j < w.h / 46; j++) {
      const x = w.x + 20 + i * 34 + (j % 2) * 12
      const y = w.y + 40 + j * 46
      if (x > w.x + w.w - 16 || y > w.y + w.h - 4) continue
      const h = 27 + Math.sin(time * 5 + i * 1.7 + j) * 7
      const lean = Math.sin(time * 3 + i) * 5
      for (const [s, fill] of [
        [1, CRIMSON],
        [0.66, '#d8541f'],
        [0.34, '#f3c251'],
      ]) {
        c.beginPath()
        c.moveTo(x - 11 * s, y)
        c.quadraticCurveTo(x - 13 * s, y - h * s * 0.6, x + lean * s, y - h * s)
        c.quadraticCurveTo(x + 13 * s, y - h * s * 0.5, x + 11 * s, y)
        c.closePath()
        c.fillStyle = fill
        c.fill()
        if (s === 1) {
          c.strokeStyle = LINE
          c.lineWidth = 1.6
          c.stroke()
        }
      }
    }
  }
}

// Both rims, side by side
const closeUp = (c, camera, { cuts, left }, me) => {
  const r = Math.min(84, camera.w * 0.2)
  const w = r * 5
  const h = r * 2.5
  c.save()
  c.globalAlpha = Math.max(0, Math.min(1, left * 2, (4.5 - left) * 3))
  const x0 = camera.x + (camera.w - w) / 2
  // Kept clear of her and what she is saying
  const low = me.y - camera.y < camera.h / 2
  const y0 = low ? camera.y + camera.h - h - 14 : camera.y + 14
  box(c, { x: x0, y: y0, w, h }, '#2b1710f2', { r: 8, line: 0 })
  cuts.forEach((n, i) => {
    const x = x0 + w * (0.27 + i * 0.46)
    const y = y0 + h * 0.5
    disc(c, x, y, r, '#a5714a')
    c.strokeStyle = '#7b4f2a'
    c.lineWidth = 1.5
    for (const ring of [0.95, 0.88]) {
      c.beginPath()
      c.arc(x, y, r * ring, 0, TAU)
      c.stroke()
    }
    disc(c, x, y, r * 0.76, '#6b4522')
    disc(c, x, y, r * 0.6, '#5a3819')
    c.strokeStyle = '#160a05'
    c.lineCap = 'round'
    c.lineWidth = r * 0.085
    for (const a of n === 1 ? [-1.57] : [-1.72, -1.42]) {
      c.beginPath()
      c.moveTo(x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2))
      c.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72)
      c.stroke()
    }
  })
  c.restore()
}

export const createKaleView = (canvas) => {
  const ctx = canvas.getContext('2d')
  const painted = {}
  const PAINT = { church: paintChurch, streets: paintStreets, harbour: paintHarbour }
  const ground = (map) => {
    if (!painted[map]) {
      const layer = document.createElement('canvas')
      layer.width = 1920
      layer.height = 1200
      const c = layer.getContext('2d')
      c.scale(2, 2)
      PAINT[map](c)
      painted[map] = layer
    }
    return painted[map]
  }
  let camera = { x: 0, y: 0, w: 960, h: 600, scale: 1 }

  const churchThings = (g) => {
    for (let i = 0; i < 5; i++) {
      const x = 257 + i * 12
      box(ctx, { x: x - 2, y: 72, w: 5, h: 14 }, IVORY, { line: 1.2 })
      if (g.candles) {
        const f = Math.sin(g.time * 8 + i) * 1.2
        disc(ctx, x + 0.5, 68, 4.4 + f * 0.3, '#f3c251', 1.2)
      }
    }
    if (g.looted) {
      box(ctx, MAPS.church.things.casket, '#6b3a2a', { r: 4, line: 3 })
      box(ctx, { x: 420, y: 70, w: 120, h: 34 }, '#3c221b', { r: 3 })
    } else cross(ctx, 480, 60, 15, PALE)
    if (g.bowls.bowlB.at === 'shelf') bowl(ctx, 662, 76, 11)
    if (g.bowls.bowlB.at === 'carver') bowl(ctx, 716, 568, 10)
    if (!g.hasPapers) box(ctx, { x: 612, y: 70, w: 18, h: 12 }, IVORY, { line: 1.3 })
  }

  const harbourThings = (g) => {
    const { ships } = MAPS.harbour
    for (const name of ['amalfi', 'venice']) {
      const { x, y } = ships[name]
      const away = g.aboard === name ? Math.max(0, g.sail - 0.6) : 0
      if (!away) box(ctx, { x: x + 4, y: 150, w: 34, h: 58 }, '#a9794a')
      ctx.save()
      ctx.translate(-away * away * 6, -away * 9)
      ship(ctx, x, y, name === 'amalfi' ? LAPIS : CRIMSON, name === 'venice')
      if (g.sent?.ship === name) bowl(ctx, x - 52, y + 8, 10)
      if (g.aboard === name && g.me.onDeck) person(ctx, g.me, g)
      ctx.restore()
      // Where it is going, lettered on the quay
      ctx.font = '700 23px Cardo, Georgia, serif'
      ctx.textBaseline = 'alphabetic'
      ctx.fillStyle = LINE
      ctx.fillText(CITY[name].toUpperCase(), x + 50, 238)
    }
  }

  const draw = (g) => {
    camera = aim(ctx, { w: 960, h: 600 }, g.me)
    ctx.drawImage(ground(g.map), 0, 0, 960, 600)
    if (g.map === 'church') churchThings(g)
    if (g.map === 'streets') {
      for (const i of MAPS.streets.burning) flames(ctx, MAPS.streets.walls[i], g.time)
      for (const id of ['bowlA', 'bowlB'])
        if (g.bowls[id].at === 'ground') bowl(ctx, g.bowls[id].x, g.bowls[id].y, 11)
      for (const l of g.loose)
        leafShape(ctx, l.x, l.y + Math.sin(l.spin * 2.4) * 3, Math.sin(l.spin) * 0.7)
    }
    if (g.map === 'harbour') harbourThings(g)
    const crowd = Object.values(g.people)
      .filter((p) => p.visible && p.id !== 'rider' && !p.onDeck)
      .sort((a, b) => a.y - b.y)
    crowd.forEach((p) => person(ctx, p, g))
    if (g.people.rider) rider(ctx, g.people.rider)
    if (g.busy) {
      ctx.strokeStyle = LINE
      ctx.lineWidth = 4
      ctx.beginPath()
      const done = 1 - g.busy.left / g.busy.total
      ctx.arc(g.me.x, g.me.y, 30, -Math.PI / 2, -Math.PI / 2 + TAU * done)
      ctx.stroke()
    }
    crowd
      .filter((p) => p.line)
      .forEach((p) => drawLine(ctx, camera, p, { plate: '#2b1710f2', ink: '#f6e6b8' }))
    if (g.closeup) closeUp(ctx, camera, g.closeup, g.me)
    if (g.curtain > 0) {
      ctx.fillStyle = `rgba(20,10,8,${g.curtain})`
      ctx.fillRect(camera.x, camera.y, camera.w, camera.h)
    }
  }

  return { draw, toWorld: (event) => toWorld(canvas, camera, event) }
}
