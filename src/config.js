// Everything worth tuning while playtesting lives here. Times are in seconds.
export const PLAYER = { walk: 118, run: 205, reach: 52 }

export const NEXT_DOOR = {
  beforeTheyCome: 3,
  searchStops: 6,
  pausePerStop: 5.2,
}

export const SEARCH = {
  settle: 1.1,
  look: 2.6,
  patienceAtDoor: 6,
  patienceForAnswer: 8,
}

export const HOME = {
  longest: 80, // Zosime knocks by now, whatever you have done
  afterChores: 4, // or this soon after the last chore
}

export const AFTER = { nudge: 28 }

// "Notice" runs from 0 to 100 and is never shown to the player.
export const NOTICE = {
  headTurn: 32, // somebody looks up
  silence: 62, // the talking stops
  caught: 100, // the soldier goes straight to what you are protecting
  afterCaught: 40,
  fade: 1.6, // per second, when nothing is wrong
  running: 13, // per second
  hovering: 8, // per second, standing by the roll with nothing to do
  frozen: 2.2, // per second, standing still for too long
  frozenAfter: 7,
  hoverAfter: 1.6,
  carryingRoll: 200, // per second
  movedInView: 34,
  oddBowl: 18,
  childGlance: 15,
  friend: 16,
  noAnswer: 14,
  chore: -13,
  offer: -22,
  sitting: -5, // per second
}

// How long people look at you, and then at whatever gave you away.
// Then the clerk walks over to see for himself.
export const CHECK = { look: 2.4, again: 12 }

export const GAZE = { you: 0.75, cause: 1.7, again: 4.5 }

export const CHILD = { glanceEvery: 8, glanceFor: 1.7, speed: 62 }
