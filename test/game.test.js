import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../src/game.js'
import { SPOTS } from '../src/house.js'

// A tireless player: walks to each place in turn and does what it is told.
const play = (jobs, { answer = 'bowl', during = null } = {}) => {
  let seed = 7
  const events = []
  const g = createGame({
    random: () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    onEvent: (name) => events.push(name),
  })
  g.begin()
  const todo = [...jobs]
  let target = null
  let peak = 0
  for (let t = 0; t < 500 && g.phase !== 'card'; t += 1 / 30) {
    g.update(1 / 30)
    peak = Math.max(peak, g.notice)
    if (g.phase === 'evening' && g.bowl.at === 'zosime' && !g.people.hermias.path.length)
      g.walkTo({ x: 250, y: 400 })
    if (g.question) g.act(answer)
    if (g.phase === 'prepare' && !g.busy && todo.length) {
      const [spot, key] = todo[0]
      const h = g.people.hermias
      const s = SPOTS[spot].stand
      if (Math.hypot(h.x - s.x, h.y - s.y) < 12) {
        assert.ok(g.act(key), `could not do ${key} at ${spot}`)
        todo.shift()
        target = null
      } else if (target !== spot || !h.path.length) {
        target = spot
        g.walkTo(s)
      }
    }
    if (g.phase === 'search') during?.(g)
    if (g.phase === 'after' && !g.sitting && !g.ending) {
      if (g.actions().chore?.label === 'Sit down') g.act('chore')
      else if (!g.people.hermias.path.length) g.walkTo(SPOTS.table.stand)
    }
  }
  assert.equal(g.phase, 'card', 'the evening should always reach the card')
  assert.equal(todo.length, 0, 'there should be time to do it all')
  return { g, events, peak }
}

const sit = (g) => {
  if (!g.sitting && !g.question && !g.busy && g.actions().chore?.label === 'Sit down')
    g.act('chore')
}

test('a roll left on the table is found, and part of it survives', () => {
  const { g } = play([
    ['table', 'roll'],
    ['shelf', 'bowl'],
  ])
  assert.equal(g.outcome.found, true)
  assert.equal(g.outcome.whole, 0.35)
})

test('under the mattress is the first place they look', () => {
  const { g } = play([
    ['bed', 'roll'],
    ['table', 'bowl'],
  ])
  assert.equal(g.outcome.found, true)
})

test('a child asleep in the bed protects it', () => {
  const { g } = play([
    ['bed', 'roll'],
    ['bed', 'chore'],
    ['table', 'bowl'],
  ])
  assert.equal(g.outcome.found, false)
  assert.equal(g.outcome.whole, 1)
})

test('the bowl as a lid protects the jar', () => {
  const { g } = play([
    ['jar', 'roll'],
    ['jar', 'bowl'],
    ['bed', 'chore'],
    ['table', 'chore'],
  ])
  assert.equal(g.outcome.whole, 1)
})

test('olives on the table protect the jar too', () => {
  const { g } = play([
    ['jar', 'roll'],
    ['jar', 'chore'],
    ['table', 'bowl'],
    ['bed', 'chore'],
  ])
  assert.equal(g.offered, true)
  assert.equal(g.outcome.whole, 1)
})

test('a cold hearth costs part of the roll', () => {
  const { g } = play([
    ['hearth', 'roll'],
    ['bed', 'chore'],
    ['table', 'bowl'],
    ['table', 'chore'],
  ])
  assert.equal(g.outcome.whole, 0.6)
})

test('a hungry goat costs part of the roll, a fed one does not', () => {
  const hungry = play([
    ['woodpile', 'roll'],
    ['table', 'bowl'],
    ['table', 'chore'],
  ])
  assert.equal(hungry.g.outcome.whole, 0.7)
  const fed = play([
    ['woodpile', 'roll'],
    ['trough', 'chore'],
    ['table', 'bowl'],
    ['table', 'chore'],
  ])
  assert.equal(fed.g.outcome.whole, 1)
})

