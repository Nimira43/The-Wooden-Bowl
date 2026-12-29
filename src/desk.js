// Cat's desk. Each scene is what is on the desk, what she thinks, and what she can do.
import { leaf, scrawl, shelfPlace } from './pictures.js'

const card = ({ number, lines, typed = false, back = false, extra = '' }) => `
  <article class="card">
    ${
      back
        ? `<div class="pencil" role="img" aria-label="Pencilled on the back: E.R. 7">${scrawl('E.R. 7', { width: 110, colour: '#6d6a66', size: 20, seed: 11 })}</div>`
        : typed
          ? `<p class="typed number">${number}</p>${lines.map((l) => `<p class="typed">${l}</p>`).join('')}`
          : `<div class="number">${scrawl(number, { width: 110, seed: 5 })}</div>${lines
              .map((l, i) => scrawl(l, { width: 320, size: 15, seed: 17 + i * 9 + l.length }))
              .join('')}`
    }
    ${extra}
  </article>`

const reading = (text) => `<p class="reading">${text}</p>`

const NOTE = `
  <aside class="note">
    ${scrawl('Count what is there', { width: 250, colour: '#7a2d25', size: 14, seed: 23 })}
    ${reading("Count what's there. If it isn't there, write “missing” and move on. M.")}
  </aside>`

const TYPED = {
  number: '1871.14',
  lines: ['Bowl, wood.', 'Found in a wall.', 'D. Beattie.'],
  typed: true,
}

const LETTER = `
  <article class="letter typed">
    <p>14th February 1940</p>
    <p>Dear Miss Rennie,</p>
    <p>Thank you for the photographs. The hand is late and provincial, and I should not trouble with it further.</p>
    <p>If the writer speaks of books being burned, he has in mind the year 303.</p>
    <p>The bowl I take to be a bowl.</p>
    <p>Yours faithfully,</p>
  </article>`

const page = (...paragraphs) => `
  <article class="notebook">
    <div aria-hidden="true">${scrawl(
      paragraphs
        .join(' ')
        .replace(/<[^>]+>/g, '')
        .slice(0, 150),
      { width: 250, colour: '#38404f', size: 9, seed: 31 },
    )}</div>
    <div class="reading">${paragraphs.map((p) => `<p>${p}</p>`).join('')}</div>
  </article>`

const BOXES = {
  5: 'Fire-watch rota, 1940. E. Rennie. E. Rennie. E. Rennie. Every night but two.',
  6: 'Receipts for packing straw, and one for a Greek grammar. She paid for the grammar herself.',
  8: 'Empty. The label is written, ready for something.',
}

export const PLACE = { patras: 'Patras.', unknown: 'Place not known.' }
export const WHEN = { 303: 'About 303.', unknown: 'Date not known.' }
export const WHO = {
  zosime: 'Left by a woman called Zosime.',
  woman: 'Left by a woman. Name not known.',
  unknown: 'By whom, not known.',
}

// What Edith managed to spell out, which is all that Cat has to go on.
export const edithsNotes = ({ whole, named }) => [
  'ΠΑΤΡΑΙ. Patras. It is in the atlas.',
  whole >= 1
    ? 'ΒΙΒΛΙΑ, books. ΠΥΡ, fire. Somebody burned books.'
    : 'The top is gone. Burned, or chewed.',
  named
    ? 'ΖΩϹΙΜΗ. Zosime. I think it is a name, and I think it is a woman.'
    : 'A woman, I think. Whoever copied this did not know what she was called.',
]

