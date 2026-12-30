import '@fontsource/cardo/latin-400.css'
import '@fontsource/cardo/latin-400-italic.css'
import '@fontsource/cardo/latin-700.css'
import '@fontsource/cardo/greek-400.css'
import '@fontsource/special-elite/latin-400.css'
import './style.css'
import { createGame } from './game.js'
import { createView } from './draw.js'
import { resizeCanvas } from './camera.js'
import { createKale } from './kale/episode.js'
import { createKaleView } from './kale/draw.js'
import { createSound } from './sound.js'
import { createDesk } from './desk.js'
import { shelfPlace } from './pictures.js'

const $ = (id) => document.getElementById(id)
const canvas = $('view')
const views = { patras: createView(canvas), kale: createKaleView(canvas) }
const sound = createSound()
const KEYS = { bowl: 'E', roll: 'R', chore: 'F' }
const held = new Set()
let shown = ''
let showNumbers = false

const HELP = {
  home: 'An ordinary evening.',
  after: 'They have gone.',
  prepare: 'They are in the street.',
  knock: 'They are at the door.',
  church: 'The Church of the Holy Apostles, Constantinople. April 1204.',
  alarm: '',
}

let place = 'patras'
const help = (text) => {
  $('help').textContent = text
}
const onEvent = (name, data) => {
  sound.play(name, data)
  if (name === 'knock' && game.phase === 'evening') help('There is somebody at the door.')
  if (name === 'phase') {
    if (HELP[data] !== undefined || place === 'patras') help(HELP[data] ?? '')
    if (data === 'card') fadeTo(() => desk.comeBack(place, game.outcome))
  }
}
const EPISODES = { patras: createGame, kale: createKale }
let game = createGame()

// Both halves meet in the dark.
const fadeTo = (change) => {
  $('fade').classList.add('dark')
  setTimeout(() => {
    change()
    $('fade').classList.remove('dark')
  }, 750)
}

const goTo = (where) => () => {
  sound.start()
  fadeTo(() => {
    $('title').hidden = true
    desk.close()
    place = where
    document.body.dataset.place = where
    game = EPISODES[where]({ onEvent })
    game.begin()
    document.activeElement?.blur()
  })
}

const desk = createDesk($('desk'), {
  onPatras: goTo('patras'),
  onKale: goTo('kale'),
  onAgain: () =>
    fadeTo(() => {
      desk.close()
      $('title').hidden = false
    }),
})

const showActions = () => {
  const actions = game.actions()
  const labels = Object.entries(actions).map(([key, a]) => [key, a.label])
  const next = JSON.stringify(labels)
  if (next === shown) return
  shown = next
  $('actions').replaceChildren(
    ...labels.map(([key, label]) => {
      const button = document.createElement('button')
      const cap = document.createElement('kbd')
      cap.textContent = KEYS[key]
      button.type = 'button'
      button.append(cap, label)
      button.addEventListener('click', () => {
        game.act(key)
        button.blur()
      })
      return button
    }),
  )
}

const pressed = (...codes) => (codes.some((code) => held.has(code)) ? 1 : 0)
const readInput = () => ({
  x: pressed('ArrowRight', 'KeyD') - pressed('ArrowLeft', 'KeyA'),
  y: pressed('ArrowDown', 'KeyS') - pressed('ArrowUp', 'KeyW'),
  run: held.has('ShiftLeft') || held.has('ShiftRight'),
})

addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (game.phase === 'title' || game.phase === 'card') return
  if (event.code.startsWith('Arrow')) event.preventDefault()
  held.add(event.code)
  if (event.repeat) return
  const key = { KeyE: 'bowl', KeyR: 'roll', KeyF: 'chore' }[event.code]
  if (key) game.act(key)
  if (event.code === 'Backquote') showNumbers = !showNumbers
})
addEventListener('keyup', (event) => held.delete(event.code))
addEventListener('blur', () => held.clear())
addEventListener('resize', () => resizeCanvas(canvas))
new ResizeObserver(() => resizeCanvas(canvas)).observe(canvas.parentElement)
canvas.addEventListener('pointerdown', (event) => game.walkTo(views[place].toWorld(event)))
$('begin').addEventListener('click', () => {
  sound.start()
  fadeTo(() => {
    $('title').hidden = true
    desk.open()
  })
})
$('to-patras').addEventListener('click', goTo('patras'))
$('to-kale').addEventListener('click', goTo('kale'))
$('sound').addEventListener('click', () => {
  const on = sound.toggle()
  $('sound').textContent = on ? 'Sound on' : 'Sound off'
  $('sound').setAttribute('aria-pressed', String(on))
})

let last = performance.now()
const frame = (now) => {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  game.update(dt, readInput())
  views[place].draw(game)
  showActions()
  if (showNumbers) $('help').textContent = `notice ${game.notice.toFixed(0)} · ${game.phase}`
  requestAnimationFrame(frame)
}

$('emblem').innerHTML = shelfPlace('1871.14', 'nothing', 'An empty place on a museum shelf')
resizeCanvas(canvas)
document.fonts?.load('20px Cardo')
requestAnimationFrame(frame)

// For testing from the browser console.
if (import.meta.env.DEV) window.wooden = { state: () => game, desk }
