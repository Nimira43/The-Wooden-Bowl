// Cat's desk. Each scene is what is on the desk, what she thinks, and what she can do.
import { leaf, leafBack, masonsMark, scrawl, shelfPlace } from './pictures.js'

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

// The Latin side Edith could read for herself.
export const edithOnTheVoyage = ({ papers, named }) => [
  `There should be five papers. ${['', 'There is one.', 'There are two.', 'There are three.', 'There are four.', 'All five are here.'][papers]}`,
  named
    ? 'On the back of one, in Latin: a woman called Kale, with a wooden bowl.'
    : 'On the back of one, in Latin: a woman with a wooden bowl. They asked her name, and wrote down what she said. NEMO. Nobody.',
  '1204. She got out by sea.',
]

// Each time Cat comes back there is something to look at and one line to write.
const CHAPTERS = {
  patras: {
    title: 'Before that',
    says: 'Edith kept a photograph of the last of the papers, her own notes, and one letter. The card has a line to spare.',
    items: (o) => [
      ['The last paper', () => leaf(o)],
      ["Edith's notes", () => page(...edithsNotes(o))],
      ['The letter', () => LETTER],
    ],
    asks: [
      ['Where was it?', ['Patras.', 'Place not known.']],
      ['When?', ['About 303.', 'Date not known.']],
      [
        'Who had it?',
        [
          'Left by a woman called Zosime.',
          'Left by a woman. Name not known.',
          'By whom, not known.',
        ],
      ],
    ],
    then: 'afterPatras',
  },
  kale: {
    title: 'Brought from',
    says: 'The back of one of the papers, in another hand.',
    items: (o) => [
      ['The back of the paper', () => leafBack(o)],
      ["Edith's notes", () => page(...edithOnTheVoyage(o))],
    ],
    asks: [
      ['Where from?', ['Constantinople, 1204.', 'Place not known.']],
      ['Where to?', ['By sea to Amalfi.', 'By sea to Venice.', 'By sea. Port not known.']],
      [
        'Who brought it?',
        [
          'Carried by a woman called Kale.',
          'Carried by a woman who said she was nobody.',
          'By whom, not known.',
        ],
      ],
    ],
    then: 'afterKale',
  },
}

export const createDesk = (root, { onPatras, onKale, onAgain }) => {
  let outcome = null
  let chapter = null
  let opened = new Set()
  let looking = 0
  let asking = 0
  let words = []
  let written = {} // finished lines, by chapter

  const evidence = () => {
    const items = chapter.items(outcome)
    return items[Math.min(looking, items.length - 1)][1]()
  }
  const entryLine = (title, text) => `<p class="entry"><span>${title}:</span> ${text || '…'}</p>`
  const cardSoFar = () =>
    card({
      ...TYPED,
      extra: Object.values(CHAPTERS)
        .filter((c) => written[c.title] || c === chapter)
        .map((c) =>
          entryLine(c.title, c === chapter && words.length ? words.join(' ') : written[c.title]),
        )
        .join(''),
    })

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
          'It came out of a wall with some papers in Greek. I have no Greek. But I can spell, and on the last one is a word I know from the atlas.',
          '<b>ΠΑΤΡΑΙ</b>',
          'Patras. So I shall begin there.',
        ),
      ],
      says: 'A notebook. The ink has gone brown.',
      does: [{ label: 'Begin there', go: onPatras }],
    }),
    evidence: () => ({
      desk: [evidence(), cardSoFar()],
      says: chapter.says,
      does: [
        ...chapter.items(outcome).map(([name], i) => ({
          label: name,
          pressed: looking === i,
          go: () => {
            looking = i
            return 'evidence'
          },
        })),
        { label: 'Write on the card', strong: true, go: 'write' },
      ],
    }),
    write: () => {
      const [question, choices] = chapter.asks[asking]
      return {
        desk: [evidence(), cardSoFar()],
        says: question,
        does: choices.map((text) => ({
          label: text,
          go: () => {
            words.push(text)
            asking += 1
            return asking < chapter.asks.length ? 'write' : 'defend'
          },
        })),
      }
    },
    defend: () => ({
      desk: [evidence(), cardSoFar()],
      says: 'Could she defend that, if somebody asked?',
      does: [
        {
          label: 'Yes. Leave it.',
          go: () => {
            written[chapter.title] = words.join(' ')
            return chapter.then
          },
        },
        {
          label: 'Rub it out',
          go: () => {
            words = []
            asking = 0
            return 'evidence'
          },
        },
      ],
    }),
    afterPatras: () => ({
      desk: [shelfPlace('1871.14', 'nothing', 'An empty place on the shelf'), cardSoFar()],
      says: 'She puts the tongs back where they belong. Underneath, there is a ring in the dust. She stands the card beside it. She does not write “missing”.',
      does: [{ label: 'Turn the page', go: 'voyage' }],
    }),
    voyage: () => ({
      desk: [
        page(
          'Zosime’s roll wore out, so Hermias’s daughter copied it on to five new sheets. Those are the papers.',
          'They went to Constantinople with the bowl, and stayed there for eight hundred and fifty years. On the back of one is a date.',
          '<b>MCCIIII</b>',
          '1204. I know what happened there in that year.',
        ),
      ],
      says: 'The page is stained, as if she had put a cup of tea down on it.',
      does: [{ label: 'Go there', go: onKale }],
    }),
    afterKale: () => ({
      desk: [
        page(
          'I do not know who took it from Italy, or why it came north. I should like to have met them.',
          'It was found in a wall. Somebody put it there. He left this on the stone.',
          masonsMark(),
        ),
        cardSoFar(),
      ],
      says: 'Two lines. Cat has not looked at the clock for an hour.',
      does: [{ label: 'That is as far as it goes for now', go: onAgain }],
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

  const start = (scene) => {
    looking = 0
    asking = 0
    words = []
    root.hidden = false
    show(scene)
  }

  return {
    open: () => {
      opened = new Set()
      written = {}
      chapter = null
      start('arrive')
    },
    comeBack: (which, result) => {
      outcome = result
      chapter = CHAPTERS[which]
      delete written[chapter.title]
      start('evidence')
    },
    close: () => {
      root.hidden = true
    },
  }
}