test('wine set out protects the shelf', () => {
  const { g } = play([
    ['shelf', 'roll'],
    ['shelf', 'chore'],
    ['table', 'bowl'],
    ['bed', 'chore'],
  ])
  assert.equal(g.outcome.whole, 1)
})

test('carrying the roll when they come in is noticed at once', () => {
  const { g } = play([['table', 'bowl']])
  assert.equal(g.outcome.found, true)
})

test('her name is only remembered if you give it', () => {
  const jobs = [
    ['bed', 'roll'],
    ['bed', 'chore'],
    ['table', 'bowl'],
    ['table', 'chore'],
  ]
  assert.equal(play(jobs).g.outcome.named, true)
  assert.equal(play(jobs, { answer: 'roll' }).g.outcome.named, false)
  assert.equal(play(jobs, { answer: 'nothing' }).g.answer, 'silent')
})

test('standing over the hiding place gives it away', () => {
  const hoverer = play([
    ['shelf', 'chore'],
    ['table', 'bowl'],
    ['bed', 'chore'],
    ['shelf', 'roll'],
  ])
  const sitter = play(
    [
      ['shelf', 'chore'],
      ['shelf', 'roll'],
      ['bed', 'chore'],
      ['table', 'bowl'],
    ],
    {
      during: sit,
    },
  )
  assert.ok(hoverer.peak > sitter.peak + 25, `${hoverer.peak} against ${sitter.peak}`)
  assert.equal(sitter.g.outcome.whole, 1)
})

test('the bowl always survives', () => {
  for (const spot of ['bed', 'hearth', 'woodpile']) {
    const { g } = play([
      [spot, 'bowl'],
      ['shelf', 'chore'],
      ['shelf', 'roll'],
      ['table', 'chore'],
    ])
    assert.equal(g.bowl.at, 'floor')
  }
})

test('doing the evening chores brings the knock sooner', () => {
  const g = createGame()
  g.begin()
  const jobs = ['table', 'trough', 'hearth']
  while (g.phase === 'home') {
    g.update(1 / 30)
    if (!jobs.length || g.busy) continue
    const h = g.people.hermias
    const s = SPOTS[jobs[0]].stand
    if (Math.hypot(h.x - s.x, h.y - s.y) < 12) {
      assert.ok(g.act('chore'))
      jobs.shift()
    } else if (!h.path.length) g.walkTo(s)
  }
  assert.equal(jobs.length, 0)
  assert.ok(g.time < 45, `the knock came at ${g.time}`)
})

test('people look at the thing that gave you away', () => {
  const seen = new Set()
  play(
    [
      ['shelf', 'chore'],
      ['table', 'bowl'],
      ['bed', 'chore'],
      ['shelf', 'roll'],
    ],
    {
      during: (g) => {
        if (Math.hypot(g.people.clerk.x - 297, g.people.clerk.y - 118) < 60) seen.add('went to see')
        for (const id of ['clerk', 'soldier'])
          for (const { at } of g.people[id].gaze) if (at === SPOTS.shelf.prop) seen.add(id)
      },
    },
  )
  assert.ok(seen.has('clerk') || seen.has('soldier'))
  assert.ok(seen.has('went to see'))
})

test('you can go next door afterwards, light the lamp, and Kalliope asks', () => {
  let asked = false
  const g = createGame()
  g.begin()
  for (let t = 0; t < 500 && g.phase !== 'card'; t += 1 / 30) {
    g.update(1 / 30)
    const h = g.people.hermias
    if (g.phase === 'evening' && g.bowl.at === 'zosime' && !h.path.length)
      g.walkTo({ x: 250, y: 400 })
    if (g.phase === 'after' && !g.ending && !h.path.length) {
      if (!g.asked) g.walkTo({ x: 800, y: 470 })
      else if (!g.lampLit && !g.busy && !g.act('chore')) g.walkTo({ x: 764, y: 362 })
      else if (!g.lampLit) continue
      else if (g.actions().chore) g.act('chore')
      else g.walkTo(SPOTS.table.stand)
    }
    asked ||= g.asked && !g.ending
  }
  assert.ok(asked)
  assert.equal(g.outcome.lamp, true)
  assert.equal(g.phase, 'card')
})
