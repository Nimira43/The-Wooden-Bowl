// A small runner for scenes: a list of steps, each of which runs once and then
// waits until it is finished.
import { arrived, say, walkTo } from './person.js'

export const createScript = () => {
  let steps = []
  let waited = 0
  const api = {
    play: (list) => {
      steps = list
    },
    // Slip some steps in straight after the one that is running
    next: (list) => steps.splice(1, 0, ...list),
    waited: () => waited,
    run: (dt) => {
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
    },
    wait: (seconds) => ({ until: () => waited >= seconds }),
    act: (run) => ({ run }),
    until: (test) => ({ until: test }),
    walk: (p, to) => ({ run: () => walkTo(p, to), until: () => arrived(p) }),
    line: (p, text, pause) => [
      { run: () => say(p, text) },
      { until: () => waited >= (pause ?? 1.2 + text.length * 0.05) },
    ],
  }
  return api
}
