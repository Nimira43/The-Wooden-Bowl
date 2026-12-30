// Kale, 1204. The rules only: no drawing, sound or browser code.
//
// Three screens, and one speech bubble to start each new job. Nothing else explains.
import { dist } from '../geometry.js'
import { arrived, createPerson, say, steer, updatePerson, walkTo } from '../person.js'
import { createScript } from '../script.js'
import { GROUNDS, MAPS } from './maps.js'

export const TUNE = {
  walk: 122,
  run: 200,
  firstBurns: 30, // seconds after she has both bowls
  thenEvery: 6,
}

const PAPERS = 5
export const CITY = { amalfi: 'Amalfi', venice: 'Venice' }
export const NICKS = { bowlA: 'one nick', bowlB: 'two nicks' }

export const createKale = ({ random = Math.random, onEvent = () => {} } = {}) => {
  const script = createScript()
  const { act, line, until, wait, walk } = script
  const emit = (name, data) => onEvent(name, data)

  const kale = createPerson('kale', { x: 380, y: 260 }, { speed: TUNE.walk })
  const g = {
    id: 'kale',
    phase: 'title', // church, alarm, streets, fallen, harbour, aboard, card
    map: 'church',
    time: 0,
    notice: 0,
    people: { kale },
    me: kale,
    bowls: { bowlA: { at: 'nowhere' }, bowlB: { at: 'shelf' } },
    papers: PAPERS,
    hasPapers: false,
    loose: [], // papers on the wind
    candles: false,
    gold: false,
    dusted: false,
    busy: null,
    lying: false,
    curtain: 1, // 1 is dark
    closeup: null, // { cuts: [1, 2], left }
    question: false, // somebody is waiting for an answer
    stopped: false, // a soldier has her
    named: true,
    sent: null, // { bowl, ship }
    aboard: null,
    sail: 0,
    outcome: null,
  }

  const setPhase = (phase) => {
    g.phase = phase
    emit('phase', phase)
  }
  // One instruction at a time, from somebody who would say it. It stays, or
  // comes back after a rest, until it has been done.
  let hint = null
  const tell = (who, text, done, rest = 0) => {
    hint = { who, text, done, rest, wait: 0 }
  }
  // The first bubble goes away once the player has got going
  const settle = (input) => {
    if (!hint?.brief || !hint.shown) return
    if (!input.x && !input.y && !kale.path.length && !g.busy) return
    hint.who.line.left = 3
    hint = null
  }
  const remind = (dt) => {
    if (!hint) return
    const { who, text, done, rest } = hint
    if (done()) {
      if (who.line?.text === text) who.line = null
      hint = null
    } else if (!who.line && !g.lying && !g.holdStill && (hint.wait -= dt) <= 0) {
      say(who, text, rest ? 7 : 1e6)
      hint.wait = rest
      hint.shown = true
    }
  }
  const near = (p, reach = 50) => dist(kale, p) < reach
  const holding = (id) => g.bowls[id].at === 'kale'
  const both = () => holding('bowlA') && holding('bowlB')

  const cast = (map, people) => {
    hint = null
    g.map = map
    kale.ground = GROUNDS[map]
    kale.path = []
    kale.gaze = []
    kale.lookAt = null
    kale.line = null
    g.people = { kale }
    for (const [id, at, extra] of people) {
      g.people[id] = createPerson(id, at, { ground: GROUNDS[map], ...extra })
    }
  }

  let dim = 0
  const curtain = (to) => ({
    run: () => {
      dim = to
    },
    until: () => g.curtain === to,
  })

  const chore = (label, seconds, run) => ({
    label,
    run: () => {
      kale.path = []
      g.busy = { left: seconds, total: seconds, run }
    },
  })

  // --- The church -----------------------------------------------------------

  const church = () => {
    cast('church', [
      ['priest', { x: 480, y: 262 }, { speed: 58 }],
      ['carver', { x: 696, y: 590 }, { dir: -Math.PI / 2 }],
      ['woman', { x: 330, y: 300 }, { dir: -Math.PI / 2 }],
      ['man', { x: 590, y: 300 }, { dir: -Math.PI / 2 }],
      ['old', { x: 480, y: 410 }, { dir: -Math.PI / 2, speed: 60 }],
    ])
    Object.assign(kale, { x: 400, y: 290 })
    const { priest, carver, woman, man, old } = g.people
    setPhase('church')
    script.play([
      curtain(0),
      wait(0.6),
      act(() => {
        priest.lookAt = kale
        tell(
          priest,
          'There is an army at the wall, Kale.\nPolish the candles, gold and old bowl.\nThen get the bowl copied, outside.',
          () => g.ordered,
        )
        hint.brief = true
      }),
      until(() => g.ordered),
      act(() => {
        kale.lookAt = carver
        carver.lookAt = kale
        g.bowls.bowlB.at = 'carver'
      }),
      ...line(carver, 'Even the nicks in the rim?', 2.4),
      ...line(kale, 'Even those.', 1.6),
      act(() => emit('carve')),
      curtain(1),
      act(() => emit('carve')),
      wait(1.8),
      curtain(0),
      act(() => {
        g.bowls.bowlA.at = 'kale'
        g.bowls.bowlB.at = 'kale'
        g.ordered = false
        emit('take')
        say(carver, "There. You can't tell them apart.", 2.8)
      }),
      until(() => kale.y < 440 || script.waited() > 7),
      act(() => {
        emit('bell')
        setPhase('alarm')
        emit('crowd', 0.05)
        man.speed = 170
        woman.speed = 150
        old.speed = 90
        for (const p of [man, woman, old]) walkTo(p, { x: 930, y: 280 })
        tell(
          priest,
          'They are in the city! Collect the papers,\nand go by the side door to the docks!',
          () => g.hasPapers,
        )
      }),
      until(() => g.hasPapers),
      act(() => {
        for (const [id, x] of [
          ['soldier1', 470],
          ['soldier2', 496],
        ]) {
          g.people[id] = createPerson(id, { x, y: 585 }, { ground: GROUNDS.church, speed: 80 })
        }
        emit('shout')
        walkTo(priest, { x: 480, y: 150 })
        walkTo(g.people.soldier1, { x: 452, y: 182 })
        walkTo(g.people.soldier2, { x: 520, y: 182 })
      }),
      until(() => arrived(g.people.soldier1)),
      act(() => {
        g.looted = true
        emit('crash')
      }),
      until(() => false),
    ])
  }

  // The jobs can be done in any order
  const churchActions = () => {
    const { spots } = MAPS.church
    const out = {}
    const quiet = g.phase === 'church'
    if (quiet && near(spots.candles) && !g.candles)
      out.chore = chore('Polish the candles', 1.4, () => {
        g.candles = true
        emit('fire')
      })
    if (quiet && near(spots.casket) && !g.gold)
      out.chore = chore('Polish the gold', 1.4, () => (g.gold = true))
    if (near(spots.shelf)) {
      if (quiet && !g.dusted) out.chore = chore('Polish the bowl', 1.4, () => (g.dusted = true))
      else if (g.bowls.bowlB.at === 'shelf')
        out.bowl = { label: 'Take the bowl', run: () => take('bowlB') }
      else if (!quiet && !g.hasPapers)
        out.roll = {
          label: 'Collect the papers',
          run: () => {
            g.hasPapers = true
            emit('rustle')
          },
        }
    }
    if (quiet && near(spots.carver, 58) && holding('bowlB') && !holding('bowlA'))
      out.bowl = {
        label: 'Get a copy made',
        run: () => {
          g.ordered = true
          kale.path = []
        },
      }
    return out
  }

  const take = (id) => {
    g.bowls[id] = { at: 'kale' }
    emit('take')
  }

  // --- The streets ----------------------------------------------------------

  const RUNNERS = 7
  const sendRunner = (p, anywhere) => {
    const rows = [200, 300, 430]
    p.x = anywhere ? 60 + random() * 200 : -20 - random() * 60
    p.y = rows[Math.floor(random() * rows.length)]
    p.speed = 120 + random() * 60
    walkTo(p, { x: 990, y: rows[Math.floor(random() * rows.length)] })
  }

  const streets = () => {
    const { patrols, start } = MAPS.streets
    cast('streets', [
      ...patrols.map(([at], i) => [`soldier${i + 1}`, at, { speed: 66, beat: 0 }]),
      ...Array.from({ length: RUNNERS }, (_, i) => [`runner${i}`, start, {}]),
    ])
    Object.assign(kale, start, { dir: 0 })
    for (let i = 0; i < RUNNERS; i++) sendRunner(g.people[`runner${i}`], true)
    setPhase('streets')
    emit('crowd', 0.09)
    script.play([curtain(0), until(() => kale.x > 175), act(stop), until(() => false)])
  }

  const patrol = () => {
    MAPS.streets.patrols.forEach((ends, i) => {
      const s = g.people[`soldier${i + 1}`]
      if (s === g.stopped || !arrived(s)) return
      s.speed = 66
      s.beat = 1 - s.beat
      walkTo(s, ends[s.beat])
    })
  }

  // One soldier, once. Showing him is safe. Clinging on drops a paper, which
  // stays where it fell for as long as she likes, until the horse.
  let frisker = null
  const stop = () => {
    frisker = Object.values(g.people)
      .filter((p) => p.id.startsWith('soldier'))
      .sort((a, b) => dist(a, kale) - dist(b, kale))[0]
    g.stopped = frisker
    kale.path = []
    kale.lookAt = frisker
    frisker.lookAt = kale
    frisker.speed = 150
    walkTo(frisker, { x: kale.x + (frisker.x > kale.x ? 32 : -32), y: kale.y })
    emit('shout')
    script.play([
      until(() => arrived(frisker) || script.waited() > 3),
      ...line(frisker, 'Stop! What are you carrying?', 1.2),
      act(() => {
        g.question = true
        emit('question')
      }),
      until(() => !g.question),
      act(() => {}),
      until(() => !g.stopped && kale.x > 480),
      act(fall),
    ])
  }
  const letGo = act(() => {
    kale.lookAt = null
    frisker.lookAt = null
    g.stopped = false
  })
  const friskChoices = () => ({
    bowl: {
      label: 'Show him the bowls',
      run: () => {
        g.question = false
        script.next([...line(frisker, 'Only wood. Go on.', 1.6), letGo])
      },
    },
    roll: {
      label: 'Cling on to the bowls',
      run: () => {
        g.question = false
        script.next([
          ...line(frisker, 'Give me that!', 1.2),
          act(() => {
            g.papers -= 1
            const at = GROUNDS.streets.nearest({ x: kale.x - 24, y: kale.y + 22 })
            g.loose.push({ ...at, spin: random() * 6 })
            emit('rustle')
          }),
          ...line(frisker, 'Only wood. Clear off.', 1.6),
          letGo,
        ])
      },
    },
  })

  // A horse, and then two bowls that look exactly the same
  const fall = () => {
    const rider = createPerson(
      'rider',
      { x: 985, y: kale.y > 330 ? 430 : 200 },
      { ground: GROUNDS.streets, speed: 340 },
    )
    g.people.rider = rider
    kale.path = []
    emit('hooves')
    script.play([
      act(() => {
        walkTo(rider, kale)
        say(
          Object.values(g.people).find((p) => p.id.startsWith('runner')),
          'Look out!',
          1.5,
        )
        setPhase('fallen')
      }),
      until(() => dist(rider, kale) < 34 || arrived(rider)),
      act(() => {
        g.lying = true
        emit('clatter')
        walkTo(rider, { x: -40, y: 200 })
        scatter()
      }),
      wait(2),
      act(() => {
        g.lying = false
        delete g.people.rider
        tell(kale, 'Pick up the bowls and the papers!', () => both() && !g.loose.length, 10)
      }),
      until(both),
      // One nick, two nicks. We show it. We never say which was hers.
      act(() => {
        g.holdStill = true
        g.closeup = { cuts: [1, 2], left: 4.5 }
        say(kale, 'Which one is mine?', 4.5)
      }),
      wait(4.5),
      act(() => {
        g.holdStill = false
        startWind()
      }),
      until(() => false),
    ])
  }

  const scatter = () => {
    const throwTo = (dx, dy) => GROUNDS.streets.nearest({ x: kale.x + dx, y: kale.y + dy })
    const sides = random() < 0.5 ? [1, -1] : [-1, 1]
    ;['bowlA', 'bowlB'].forEach((id, i) => {
      g.bowls[id] = { at: 'ground', ...throwTo(sides[i] * (56 + random() * 26), 30 - i * 66) }
    })
    // Never so near the fire that nobody could save them
    const landing = () => {
      let at
      for (let i = 0; i < 20; i++) {
        const angle = random() * Math.PI * 2
        const far = 50 + random() * 60
        at = throwTo(Math.cos(angle) * far, Math.sin(angle) * far)
        if (dist(at, MAPS.streets.fire) > 100) break
      }
      return at
    }
    // Anything dropped back along the road is still there
    for (let i = 0; i < g.papers; i++) g.loose.push({ ...landing(), spin: random() * 6 })
    g.papers = 0
  }

  // The papers lie still until the bowls are safe. Then each one blows along the
  // street and into the fire, the nearest first. The last one never burns.
  const startWind = () => {
    const { fire } = MAPS.streets
    g.windy = true
    const byFire = [...g.loose].sort((a, b) => dist(a, fire) - dist(b, fire))
    byFire.forEach((paper, i) => {
      const end = GROUNDS.streets.nearest(fire)
      paper.path = [...GROUNDS.streets.findPath(paper, end), fire]
      let length = 0
      let from = paper
      for (const to of paper.path) {
        length += dist(from, to)
        from = to
      }
      paper.speed = length / (TUNE.firstBurns + i * TUNE.thenEvery)
    })
  }

  const blowPapers = (dt) => {
    if (!g.windy) return
    for (const paper of g.loose) {
      const last = g.papers === 0 && g.loose.filter((l) => !l.burnt).length === 1
      const [next] = paper.path
      if (last && paper.path.length === 1) continue
      paper.spin += dt * 1.6
      const d = dist(paper, next)
      const step = paper.speed * dt
      if (d > step) {
        paper.x += ((next.x - paper.x) / d) * step
        paper.y += ((next.y - paper.y) / d) * step
      } else {
        paper.path.shift()
        if (!paper.path.length) {
          paper.burnt = true
          emit('burn')
        }
      }
    }
    g.loose = g.loose.filter((l) => !l.burnt)
  }

  const streetActions = () => {
    const out = {}
    if (g.question) return friskChoices()
    if (g.stopped || g.lying || g.holdStill || g.people.rider) return out
    const bowl = ['bowlA', 'bowlB'].find(
      (id) => g.bowls[id].at === 'ground' && near(g.bowls[id], 46),
    )
    if (bowl) out.bowl = { label: 'Pick up the bowl', run: () => take(bowl) }
    const paper = g.loose.find((l) => near(l, 46))
    if (paper)
      out.roll = {
        label: 'Pick up the paper',
        run: () => {
          g.loose = g.loose.filter((l) => l !== paper)
          g.papers += 1
          emit('rustle')
        },
      }
    return out
  }

  // --- The harbour ----------------------------------------------------------

  const harbour = () => {
    const { ships, start } = MAPS.harbour
    cast('harbour', [
      ['amalfi', ships.amalfi.sailor, { lookAt: kale }],
      ['venice', ships.venice.sailor, { lookAt: kale }],
      ['notary', { x: 480, y: 226 }, { speed: 90 }],
      ['soldier1', { x: 900, y: 330 }, { speed: 60, load: true }],
      ['soldier2', { x: 860, y: 370 }, { speed: 60, load: true }],
      ['woman', { x: 380, y: 300 }, {}],
      ['man', { x: 560, y: 300 }, {}],
      ['old', { x: 180, y: 330 }, {}],
      ['runner0', { x: 610, y: 420 }, {}],
      ['runner1', { x: 300, y: 440 }, {}],
    ])
    Object.assign(kale, start, { dir: -Math.PI / 2 })
    g.loose = []
    setPhase('harbour')
    emit('crowd', 0.05)
    tell(
      kale,
      'One bowl on one boat.\nMe and the other bowl on the other boat.',
      () => Boolean(g.aboard),
      12,
    )
    script.play([curtain(0), until(() => false)])
  }

  const carryGold = () => {
    for (const id of ['soldier1', 'soldier2']) {
      const s = g.people[id]
      if (!arrived(s)) continue
      s.load = !s.load
      walkTo(s, s.load ? { x: 930, y: 330 } : { x: 856 + (id === 'soldier1' ? 0 : 26), y: 224 })
    }
  }

  const send = (bowl, ship) => ({
    label: `Put the bowl with ${NICKS[bowl]} on the boat to ${CITY[ship]}`,
    run: () => {
      g.bowls[bowl].at = ship
      g.sent = { bowl, ship }
      emit('put')
    },
  })

  const giveName = (label, named) => ({
    label,
    run: () => {
      g.question = false
      g.named = named
      say(kale, label, 1.6)
    },
  })

  const board = (ship) => {
    const { notary } = g.people
    const at = MAPS.harbour.ships[ship]
    const kept = g.sent.bowl === 'bowlA' ? 'bowlB' : 'bowlA'
    g.aboard = ship
    kale.path = []
    setPhase('aboard')
    script.play([
      // He is the reason anybody ever knew that she was there
      walk(notary, { x: at.stand.x + 40, y: at.stand.y - 26 }),
      act(() => (notary.lookAt = kale)),
      ...line(notary, 'Your name? I write down every passenger.', 1.6),
      act(() => {
        g.question = true
        emit('question')
      }),
      until(() => !g.question),
      wait(1.2),
      act(() => emit('write')),
      wait(0.8),
      act(() => {
        Object.assign(kale, { x: at.x + 20, y: at.y + 26, path: [], dir: Math.PI / 2 })
        kale.onDeck = true
        emit('put')
      }),
      wait(1),
      act(() => {
        g.sailing = true
        emit('sail')
        emit('crowd', 0)
      }),
      wait(4.6),
      curtain(1),
      act(() => {
        g.outcome = { ship, kept, papers: g.papers, named: g.named }
        setPhase('card')
      }),
    ])
  }

  const harbourActions = () => {
    const { ships } = MAPS.harbour
    const here = ['amalfi', 'venice'].find((name) => near(ships[name].stand, 62))
    if (g.question) return { bowl: giveName('Kale.', true), roll: giveName('Nobody.', false) }
    if (!here || g.phase !== 'harbour') return {}
    if (!g.sent) return { bowl: send('bowlA', here), roll: send('bowlB', here) }
    if (g.sent.ship === here) return {}
    return { chore: { label: `Get on the boat to ${CITY[here]}`, run: () => board(here) } }
  }

  // --- What the player can do -----------------------------------------------

  g.actions = () => {
    if (g.busy || g.curtain > 0.5 || ['title', 'card'].includes(g.phase)) return {}
    return { church: churchActions, streets: streetActions, harbour: harbourActions }[g.map]()
  }
  g.act = (key) => {
    const action = g.actions()[key]
    if (action) action.run()
    return Boolean(action)
  }

  // --- Moving ---------------------------------------------------------------

  const canMove = () =>
    !g.busy &&
    !g.lying &&
    !g.holdStill &&
    !g.stopped &&
    !g.ordered &&
    !g.aboard &&
    !g.people.rider &&
    g.curtain < 0.4 &&
    !['title', 'card'].includes(g.phase)

  // Not every way out is open yet
  const keepIn = (x, y) => {
    if (x < 14 || y > 590 || y < 14) return false
    if (g.map === 'church') return x < (g.phase === 'alarm' ? 950 : 836) || y > 512
    return x < 955
  }
  g.walkTo = (point) => {
    if (!canMove()) return
    const to = { x: Math.max(20, Math.min(948, point.x)), y: Math.max(20, Math.min(586, point.y)) }
    if (!keepIn(to.x, to.y)) return
    kale.lookAt = null
    walkTo(kale, to)
  }

  const leaving = () => {
    if (g.curtain > 0.1 || g.lying) return
    if (g.map === 'church' && g.phase === 'alarm' && kale.x > 856) {
      if (g.hasPapers) return go(streets)
      kale.x = 826
      kale.path = []
      say(kale, 'The papers!', 2)
    }
    if (g.map === 'streets' && kale.x > 926) {
      if (both() && g.papers) return go(harbour)
      kale.x = 905
      kale.path = []
      say(kale, both() ? 'Not without the papers!' : 'Not without the bowls!', 2)
    }
  }
  let going = false
  const go = (place) => {
    if (going) return
    going = true
    kale.path = []
    script.play([
      curtain(1),
      act(() => {
        going = false
        place()
      }),
    ])
  }

  g.begin = church

  g.update = (dt, input = { x: 0, y: 0, run: false }) => {
    if (['title', 'card'].includes(g.phase)) return
    g.time += dt
    const step = dt / 0.7
    g.curtain =
      Math.abs(dim - g.curtain) <= step ? dim : g.curtain + Math.sign(dim - g.curtain) * step
    if (g.sailing) g.sail += dt
    if (g.closeup && (g.closeup.left -= dt) <= 0) g.closeup = null

    kale.speed = input.run ? TUNE.run : TUNE.walk
    if (!canMove() || going) kale.path = []
    const steered = canMove() && !going && steer(kale, input, dt, keepIn)
    for (const p of Object.values(g.people)) updatePerson(p, dt)
    if (steered) kale.moving = true

    if (g.busy && (g.busy.left -= dt) <= 0) {
      const { run } = g.busy
      g.busy = null
      run()
    }

    if (g.map === 'streets') {
      patrol()
      blowPapers(dt)
      for (const p of Object.values(g.people))
        if (p.id.startsWith('runner') && arrived(p)) sendRunner(p)
    }
    if (g.map === 'harbour') carryGold()
    script.run(dt)
    remind(dt)
    settle(input)
    leaving()
  }

  return g
}
