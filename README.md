# The Wooden Bowl: first prototype

Cat's desk in Pittenhaven, then Hermias in Patras (303), then Kale in
Constantinople (1204), with a line of the card written after each. The title
screen can also start you at either of the two past episodes.

Hermias's house in Patras, 303. One evening, one bowl, officials at the door.
It exists to answer one question: is it tense to act normally while somebody
looks at you, with nothing to tell you how you are doing?

## Run it

    npm install
    npm run dev

`npm run build` checks the words, runs the tests and writes one self-contained
file to `dist/index.html`.

## Controls

- Arrow keys or WASD to walk, Shift to hurry, or click or tap to walk somewhere
- E for the bowl, R for the roll, F for ordinary chores
- The key above Tab (backquote) shows the hidden notice number, for playtesting

## Where things are

- `src/config.js`: every number worth tuning
- `src/house.js`: the map, the hiding places and the soldier's route
- `src/game.js`: all the rules, with no browser code, so tests can play whole evenings
- `src/geometry.js`, `src/person.js`: walls, sight lines, route finding, walking
- `src/kale/`: Constantinople, with its own maps, rules and drawing
- `src/camera.js`, `src/script.js`: shared between episodes
- `src/draw.js`, `src/sound.js`: drawing and sound, both made in code
- `src/desk.js`: every scene at Cat's desk, as plain data
- `src/pictures.js`: shelf objects, handwriting and the old leaf, all drawn in code
- `test/game.test.js`: fifteen tests, mostly full playthroughs

## House rules

- The object is always `bowl`. `npm run words` fails the build if the word we
  never write turns up. The two bowls are `bowlA` and `bowlB`.
- Cardo is the only font, except on things that were really typed.
- Nothing in the game says you have been noticed. People do.

## How each hiding place works (spoilers)

| Place     | Danger                          | What heads it off                          |
| --------- | ------------------------------- | ------------------------------------------ |
| Bed       | It is the first place they look | Send Kalliope to bed                       |
| Shelf     | He reaches for a jug            | Set out some wine                          |
| Kindling  | He's cold, and feeds the fire   | Feed it yourself                           |
| Olive jar | He helps himself                | Use the bowl as a lid, or offer him olives |
| Woodpile  | The goat                        | Feed the goat                              |

## Kale (spoilers)

- One speech bubble starts each job: the church, the papers, the fall, the docks. There is no other help.
- The papers are Andrew's story: the roll from Patras, copied out by Kalliope.
- A soldier stops her. Showing him the bowls is safe. Clinging on drops a paper, which can be picked up.
- After the horse she needs both bowls and at least one paper. The rest are worth having, and start to burn after about 30 seconds.
- After the horse, the two rims are shown side by side, and nobody says which bowl was hers.
- The player puts one bowl on one boat and leaves on the other. Any choice works, and the game never says that it matters. The left boat is for Amalfi and the right for Venice.
- A clerk asks her name. Kale or Nobody: whichever she says is what Edith reads.
- `outcome.kept`, `outcome.ship`, `outcome.papers` and `outcome.named` are what later episodes need. The real bowl, `bowlB`, has two nicks.
