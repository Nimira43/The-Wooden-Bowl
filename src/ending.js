// What Cat can write on the card, and what the player is told survived.
export const cardEntry = ({ whole, named }) => {
  const who = named ? 'a woman called Zosime' : 'a woman whose name is not known'
  if (whole >= 1) return `Patras, about 303. Left with a neighbour by ${who}.`
  if (whole > 0.5) return `Patras, about 303? Left with a neighbour, perhaps by ${who}.`
  return named ? 'Possibly Patras. A name: Zosime.' : 'Unknown.'
}

export const whatSurvived = ({ whole, found, named, lamp }) => {
  const roll =
    whole >= 1
      ? 'The bowl, and every word of the writing.'
      : found
        ? 'The bowl, and about a third of the writing. The rest went on the fire.'
        : 'The bowl, and most of the writing. The end of it is gone.'
  const name = named ? 'Her name is on a list.' : 'Nobody wrote down her name.'
  return `${roll} ${name}${lamp ? ' There is a light on next door.' : ''}`
}
