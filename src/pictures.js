// Small drawings for Cat's desk: objects on the shelf, handwriting and leaves.

// Handwriting is always a picture, never a font. The reader gets the words
// in Cardo; only typed things are legible as themselves.
export const scrawl = (text, { width = 300, colour = '#2b3a55', size = 13, seed = 3 } = {}) => {
  let n = seed
  const random = () => (n = (n * 16807) % 2147483647) / 2147483647
  let x = 2
  let y = size * 1.4
  let path = ''
  for (const word of text.split(' ')) {
    const long = word.length * size * 0.52
    if (x + long > width) {
      x = 2
      y += size * 2.35
    }
    path += `M${x.toFixed(1)} ${y.toFixed(1)}`
    for (const letter of word) {
      const tall = 'bdfhklt'.includes(letter) || letter !== letter.toLowerCase()
      const low = 'gjpqy'.includes(letter)
      const up = (tall ? 1.15 : 0.5) * size * (0.85 + random() * 0.3)
      const down = low ? size * 0.6 : 0
      const w = size * (0.4 + random() * 0.18)
      path += `q${(w * 0.5).toFixed(1)} ${(-up).toFixed(1)} ${(w * 0.62).toFixed(1)} ${(-up * 0.45).toFixed(1)}`
      path += `t${(w * 0.05).toFixed(1)} ${(up * 0.45 + down).toFixed(1)}`
      path += `q${(w * 0.2).toFixed(1)} 1 ${(w * 0.33).toFixed(1)} ${(-down).toFixed(1)}`
      x += w
    }
    x += size * 0.62
  }
  const h = Math.ceil(y + size)
  return `<svg class="scrawl" viewBox="0 0 ${width} ${h}" aria-hidden="true"><path d="${path}" fill="none" stroke="${colour}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}

const THINGS = {
  needles: [0, 1, 2]
    .map(
      (i) =>
        `<g transform="translate(${122 + i * 48} 92) rotate(${-14 + i * 11})"><path d="M0-52q9 14 9 40v52q0 8-9 8t-9-8v-52q0-26 9-40z" fill="#efe6cf" stroke="#9a8d6e" stroke-width="2"/><path d="M0-22v34M-4 36h8" stroke="#9a8d6e" stroke-width="3" fill="none"/></g>`,
    )
    .join(''),
  tongs:
    '<g fill="none" stroke-linecap="round"><path d="M92 128Q70 88 112 74Q176 54 252 72" stroke="#6f7678" stroke-width="13"/><path d="M92 128Q112 146 146 134Q200 116 254 112" stroke="#6f7678" stroke-width="13"/><path d="M92 128Q70 88 112 74Q176 54 252 72" stroke="#dfe4e3" stroke-width="8"/><path d="M92 128Q112 146 146 134Q200 116 254 112" stroke="#dfe4e3" stroke-width="8"/></g><ellipse cx="258" cy="73" rx="17" ry="9" fill="#dfe4e3" stroke="#6f7678" stroke-width="2"/><ellipse cx="260" cy="111" rx="17" ry="9" fill="#dfe4e3" stroke="#6f7678" stroke-width="2"/>',
  bare: '',
  nothing:
    '<ellipse cx="170" cy="112" rx="58" ry="20" fill="#8c978b" opacity=".55"/><ellipse cx="170" cy="112" rx="46" ry="15" fill="#a3ada0"/>',
}

// One place on the museum shelf, with its tied paper tag.
export const shelfPlace = (number, thing, label) => `
  <figure class="place">
    <svg viewBox="0 0 340 210" role="img" aria-label="${label}">
      <rect width="340" height="210" fill="#a3ada0"/>
      <rect y="150" width="340" height="60" fill="#7d887c"/>
      <rect y="150" width="340" height="5" fill="#c3cabd"/>
      <path d="M40 0v150M300 0v150" stroke="#8c978b" stroke-width="8"/>
      ${thing === 'nothing' || thing === 'bare' ? '' : '<ellipse cx="172" cy="146" rx="104" ry="9" fill="#0002"/>'}
      ${THINGS[thing]}
      <g transform="translate(118 162) rotate(-2)">
        <path d="M0 16L14 2h92v30H14z" fill="#e9dfc6" stroke="#b7a982"/>
        <circle cx="13" cy="17" r="3" fill="#7d887c"/>
        <text x="24" y="24" font-family="Cardo, serif" font-size="20" fill="#221c18">${number}</text>
      </g>
    </svg>
  </figure>`

// The last leaf. What can be read depends on the evening in Patras.
export const leaf = ({ whole, named, found }) => {
  const line = (y, w, o = 1) =>
    `<g transform="translate(46 ${y})" opacity="${o}">${scrawl('kai eipen autois en te oikia mou', { width: 900, colour: '#5b3d25', size: 9, seed: y }).replace(/<svg[^>]*>|<\/svg>/g, '')}<rect x="${w}" y="-4" width="400" height="24" fill="#dcc794"/></g>`
  const word = (x, y, text) =>
    `<text x="${x}" y="${y}" font-family="Cardo, serif" font-size="25" letter-spacing="3" fill="#4a2d18">${text}</text>`
  const edge = found
    ? 'M20 176Q60 158 110 172T215 168T340 170V400H20z'
    : whole < 1
      ? 'M20 96Q80 80 140 95T245 92T340 95V400H20z'
      : 'M20 20Q180 12 340 22V400H20z'
  const top = found ? 186 : whole < 1 ? 112 : 34
  const lines = [40, 68, 124, 152, 208, 236, 292, 320]
    .filter((y) => y > top)
    .map((y, i) => line(y, 250 - (i % 3) * 18))
  return `
  <svg class="leaf" viewBox="0 0 360 420" role="img" aria-label="A page of old parchment, written in Greek${whole < 1 ? ', with its upper part gone' : ''}">
    <clipPath id="edge"><path d="${edge}"/></clipPath>
    <path d="${edge}" fill="#0003" transform="translate(5 7)"/>
    <g clip-path="url(#edge)">
      <rect width="360" height="420" fill="#dcc794"/>
      ${lines.join('')}
      ${whole >= 1 ? word(46, 113, 'ΒΙΒΛΙΑ') + word(200, 113, 'ΠΥΡ') : ''}
      ${named ? word(120, 281, 'ΖΩϹΙΜΗ') : ''}
      ${word(96, 372, 'ΠΑΤΡΑΙ')}
    </g>
    ${whole < 1 ? `<path d="${edge.split('V')[0]}" fill="none" stroke="#2c1a10" stroke-width="9" opacity=".8"/>` : ''}
  </svg>`
}

// The back of a leaf, where a ship's notary has written in Latin.
export const leafBack = ({ ship, named }) => {
  const words = [
    'DE CONSTANTINOPOLI',
    'MCCIIII',
    '',
    'MVLIER NOMINE',
    named ? 'CALE' : 'NEMO',
    'CVM SCVTELLA LIGNEA',
    '',
    ship === 'amalfi' ? 'IN AMALFIAM' : 'IN VENETIAS',
  ]
  return `
  <svg class="leaf" viewBox="0 0 360 420" role="img" aria-label="The back of a page, with a few lines of Latin">
    <path d="M20 20Q180 12 340 22V400H20z" fill="#0003" transform="translate(5 7)"/>
    <path d="M20 20Q180 12 340 22V400H20z" fill="#d6c08c"/>
    <path d="M262 400q-14-52 26-74t52-40V400z" fill="#8b6a48" opacity=".5"/>
    ${words
      .map(
        (w, i) =>
          `<text x="42" y="${74 + i * 41}" font-family="Cardo, serif" font-size="20" letter-spacing="1" fill="#3f2a1c">${w}</text>`,
      )
      .join('')}
  </svg>`
}

export const masonsMark = () => `
  <svg class="mark" viewBox="0 0 200 170" role="img" aria-label="A drawing of a mason's mark: an arrow with a bar across it and a small hook">
    <path d="M100 148V28M62 66l38-38 38 38M70 104h60M130 104l16-18" fill="none" stroke="#38404f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`