export const createDesk = (root, { onPatras, onAgain }) => {
  let outcome = null
  let opened = new Set()
  let looking = 'leaf'
  let entry = {}

  const evidence = () =>
    ({
      leaf: () => leaf(outcome),
      notes: () => page('The last leaf.', ...edithsNotes(outcome)),
      letter: () => LETTER,
    })[looking]()

  const look = (what, label) => ({
    label,
    pressed: looking === what,
    go: () => {
      looking = what
      return 'evidence'
    },
  })
  const write = (field, choices, next) =>
    Object.entries(choices).map(([key, label]) => ({
      label,
      go: () => {
        entry[field] = label
        return next
      },
    }))
  const written = () => {
    const words = [entry.place, entry.when, entry.who].filter(Boolean).join(' ')
    return `<p class="entry"><span>Before that:</span> ${words || '…'}</p>`
  }
  const cardSoFar = () => card({ ...TYPED, extra: written() })

  const SCENES = {
    arrive: () => ({
      desk: [NOTE],
      says: 'Pittenhaven Burgh Museum closes in twelve weeks. Cat Baird has been told to count what is left.',
      does: [{ label: 'Take the next card', go: 'needles' }],
    }),
    needles: () => ({
      desk: [
        shelfPlace('1871.12', 'needles', 'Three bone needles on a shelf'),
        card({ number: '1871.12', lines: ['Netting needles, bone.', 'Three.'] }),
      ],
      says: '1871.12. Netting needles, bone. Three.',
      does: [{ label: "They're here", go: 'tongs' }],
    }),
    tongs: () => ({
      desk: [
        shelfPlace('1871.13', 'bare', 'An empty place on the shelf'),
        card({ number: '1871.13', lines: ['Sugar tongs,', 'silver plate.'] }),
      ],
      says: '1871.13. Sugar tongs, silver plate. The place is empty.',
      does: [{ label: 'Write “missing”', go: 'bowl' }],
    }),
    bowl: () => ({
      desk: [shelfPlace('1871.14', 'tongs', 'A pair of sugar tongs on a shelf'), card(TYPED)],
      says: 'Those are not a bowl.',
      does: [
        { label: 'Write “missing”', go: 'cannot' },
        { label: 'Compare the cards', go: 'compare' },
        { label: 'Turn it over', go: 'back' },
      ],
    }),
    cannot: () => ({
      desk: [shelfPlace('1871.14', 'tongs', 'A pair of sugar tongs on a shelf'), card(TYPED)],
      says: 'She picks up the pen. She puts it down again.',
      does: [
        { label: 'Compare the cards', go: 'compare' },
        { label: 'Turn it over', go: 'back' },
      ],
    }),
    compare: () => ({
      desk: [card({ number: '1871.13', lines: ['Sugar tongs,', 'silver plate.'] }), card(TYPED)],
      says: 'Every card from 1871 is handwritten. This one was typed. Nobody here had a typewriter in 1871.',
      does: [{ label: 'Turn it over', go: 'back' }],
    }),
    back: () => ({
      desk: [card({ back: true, lines: [] })],
      says: 'In pencil, very small: E.R. 7. It isn’t one of their numbers.',
      does: [{ label: 'Go and look in the office', go: 'boxes' }],
    }),
    boxes: () => ({
      desk: [
        `<div class="boxes">${[5, 6, 7, 8]
          .map((n) => `<span class="${opened.has(n) ? 'open' : ''}">E.R. ${n}</span>`)
          .join('')}</div>`,
      ],
      says:
        BOXES[[...opened].at(-1)] ??
        'Behind the accounts there are four box files. Nobody has moved them for a very long time.',
      does: [5, 6, 7, 8].map((n) => ({
        label: `Open ${n}`,
        go: () => {
          opened.delete(n)
          opened.add(n)
          return n === 7 ? 'notebook' : 'boxes'
        },
      })),
    }),
    notebook: () => ({
      desk: [
        page(
          'E. Rennie. A history of the bowl, begun at the beginning.',
          'It came out of a wall with some leaves of Greek. I have no Greek. But I can spell, and on the last leaf is a word I know from the atlas.',
          '<b>ΠΑΤΡΑΙ</b>',
          'Patras. So I shall begin there.',
        ),
      ],
      says: 'A notebook. The ink has gone brown.',
      does: [{ label: 'Begin there', go: onPatras }],
    }),
    evidence: () => ({
      desk: [evidence(), cardSoFar()],
      says: 'Edith kept a photograph of the last leaf, her own notes, and one letter. The card has a line to spare.',
      does: [
        look('leaf', 'The last leaf'),
        look('notes', "Edith's notes"),
        look('letter', 'The letter'),
        { label: 'Write on the card', strong: true, go: 'place' },
      ],
    }),
    place: () => ({
      desk: [evidence(), cardSoFar()],
      says: 'Where was it?',
      does: write('place', PLACE, 'when'),
    }),
    when: () => ({
      desk: [evidence(), cardSoFar()],
      says: 'When?',
      does: write('when', WHEN, 'who'),
    }),
    who: () => ({
      desk: [evidence(), cardSoFar()],
      says: 'Who had it?',
      does: write('who', WHO, 'defend'),
    }),
    defend: () => ({
      desk: [evidence(), cardSoFar()],
      says: 'Could she defend that, if somebody asked?',
      does: [
        { label: 'Yes. Leave it.', go: 'end' },
        {
          label: 'Rub it out',
          go: () => {
            entry = {}
            return 'evidence'
          },
        },
      ],
    }),
    end: () => ({
      desk: [shelfPlace('1871.14', 'nothing', 'An empty place on the shelf'), cardSoFar()],
      says: 'She puts the tongs back where they belong. Underneath, there is a ring in the dust. She stands the card beside it. She does not write “missing”.',
      does: [{ label: 'Play again', go: onAgain }],
    }),
  }

  let buttons = []
  const show = (name) => {
    const scene = SCENES[name]()
    buttons = scene.does
    root.dataset.scene = name
    root.innerHTML = `
      <div class="on-desk ${scene.desk.length > 1 ? 'pair' : ''}">${scene.desk.join('')}</div>
      <p class="says" aria-live="polite">${scene.says}</p>
      <div class="does">${scene.does
        .map(
          (b, i) =>
            `<button type="button" data-i="${i}" class="${b.strong ? 'strong' : ''}" ${b.pressed === undefined ? '' : `aria-pressed="${b.pressed}"`}>${b.label}</button>`,
        )
        .join('')}</div>`
  }

  const press = (i) => {
    const button = buttons[i]
    if (!button) return
    const next = typeof button.go === 'function' ? button.go() : button.go
    if (next) {
      show(next)
      root.querySelector('.does button')?.focus({ preventScroll: true })
    }
  }
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-i]')
    if (button) press(Number(button.dataset.i))
  })

  return {
    open: () => {
      opened = new Set()
      entry = {}
      looking = 'leaf'
      root.hidden = false
      show('arrive')
    },
    comeBack: (result) => {
      outcome = result
      entry = {}
      looking = 'leaf'
      root.hidden = false
      show('evidence')
    },
    close: () => {
      root.hidden = true
    },
  }
}
