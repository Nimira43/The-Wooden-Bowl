// Three places in Constantinople, 1204. Each is 960 x 600.
import { createGround } from '../geometry.js'

const world = { w: 960, h: 600 }
const r = (x, y, w, h) => ({ x, y, w, h })

const church = {
  world,
  walls: [
    r(100, 40, 760, 16),
    r(100, 40, 16, 470),
    r(844, 40, 16, 200),
    r(844, 320, 16, 190),
    r(100, 494, 330, 16),
    r(530, 494, 330, 16),
  ],
  columns: [r(256, 190, 30, 30), r(256, 340, 30, 30), r(674, 190, 30, 30), r(674, 340, 30, 30)],
  things: {
    candles: r(246, 64, 70, 30),
    casket: r(410, 62, 140, 52),
    shelf: r(596, 60, 100, 32),
    stall: r(636, 556, 120, 26),
  },
  spots: {
    candles: { x: 281, y: 122 },
    casket: { x: 480, y: 140 },
    shelf: { x: 646, y: 120 },
    carver: { x: 696, y: 533 },
    sideDoor: { x: 868, y: 280 },
  },
}

const streets = {
  world,
  walls: [
    r(110, 0, 210, 160),
    r(400, 0, 190, 180),
    r(670, 0, 220, 150),
    r(110, 240, 170, 150),
    r(360, 260, 200, 130),
    r(650, 230, 170, 170),
    r(60, 470, 240, 130),
    r(380, 470, 190, 130),
    r(660, 480, 230, 120),
  ],
  burning: [0, 4, 8],
  // Where the wind carries loose leaves
  fire: { x: 566, y: 325 },
  start: { x: 34, y: 300 },
  patrols: [
    [
      { x: 80, y: 200 },
      { x: 340, y: 200 },
    ],
    [
      { x: 320, y: 430 },
      { x: 320, y: 210 },
    ],
    [
      { x: 620, y: 205 },
      { x: 620, y: 430 },
    ],
    [
      { x: 880, y: 200 },
      { x: 880, y: 430 },
    ],
  ],
}

const harbour = {
  world,
  walls: [r(0, 0, 960, 196), r(0, 540, 320, 60), r(430, 540, 530, 60)],
  crates: [r(60, 420, 80, 60), r(424, 340, 100, 50), r(820, 410, 90, 66)],
  start: { x: 375, y: 575 },
  ships: {
    amalfi: { x: 260, y: 112, sailor: { x: 244, y: 222 }, stand: { x: 280, y: 262 } },
    venice: { x: 690, y: 112, sailor: { x: 674, y: 222 }, stand: { x: 710, y: 262 } },
  },
}

export const MAPS = { church, streets, harbour }

export const GROUNDS = {
  church: createGround({
    world,
    walls: church.walls,
    furniture: [...church.columns, ...Object.values(church.things)],
  }),
  streets: createGround({ world, walls: streets.walls }),
  harbour: createGround({ world, walls: harbour.walls, furniture: harbour.crates }),
}
