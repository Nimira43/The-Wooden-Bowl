// The rules. No drawing, sound or browser code in here, so it can be tested on its own.
import { AFTER, CHECK, CHILD, GAZE, HOME, NEXT_DOOR, NOTICE, PLAYER, SEARCH } from './config.js'
import { NEXT_DOOR_STOPS, PLACES, ROUTE, SPOTS } from './house.js'
import { angleTo, blocked, canSee, dist, findPath } from './geometry.js'
import { arrived, createPerson, say, updatePerson, walkTo } from './person.js'

export const createGame = ({ random = Math.random, onEvent = () => {} } = {}) => {
  const hermias = createPerson('hermias', PLACES.hermias, { speed: PLAYER.walk })
  const child = createPerson('child', PLACES.child, { speed: CHILD.speed, dir: 0 })
  const zosime = createPerson('zosime', PLACES.zosimeHome)
  const soldier = createPerson('soldier', PLACES.streetEnd, { visible: false })
  const clerk = createPerson('clerk', PLACES.streetEnd, { visible: false, speed: 74 })
  const guard = createPerson('guard', PLACES.streetEnd, { visible: false })
  const goat = createPerson('goat', PLACES.goat, { speed: 34 })

  const g = {
    phase: 'title', // title, home, evening, prepare, knock, search, after, card
    time: 0,
    phaseTime: 0,
    people: { hermias, child, zosime, soldier, clerk, guard, goat },
    bowl: { at: 'zosime', olives: false, x: 0, y: 0 },
    roll: { at: 'zosime', whole: 1, x: 0, y: 0 },
    fire: 0.34,
    supper: false,
    ransacked: false,
    lampLit: false,
    asked: false, // Kalliope has asked about Zosime
    wine: false,
    offered: false,
    goatFed: false,
    childInBed: false,
    childKnows: null, // the spot where she saw the roll go
    sitting: false,
    busy: null, // { left, total, run }
    question: null, // { left }
    answer: null, // friend, stranger or silent
    rollFound: false,
    notice: 0,
    outcome: null,
  }

  const emit = (name, data) => onEvent(name, data)
  const setPhase = (phase) => {
    g.phase = phase
    g.phaseTime = 0
    emit('phase', phase)
  }
  const inHouse = () => g.phase === 'search'
  const officials = [soldier, clerk]
  const watched = () => inHouse() && officials.some((o) => o.visible && canSee(o, hermias))
  const addNotice = (n) => {
    if (inHouse()) g.notice = Math.max(0, Math.min(NOTICE.caught, g.notice + n))
  }

  // People look at you, and then at the thing that gave you away. This is the
  // only explanation the player ever gets.
  const lastGaze = {}
  const stareAt = (cause, kind, { from = hermias } = {}) => {
    for (const o of officials) {
      if (!o.visible || o.gaze.length || !canSee(o, from, 420, 1.5)) continue
      if (g.time - (lastGaze[o.id + kind] ?? -99) < GAZE.again) continue
      lastGaze[o.id + kind] = g.time
      o.gaze = [{ at: from, left: GAZE.you }]
      if (cause) o.gaze.push({ at: cause, left: GAZE.cause }, { at: hermias, left: GAZE.you })
    }
  }

  // Looking isn't enough to say why: he remarks on it, once, and then goes over
  // to the place itself, so that the player can see what gave them away.
  const remarked = new Set()
  const remarkOn = (why, text) => {
    if (remarked.has(why) || !clerkFree || clerk.line) return
    remarked.add(why)
    say(clerk, text, 2.2)
  }
  let clerkFree = false
  let check = null
  let lastCheck = -99
  const goAndSee = (spot) => {
    remarkOn(spot, SPOTS[spot].remark)
    if (!clerkFree || check || g.time - lastCheck < CHECK.again) return
    lastCheck = g.time
    check = { spot, left: CHECK.look, back: { x: clerk.x, y: clerk.y } }
    const { stand } = SPOTS[spot]
    // Beside the player, if they are standing in the way
    const crowded = dist(hermias, stand) < 34
    walkTo(clerk, crowded ? { x: stand.x + 38, y: stand.y + 16 } : stand)
  }
  const updateCheck = (dt) => {
    if (!check || clerk.gaze.length || !arrived(clerk)) return
    if (check.done) {
      check = null
      clerk.lookAt = hermias
      return
    }
    clerk.lookAt = SPOTS[check.spot].prop
    clerk.rummaging = true
    if ((check.left -= dt) > 0) return
    clerk.rummaging = false
    clerk.lookAt = null
    check.done = true
    walkTo(clerk, check.back)
  }
  const keepClerk = () => {
    clerkFree = false
    check = null
    clerk.rummaging = false
    clerk.gaze = []
  }

  // --- A small script runner for the scenes -------------------------------

  let steps = []
  let waited = 0
  const wait = (seconds) => ({ until: () => waited >= seconds })
  const act = (run) => ({ run })
  const walk = (p, to) => ({ run: () => walkTo(p, to), until: () => arrived(p) })
  const line = (p, text, pause) => [
    act(() => say(p, text)),
    wait(pause ?? 1.2 + text.length * 0.05),
  ]
  const runSteps = (dt) => {
    waited += dt
    while (steps.length) {
      const step = steps[0]
      if (!step.started) {
        step.started = true
        waited = 0
        step.run?.()
        if (steps[0] !== step) continue
      }
      if (step.until && !step.until()) return
      steps.shift()
      waited = 0
    }
  }

  // --- Where things are ----------------------------------------------------

  const spotOf = (thing) => (SPOTS[thing.at] ? thing.at : null)
  const near = (p, reach = PLAYER.reach) => dist(hermias, p) < reach
  const nearestSpot = () => {
    let best = null
    let bestD = PLAYER.reach
    for (const [id, spot] of Object.entries(SPOTS)) {
      const d = dist(hermias, spot.stand)
      if (d < bestD) {
        bestD = d
        best = id
      }
    }
    return best
  }
  const nearLoose = (thing) => thing.at === 'floor' && near(thing, 46)

  const movedInView = (spot) => {
    if (!watched()) return
    addNotice(NOTICE.movedInView)
    g.why = spot
    stareAt(SPOTS[spot].prop, 'moved')
    goAndSee(spot)
  }
  const rememberIfSeen = (spot) => {
    if (!g.childInBed && canSee(child, hermias, 330, 1.4)) g.childKnows = spot
  }

  let childBusy = false

  // --- What the player can do right now -----------------------------------

  const chore = (label, seconds, run) => ({
    label,
    run: () => {
      g.sitting = false
      hermias.path = []
      g.busy = { left: seconds, total: seconds, run }
    },
  })
  const ordinary = (run) => () => {
    run()
    addNotice(NOTICE.chore)
  }

  const bowlAction = (spot) => {
    if (near(child, 44) && !g.childInBed) {
      if (g.bowl.at === 'hermias')
        return { label: 'Give the bowl to Kalliope', run: () => (g.bowl.at = 'child') }
      if (g.bowl.at === 'child')
        return { label: 'Take the bowl back', run: () => (g.bowl.at = 'hermias') }
    }
    if (nearLoose(g.bowl)) return { label: 'Pick up the bowl', run: () => (g.bowl.at = 'hermias') }
    if (!spot) return null
    if (g.bowl.at === 'hermias')
      return {
        label: SPOTS[spot].bowl.put,
        run: () => {
          g.bowl.at = spot
          emit('put')
          if (SPOTS[spot].bowl.odd) movedInView(spot)
        },
      }
    if (g.bowl.at === spot)
      return {
        label: 'Take the bowl',
        run: () => {
          g.bowl.at = 'hermias'
          emit('take')
        },
      }
    return null
  }

  const rollAction = (spot) => {
    if (nearLoose(g.roll) && !inHouse())
      return { label: 'Pick up what is left of the roll', run: () => (g.roll.at = 'hermias') }
    if (!spot || !SPOTS[spot].roll) return null
    if (g.roll.at === 'hermias')
      return {
        label: SPOTS[spot].roll.put,
        run: () => {
          movedInView()
          rememberIfSeen(spot)
          g.roll.at = spot
          emit('rustle')
        },
      }
    if (g.roll.at === spot)
      return {
        label: 'Take the roll',
        run: () => {
          movedInView()
          g.childKnows = null
          g.roll.at = 'hermias'
          emit('rustle')
        },
      }
    return null
  }

  const choreAction = (spot) => {
    if (g.phase === 'home' && !['table', 'hearth', 'trough'].includes(spot)) return null
    if (g.phase === 'after' && !g.lampLit && near(PLACES.zosimeLamp, 60))
      return chore('Light her lamp', 2, () => {
        g.lampLit = true
        emit('fire')
      })
    if (g.phase === 'after' && !['table', 'hearth'].includes(spot)) return null
    if (g.phase === 'home' && spot === 'table' && !g.supper)
      return chore("Put out Kalliope's supper", 1.6, () => {
        g.supper = true
        childBusy = true
        child.lookAt = { x: 296, y: 280 }
        walkTo(child, PLACES.supper)
        emit('put')
      })
    if (inHouse() && g.bowl.at === 'hermias' && g.bowl.olives && !g.offered) {
      const guest = officials.find((o) => near(o, 74))
      if (guest)
        return {
          label: 'Offer him an olive',
          run: () => {
            g.offered = true
            hermias.lookAt = guest
            addNotice(NOTICE.offer)
            say(guest, guest === soldier ? 'Good olives.' : 'Thank you.')
            emit('eat')
          },
        }
    }
    if (spot === 'jar' && g.bowl.at === 'hermias' && !g.bowl.olives)
      return chore(
        'Fill the bowl with olives',
        1.6,
        ordinary(() => (g.bowl.olives = true)),
      )
    if (spot === 'hearth' && g.fire < 0.8)
      return chore(
        'Put a stick on the fire',
        1.6,
        ordinary(() => {
          g.fire = 1
          emit('fire')
        }),
      )
    if (spot === 'shelf' && !g.wine)
      return chore(
        'Set out some wine',
        1.8,
        ordinary(() => (g.wine = true)),
      )
    if (spot === 'trough' && !g.goatFed)
      return chore(
        'Feed the goat',
        1.8,
        ordinary(() => {
          g.goatFed = true
          walkTo(goat, { x: 520, y: 372 })
          emit('goat')
        }),
      )
    if (spot === 'bed' && !g.childInBed && g.bowl.at !== 'bed')
      return chore(
        'Send Kalliope to bed',
        1.2,
        ordinary(() => {
          g.childInBed = true
          if (g.bowl.at === 'child') g.bowl.at = 'hermias'
          walkTo(child, SPOTS.bed.stand)
        }),
      )
    if (spot === 'table')
      return g.sitting
        ? { label: 'Get up', run: () => (g.sitting = false) }
        : {
            label: 'Sit down',
            run: () => {
              g.sitting = true
              hermias.path = []
              hermias.lookAt = { x: 259, y: 260 }
            },
          }
    return null
  }

  g.actions = () => {
    if (['title', 'card'].includes(g.phase) || g.busy || g.ending) return {}
    if (g.question)
      return {
        bowl: { label: 'She is my friend.', run: () => reply('friend') },
        roll: { label: 'Only to look at.', run: () => reply('stranger') },
      }
    const spot = nearestSpot()
    const all = { bowl: bowlAction(spot), roll: rollAction(spot), chore: choreAction(spot) }
    return Object.fromEntries(Object.entries(all).filter(([, a]) => a))
  }

  g.act = (key) => {
    const action = g.actions()[key]
    if (action) action.run()
    return Boolean(action)
  }

  // --- The clerk's question -------------------------------------------------

  const ask = () => [
    act(keepClerk),
    walk(clerk, PLACES.clerk),
    act(() => {
      clerk.lookAt = hermias
    }),
    ...line(clerk, 'The woman next door.', 1.7),
    act(() => {
      say(clerk, 'Did you know her?', SEARCH.patienceForAnswer)
      g.sitting = false
      g.question = { left: SEARCH.patienceForAnswer }
      emit('question')
    }),
    { until: () => !g.question },
    act(() => {
      clerkFree = true
    }),
  ]

  const reply = (answer) => {
    g.question = null
    g.answer = answer
    clerk.line = null
    const after = {
      friend: [
        ...line(hermias, 'She is my friend.', 1.8),
        ...line(clerk, 'Her name?', 1.5),
        ...line(hermias, 'Zosime.', 1.4),
        act(() => {
          emit('write')
          addNotice(NOTICE.friend)
        }),
        wait(1.4),
      ],
      stranger: [
        ...line(hermias, 'Only to look at.', 1.8),
        act(() => addNotice(-6)),
        ...line(clerk, 'Hm.', 1.2),
      ],
      silent: [act(() => addNotice(NOTICE.noAnswer)), ...line(clerk, 'No?', 1.3)],
    }[answer]
    steps.splice(1, 0, ...after)
  }

  // --- The search -----------------------------------------------------------

  const looseNear = (thing, at) => {
    thing.at = 'floor'
    thing.x = at.x
    thing.y = at.y
  }

  const oddBowl = (spot) => [
    act(() => {
      say(soldier, spot === 'bed' ? 'Who keeps a bowl in a bed?' : 'Who hides a bowl?')
      addNotice(NOTICE.oddBowl)
      clerk.lookAt = soldier
    }),
    wait(1.8),
    act(() => {
      const s = SPOTS[spot].stand
      looseNear(g.bowl, { x: s.x + 26, y: s.y + 14 })
      g.bowl.olives = false
      emit('clatter')
    }),
    wait(0.8),
  ]

  // Finding the roll doesn't end the story. They think it is worthless too.
  const found = () => [
    act(() => {
      keepClerk()
      g.rollFound = true
      g.roll.at = 'soldier'
      g.notice = 0
      g.sitting = false
      soldier.lookAt = hermias
      clerk.lookAt = soldier
      child.lookAt = hermias
      emit('silence')
      say(soldier, 'Writing.')
    }),
    wait(2),
    ...line(clerk, 'What is this?', 2.2),
    ...line(hermias, 'Kindling.', 2.4),
    walk(soldier, SPOTS.hearth.stand),
    act(() => {
      soldier.lookAt = { x: 86, y: 250 }
      g.fire = 1
      g.roll.whole = Math.min(g.roll.whole, 0.35)
      emit('burn')
    }),
    wait(2.6),
    ...line(soldier, 'Burns well enough.', 1.9),
    act(() => {
      looseNear(g.roll, { x: 150, y: 330 })
      emit('rustle')
    }),
    wait(0.9),
    act(() => leave()),
  ]

  const visit = (spot, forced = false) => [
    walk(soldier, SPOTS[spot].stand),
    act(() => {
      soldier.lookAt = SPOTS[spot].prop
    }),
    wait(SEARCH.settle),
    act(() => {
      emit('rummage')
      soldier.rummaging = true
    }),
    wait(SEARCH.look),
    act(() => {
      soldier.rummaging = false
      const next = inspect(spot, forced)
      if (next) steps.splice(1, 0, ...next)
    }),
    wait(0.5),
  ]

  // Each place has its own danger, and an ordinary chore that heads it off.
  const inspect = (spot, forced) => {
    const hasRoll = g.roll.at === spot
    if (g.bowl.at === spot && SPOTS[spot].bowl.odd) {
      return [...oddBowl(spot), ...(hasRoll ? found() : [])]
    }
    if (forced && hasRoll) return found()
    if (spot === 'bed') {
      if (g.childInBed) return line(soldier, 'Asleep.', 1.1)
      return hasRoll ? found() : null
    }
    if (spot === 'shelf') {
      if (g.wine) return line(soldier, 'Your health.', 1.3)
      return hasRoll ? found() : line(soldier, 'Empty.', 1)
    }
    if (spot === 'hearth') {
      if (g.fire > 0.42) return line(soldier, "It's warm, at least.", 1.3)
      return [
        ...line(soldier, 'Cold in here.', 1.2),
        act(() => {
          g.fire = 0.9
          if (g.roll.at === 'hearth') g.roll.whole = Math.min(g.roll.whole, 0.6)
          emit('fire')
        }),
        wait(1.2),
      ]
    }
    if (spot === 'jar') {
      if (g.offered || g.bowl.at === 'jar') return null
      return hasRoll ? found() : line(soldier, 'Olives.', 1)
    }
    if (spot === 'woodpile') {
      if (g.goatFed || !hasRoll) return null
      g.roll.whole = Math.min(g.roll.whole, 0.7)
      emit('goat')
      return line(soldier, "Your goat's eating the firewood.", 2)
    }
    return null
  }

  const beginSearch = () => {
    setPhase('search')
    steps = [
      act(() => {
        soldier.speed = 78
        walkTo(soldier, { x: 300, y: 352 })
        walkTo(clerk, PLACES.doorInside)
        soldier.lookAt = hermias
        clerk.lookAt = hermias
      }),
      { until: () => arrived(soldier) && arrived(clerk) },
      ...line(clerk, 'Good evening.', 1.5),
      ...line(clerk, "We won't be long.", 1.6),
      act(() => {
        if (g.roll.at === 'table') steps.splice(1, 0, ...visit('table', true))
        if (g.bowl.at === 'table' && g.bowl.olives) {
          g.offered = true
          say(soldier, 'May I?')
          emit('eat')
        }
      }),
      wait(0.8),
      act(() => {
        clerkFree = true
      }),
      ...visit(ROUTE[0]),
      ...visit(ROUTE[1]),
      ...ask(),
      ...ROUTE.slice(2).flatMap((spot) => visit(spot)),
      act(() => leave()),
    ]
  }

  const leave = () => {
    keepClerk()
    steps = [
      act(() => {
        soldier.lookAt = null
        clerk.lookAt = null
        walkTo(soldier, PLACES.doorInside)
        walkTo(clerk, { x: 290, y: 388 })
      }),
      { until: () => arrived(soldier) && arrived(clerk) },
      ...line(clerk, 'Nothing here.', 1.6),
      act(() => {
        walkTo(soldier, PLACES.streetEnd)
        walkTo(clerk, PLACES.streetEnd)
      }),
      { until: () => soldier.x > 640 },
      act(() => {
        setPhase('after')
        g.sitting = false
        g.busy = null
        childBusy = true
        g.childInBed = false
        child.lookAt = hermias
      }),
      { until: () => soldier.x > 980 },
      act(() => {
        soldier.visible = false
        clerk.visible = false
      }),
      { until: () => g.sitting || near(PLACES.zosimeDoor, 70) || waited > AFTER.nudge },
      act(() => {
        if (g.sitting) return
        const outside = near(PLACES.zosimeDoor, 70)
        steps.splice(
          1,
          0,
          ...(outside
            ? [walk(child, PLACES.doorOutside), ...askAboutHer()]
            : line(child, 'Come and sit down.', 2)),
        )
      }),
      { until: () => g.sitting },
      act(() => {
        g.ending = true
      }),
      walk(child, { x: 300, y: 330 }),
      wait(1.2),
      act(() => {
        if (!g.asked) steps.splice(1, 0, ...askAboutHer())
      }),
      wait(1.6),
      act(() => {
        g.outcome = {
          whole: g.roll.whole,
          found: g.rollFound,
          named: g.answer === 'friend',
          lamp: g.lampLit,
        }
        setPhase('card')
      }),
    ]
  }

  const askAboutHer = () => [
    act(() => {
      g.asked = true
      child.lookAt = hermias
      hermias.lookAt = child
    }),
    ...line(child, 'Is she coming back?', 4),
  ]

  // --- The evening before ---------------------------------------------------

  const choresDone = () => g.supper && g.goatFed && g.fire > 0.5
  const untilChore = (done) => ({ until: () => done() || g.phaseTime > HOME.longest })
  const nudge = (done, text) => [
    act(() => {
      if (!done()) say(child, text, 3)
    }),
    untilChore(done),
    wait(0.8),
  ]

  // An ordinary evening. It also teaches the chores that will matter later.
  g.begin = () => {
    setPhase('home')
    child.lookAt = hermias
    steps = [
      wait(2),
      act(() => walkTo(zosime, { x: 800, y: 200 })),
      ...nudge(() => g.supper, "I'm hungry, Papa."),
      wait(2),
      act(() => {
        if (!g.goatFed) emit('goat')
        walkTo(zosime, PLACES.zosimeHome)
      }),
      ...nudge(() => g.goatFed, "So's the goat."),
      ...nudge(() => g.fire > 0.5, "It's cold."),
      untilChore(choresDone),
      wait(HOME.afterChores),
      act(() => setPhase('evening')),
      walk(zosime, PLACES.zosimeOutside),
      walk(zosime, PLACES.doorOutside),
      act(() => {
        zosime.lookAt = PLACES.doorInside
        say(zosime, 'Hermias?', 60)
        emit('knock')
      }),
      { until: () => near(zosime, 96) },
      act(() => {
        hermias.path = []
        hermias.lookAt = zosime
        zosime.line = null
      }),
      ...line(zosime, 'Keep these for me.', 1.8),
      act(() => {
        g.bowl.at = 'hermias'
        g.roll.at = 'hermias'
        emit('take')
      }),
      ...line(hermias, 'What are they?', 1.6),
      ...line(zosime, 'A bowl. And some writing.', 2.3),
      ...line(zosime, "I'll come back for them.", 2.1),
      act(() => {
        zosime.lookAt = null
        g.goatFed = false // goats are always hungry
        childBusy = false
        setPhase('prepare')
      }),
      walk(zosime, PLACES.zosimeOutside),
      walk(zosime, { x: 760, y: 200 }),
      wait(NEXT_DOOR.beforeTheyCome),
      act(() => {
        for (const p of [soldier, clerk, guard]) p.visible = true
        soldier.x = 985
        clerk.x = 1015
        guard.x = 1040
        walkTo(soldier, NEXT_DOOR_STOPS[0])
        walkTo(clerk, { x: 772, y: 470 })
        walkTo(guard, { x: 830, y: 470 })
      }),
      { until: () => arrived(soldier) },
      act(() => {
        emit('knock')
        zosime.lookAt = soldier
      }),
      ...NEXT_DOOR_STOPS.slice(0, NEXT_DOOR.searchStops).flatMap((stop) => [
        walk(soldier, stop),
        act(() => {
          soldier.rummaging = true
          emit('crash')
        }),
        wait(NEXT_DOOR.pausePerStop),
        act(() => {
          soldier.rummaging = false
        }),
      ]),
      walk(zosime, PLACES.zosimeOutside),
      act(() => {
        zosime.lookAt = { x: 300, y: 400 }
      }),
      wait(2),
      act(() => {
        zosime.lookAt = null
        zosime.speed = 60
        guard.speed = 60
        walkTo(zosime, PLACES.streetEnd)
        walkTo(guard, { x: 985, y: 505 })
        walkTo(soldier, PLACES.doorOutside)
        walkTo(clerk, { x: 292, y: 482 })
      }),
      { until: () => arrived(soldier) && arrived(clerk) },
      act(() => {
        zosime.visible = false
        guard.visible = false
        g.ransacked = true
        setPhase('knock')
        soldier.lookAt = PLACES.doorInside
        emit('knock')
      }),
      { until: () => near(PLACES.doorInside, 60) || waited > SEARCH.patienceAtDoor },
      wait(0.6),
      act(beginSearch),
    ]
  }

  // --- Everyday life --------------------------------------------------------

  let childTimer = 3
  let glance = 0
  let glanceTimer = CHILD.glanceEvery * 0.6
  const updateChild = (dt) => {
    if (g.childInBed) {
      if (arrived(child) && dist(child, SPOTS.bed.stand) < 12) {
        child.x = PLACES.lie.x
        child.y = PLACES.lie.y
        child.dir = -Math.PI / 2
        child.lookAt = null
      }
      return
    }
    if (dist(child, PLACES.lie) < 4) {
      child.x = SPOTS.bed.stand.x
      child.y = SPOTS.bed.stand.y
    }
    if (['after', 'card'].includes(g.phase)) return
    if (inHouse() && g.childKnows && g.roll.at === g.childKnows && g.bowl.at !== 'child') {
      if (glance > 0) {
        glance -= dt
        if (glance <= 0) child.lookAt = soldier
      } else if ((glanceTimer -= dt) <= 0) {
        glanceTimer = CHILD.glanceEvery
        glance = CHILD.glanceFor
        child.path = []
        child.lookAt = SPOTS[g.childKnows].prop
        if (officials.some((o) => canSee(o, child, 420, 1.5))) {
          addNotice(NOTICE.childGlance)
          g.why = g.childKnows
          stareAt(SPOTS[g.childKnows].prop, 'child', { from: child })
          goAndSee(g.childKnows)
        }
      }
      if (glance > 0) return
    }
    if (childBusy) return
    if (arrived(child) && (childTimer -= dt) <= 0) {
      childTimer = 3 + random() * 4
      const around = [
        { x: 180, y: 370 },
        { x: 330, y: 200 },
        { x: 160, y: 190 },
        { x: 320, y: 390 },
      ]
      child.lookAt = null
      if (g.bowl.at !== 'child') walkTo(child, around[Math.floor(random() * around.length)])
    }
  }

  let goatTimer = 2
  const updateGoat = (dt) => {
    if (g.goatFed || !arrived(goat) || (goatTimer -= dt) > 0) return
    goatTimer = 3 + random() * 4
    const to =
      inHouse() && g.roll.at === 'woodpile'
        ? { x: 548, y: 134 }
        : { x: 490 + random() * 80, y: 170 + random() * 170 }
    walkTo(goat, to)
  }

  // --- Being noticed --------------------------------------------------------

  let hover = 0
  let still = 0
  let stage = 0
  const updateNotice = (dt, running) => {
    if (!inHouse() || g.rollFound || g.question) return
    const seen = watched()
    const resting = g.sitting || g.busy
    let change = -NOTICE.fade
    const rollSpot = spotOf(g.roll)
    const byRoll = rollSpot && near(SPOTS[rollSpot].stand, 58) && !resting
    hover = byRoll ? hover + dt : 0
    still = hermias.moving || resting ? 0 : still + dt
    if (seen) {
      if (running && hermias.moving) {
        change += NOTICE.running
        g.why = 'running'
        stareAt(null, 'running')
        remarkOn('running', 'In a hurry?')
      }
      if (still > NOTICE.frozenAfter) {
        change += NOTICE.frozen
        g.why = 'frozen'
        stareAt(null, 'frozen')
        remarkOn('frozen', 'Are you well?')
      }
      if (hover > NOTICE.hoverAfter) {
        change += NOTICE.hovering
        g.why = rollSpot
        stareAt(SPOTS[rollSpot].prop, 'hover')
        goAndSee(rollSpot)
      }
      if (g.roll.at === 'hermias') change += NOTICE.carryingRoll
    }
    if (g.sitting) change += NOTICE.sitting
    addNotice(change * dt)

    const now = g.notice >= NOTICE.silence ? 2 : g.notice >= NOTICE.headTurn ? 1 : 0
    if (now !== stage) {
      if (now > stage) {
        clerk.lookAt = hermias
        if (now === 2 && !soldier.rummaging && arrived(soldier)) soldier.lookAt = hermias
      }
      emit('stage', now)
      stage = now
    }
    if (g.notice >= NOTICE.caught && !caught) {
      g.notice = NOTICE.afterCaught
      if (g.roll.at === 'hermias') {
        caught = true
        soldier.path = []
        soldier.rummaging = false
        steps = found()
      } else if (rollSpot) {
        caught = true
        soldier.rummaging = false
        steps = visit(rollSpot, true)
        steps.push(act(() => leave()))
      }
    }
  }
  let caught = false

  // --- Moving Hermias -------------------------------------------------------

  // You only go next door once it is too late to help.
  const eastEnd = () => (g.phase === 'after' ? 940 : 645)

  g.walkTo = (point) => {
    if (g.busy || g.sitting) return
    hermias.path = findPath(hermias, {
      x: Math.max(78, Math.min(eastEnd() - 5, point.x)),
      y: Math.max(88, Math.min(580, point.y)),
    })
    hermias.lookAt = null
  }

  const canMove = () =>
    !g.busy &&
    !g.sitting &&
    !['title', 'card'].includes(g.phase) &&
    !g.ending &&
    !(g.phase === 'evening' && g.bowl.at === 'hermias') &&
    !(g.rollFound && g.phase === 'search' && g.roll.at === 'soldier')

  const updateHermias = (dt, input) => {
    hermias.speed = input.run ? PLAYER.run : PLAYER.walk
    const push = Math.hypot(input.x, input.y)
    if (!canMove()) {
      hermias.path = []
    } else if (push > 0.1) {
      hermias.path = []
      hermias.lookAt = null
      const step = (hermias.speed * dt) / Math.max(1, push)
      const nx = hermias.x + input.x * step
      const ny = hermias.y + input.y * step
      if (nx < eastEnd() && !blocked(nx, hermias.y, 12)) hermias.x = nx
      if (ny < 588 && !blocked(hermias.x, ny, 12)) hermias.y = ny
      hermias.dir = angleTo({ x: 0, y: 0 }, input)
      updatePerson(hermias, dt)
      hermias.moving = true
      hermias.stride += hermias.speed * dt
      return
    }
    updatePerson(hermias, dt)
  }

  // The clerk steps aside rather than stand on somebody
  const keepApart = (dt) => {
    if (!inHouse()) return
    for (const other of [soldier, hermias]) {
      const d = dist(clerk, other)
      if (d > 32) continue
      const away = d < 1 ? 0.6 : angleTo(other, clerk)
      const x = clerk.x + Math.cos(away) * 90 * dt
      const y = clerk.y + Math.sin(away) * 90 * dt
      if (!blocked(x, y, 12)) Object.assign(clerk, { x, y })
    }
  }

  // --- The clock ------------------------------------------------------------

  g.update = (dt, input = { x: 0, y: 0, run: false }) => {
    if (g.phase === 'title' || g.phase === 'card') return
    g.time += dt
    g.phaseTime += dt
    updateHermias(dt, input)
    for (const p of [child, zosime, soldier, clerk, guard, goat]) updatePerson(p, dt)
    if (g.busy && (g.busy.left -= dt) <= 0) {
      const { run } = g.busy
      g.busy = null
      run()
    }
    if (g.question && (g.question.left -= dt) <= 0) reply('silent')
    g.fire = Math.max(0.12, g.fire - dt * 0.008)
    updateChild(dt)
    updateGoat(dt)
    updateNotice(dt, input.run)
    updateCheck(dt)
    keepApart(dt)
    runSteps(dt)
  }

  return g
}
