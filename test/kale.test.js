import test from 'node:test'
import assert from 'node:assert/strict'
import { createKale } from '../src/kale/episode.js'
import { MAPS } from '../src/kale/maps.js'

const { ships } = MAPS.harbour
const { spots } = MAPS.church

const play = ({
  order = ['candles', 'casket', 'shelf'],
  first = 'amalfi',
  send = 'bowl',
  name = 'bowl',
  frisk = 'bowl',
  dawdle = 0, // seconds to stand about after picking up the bowls
  want = 5, // leaves once she has this many papers
  seed = 5,
  limit = 400,
  finish = true,
} = {}) => {
  const seen = { cuts: null, bubbles: new Set() }
  const g = createKale({ random: () => (seed = (seed * 16807) % 2147483647) / 2147483647 })
  let stood = 0
  const h = g.me
  const goTo = (p, reach = 10) => {
    if (Math.hypot(h.x - p.x, h.y - p.y) < reach) return true
    if (!h.path.length) g.walkTo(p)
    return false
  }
  const done = { candles: () => g.candles, casket: () => g.gold, shelf: () => g.dusted }
  const church = () => {
    const job = order.find((o) => !done[o]())
    if (g.phase === 'alarm')
      return g.hasPapers ? goTo({ x: 930, y: 280 }) : goTo(spots.shelf) && g.act('roll')
    if (job) return goTo(spots[job]) && g.act('chore')
    if (g.bowls.bowlB.at === 'shelf') return goTo(spots.shelf) && g.act('bowl')
    if (g.bowls.bowlA.at !== 'kale') return goTo(spots.carver) && g.act('bowl')
    goTo({ x: 480, y: 420 })
  }
  g.begin()
  for (let t = 0; t < limit && g.phase !== 'card'; t += 1 / 30) {
    g.update(1 / 30)
    for (const p of Object.values(g.people)) if (p.line) seen.bubbles.add(p.line.text)
    if (g.closeup) seen.cuts = g.closeup.cuts
    if (g.busy || g.holdStill || g.lying) continue
    if (g.question) g.act(g.map === 'streets' ? frisk : name)
    else if (g.map === 'church') church()
    else if (g.phase === 'fallen') {
      const bowl = Object.values(g.bowls).find((b) => b.at === 'ground')
      if (bowl) goTo(bowl, 34) && g.act('bowl')
      else if (stood < dawdle) stood += 1 / 30
      else if (g.loose.length && g.papers < want) {
        if (!g.act('roll')) g.walkTo(g.loose[0])
      } else goTo({ x: 940, y: 300 })
    } else if (g.map === 'streets') goTo({ x: 940, y: 300 })
    else if (g.phase === 'harbour') {
      if (!g.sent) goTo(ships[first].stand) && g.act(send)
      else goTo(ships[first === 'amalfi' ? 'venice' : 'amalfi'].stand) && g.act('chore')
    }
  }
  if (finish)
    assert.equal(g.phase, 'card', `stuck in ${g.phase} on ${g.map} at ${h.x | 0},${h.y | 0}`)
  return { g, seen }
}

test('the jobs can be done in any order', () => {
  for (const order of [
    ['candles', 'casket', 'shelf'],
    ['shelf', 'casket', 'candles'],
  ])
    assert.equal(play({ order }).g.outcome.papers, 5)
})

test('each job is explained, she loses track of the bowls, and little else is said', () => {
  const { bubbles, cuts } = play().seen
  assert.deepEqual(cuts, [1, 2])
  for (const words of [
    /bowl copied/,
    /Collect the papers/,
    /Pick up the bowls/,
    /Which one is mine/,
    /other boat/,
  ])
    assert.ok([...bubbles].some((b) => words.test(b)))
  assert.ok(bubbles.size <= 14, [...bubbles].join(' | '))
})

test('either bowl can go on either boat', () => {
  for (const first of ['amalfi', 'venice'])
    for (const send of ['bowl', 'roll']) {
      const { ship, kept } = play({ first, send }).g.outcome
      assert.equal(ship, first === 'amalfi' ? 'venice' : 'amalfi')
      assert.equal(kept, send === 'bowl' ? 'bowlB' : 'bowlA')
    }
})

test('every paper can be saved, even the one she dropped by clinging on', () => {
  for (const seed of [3, 9, 14, 22, 31, 47])
    for (const frisk of ['bowl', 'roll']) {
      assert.equal(play({ seed, frisk }).g.outcome.papers, 5)
      assert.equal(play({ seed, frisk, dawdle: 15 }).g.outcome.papers, 5)
    }
})

test('nothing burns for a good while, and then she loses some', () => {
  const slow = play({ dawdle: 45 }).g.outcome.papers
  assert.ok(slow >= 1 && slow < 5, `${slow} papers`)
  assert.equal(play({ dawdle: 90 }).g.outcome.papers, 1)
})

test('she can leave with some of the papers', () => {
  assert.equal(play({ want: 2 }).g.outcome.papers, 2)
})

test('she cannot leave with none', () => {
  const { g, seen } = play({ want: 0, limit: 120, finish: false })
  assert.equal(g.map, 'streets')
  assert.ok(seen.bubbles.has('Not without the papers!'))
})

test('she can give her name or not', () => {
  assert.equal(play({ name: 'bowl' }).g.outcome.named, true)
  assert.equal(play({ name: 'roll' }).g.outcome.named, false)
})

test('the first bubble waits for the player, then goes in three seconds', () => {
  const g = createKale()
  const run = (seconds, input) => {
    for (let t = 0; t < seconds; t += 1 / 30) g.update(1 / 30, input)
  }
  const said = () => g.people.priest.line?.text
  g.begin()
  run(20)
  assert.match(said(), /army/)
  run(0.1, { x: 1, y: 0, run: false })
  run(2.5)
  assert.match(said(), /army/)
  run(0.8)
  assert.equal(said(), undefined)
  run(30)
  assert.equal(said(), undefined)
})
