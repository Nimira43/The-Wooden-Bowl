// The map. World size is 960 x 600. Two houses, a yard, and the street.
export const WORLD = { w: 960, h: 600 }

const r = (x, y, w, h) => ({ x, y, w, h })

export const WALLS = [
  // Hermias's house and yard
  r(50, 60, 560, 14),
  r(50, 60, 14, 384),
  r(50, 430, 170, 14),
  r(280, 430, 330, 14),
  r(440, 60, 14, 180),
  r(440, 304, 14, 140),
  r(596, 60, 14, 384),
  // Zosime's house
  r(690, 60, 220, 14),
  r(690, 60, 14, 384),
  r(896, 60, 14, 384),
  r(690, 430, 80, 14),
  r(832, 430, 78, 14),
  r(690, 240, 74, 14),
  r(826, 240, 84, 14),
]

export const FURNITURE = {
  bed: r(72, 82, 122, 62),
  shelf: r(232, 74, 130, 22),
  hearth: r(64, 214, 44, 72),
  basket: r(68, 300, 36, 34),
  table: r(205, 238, 108, 58),
  jar: r(392, 372, 36, 36),
  woodpile: r(478, 80, 96, 30),
  trough: r(540, 384, 46, 26),
  zBed: r(712, 82, 60, 96),
  zChest: r(830, 84, 54, 34),
  zTable: r(730, 300, 64, 44),
  zJar: r(856, 384, 30, 30),
}

// Every hiding place has a natural danger, and an ordinary chore that prevents it.
// `odd` is how strange the bowl looks there (0 is invisible).
export const SPOTS = {
  bed: {
    remark: 'The bed.',
    stand: { x: 134, y: 166 },
    prop: { x: 134, y: 112 },
    bowl: { put: 'Hide the bowl in the bed', odd: 1 },
    roll: { put: 'Push the roll under the mattress' },
  },
  shelf: {
    remark: 'That shelf.',
    stand: { x: 297, y: 118 },
    prop: { x: 262, y: 85 },
    bowl: { put: 'Put the bowl on the shelf', odd: 0 },
    roll: { put: 'Slide the roll behind the jugs' },
  },
  hearth: {
    remark: 'The kindling.',
    stand: { x: 128, y: 300 },
    prop: { x: 86, y: 317 },
    bowl: { put: 'Put the bowl in with the kindling', odd: 1 },
    roll: { put: 'Put the roll in with the kindling' },
  },
  table: {
    remark: 'The table.',
    stand: { x: 259, y: 320 },
    prop: { x: 250, y: 264 },
    bowl: { put: 'Put the bowl on the table', odd: 0 },
    roll: { put: 'Leave the roll on the table' },
  },
  jar: {
    remark: 'That jar.',
    stand: { x: 372, y: 384 },
    prop: { x: 410, y: 390 },
    bowl: { put: 'Set the bowl on the jar, as a lid', odd: 0 },
    roll: { put: 'Push the roll down among the olives' },
  },
  woodpile: {
    remark: 'The woodpile.',
    stand: { x: 526, y: 130 },
    prop: { x: 526, y: 96 },
    bowl: { put: 'Hide the bowl behind the wood', odd: 1 },
    roll: { put: 'Push the roll behind the wood' },
  },
  trough: {
    remark: 'The trough.',
    stand: { x: 522, y: 398 },
    prop: { x: 563, y: 397 },
    bowl: { put: "Use the bowl as the goat's dish", odd: 0 },
    roll: null,
  },
}

// Places the soldier looks, in order.
export const ROUTE = ['bed', 'shelf', 'hearth', 'jar', 'woodpile']

export const PLACES = {
  hermias: { x: 340, y: 330 },
  child: { x: 180, y: 370 },
  goat: { x: 520, y: 260 },
  zosimeHome: { x: 800, y: 370 },
  zosimeOutside: { x: 800, y: 470 },
  doorOutside: { x: 250, y: 472 },
  doorInside: { x: 250, y: 402 },
  streetEnd: { x: 1010, y: 530 },
  clerk: { x: 345, y: 268 },
  zosimeLamp: { x: 764, y: 362 },
  supper: { x: 334, y: 262 },
  zosimeDoor: { x: 800, y: 440 },
  lie: { x: 134, y: 116 },
}

export const NEXT_DOOR_STOPS = [
  { x: 800, y: 380 },
  { x: 762, y: 362 },
  { x: 838, y: 372 },
  { x: 796, y: 200 },
  { x: 850, y: 140 },
  { x: 792, y: 130 },
]
