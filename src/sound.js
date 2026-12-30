// All sound is made here, with no audio files. The talking is the only
// warning the player ever gets: when it stops, somebody has noticed something.
export const createSound = () => {
  let ctx = null
  let master
  let murmur
  let on = true

  const noise = (seconds) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    return buffer
  }

  const burst = (freq, seconds, gain, type = 'bandpass', delay = 0) => {
    if (!ctx) return
    const t = ctx.currentTime + delay
    const source = ctx.createBufferSource()
    source.buffer = noise(seconds)
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = freq
    const level = ctx.createGain()
    level.gain.setValueAtTime(gain, t)
    level.gain.exponentialRampToValueAtTime(0.001, t + seconds)
    source.connect(filter).connect(level).connect(master)
    source.start(t)
  }

  const loop = (freq, q, gain) => {
    const source = ctx.createBufferSource()
    source.buffer = noise(3)
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = q
    const level = ctx.createGain()
    level.gain.value = gain
    source.connect(filter).connect(level).connect(master)
    source.start()
    return { level, filter }
  }

  const start = () => {
    if (ctx) return
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    ctx = new Audio()
    master = ctx.createGain()
    master.gain.value = on ? 0.7 : 0
    master.connect(ctx.destination)
    loop(420, 0.7, 0.018) // the fire
    murmur = loop(260, 3, 0) // men talking low in the next room
    const wobble = ctx.createOscillator()
    const depth = ctx.createGain()
    wobble.frequency.value = 3.1
    depth.gain.value = 60
    wobble.connect(depth).connect(murmur.filter.frequency)
    wobble.start()
  }

  const talk = (level) => {
    if (murmur) murmur.level.gain.setTargetAtTime(level, ctx.currentTime, 0.15)
  }

  const SOUNDS = {
    knock: () => [0, 0.22, 0.44].forEach((d) => burst(170, 0.12, 1.3, 'lowpass', d)),
    crash: () => {
      burst(700, 0.35, 0.22)
      burst(2400, 0.2, 0.08, 'bandpass', 0.08)
    },
    clatter: () => [0, 0.12, 0.2, 0.26].forEach((d) => burst(900, 0.07, 0.6, 'bandpass', d)),
    rummage: () => [0, 0.5, 1.1, 1.7].forEach((d) => burst(1200, 0.25, 0.16, 'bandpass', d)),
    rustle: () => burst(3800, 0.25, 0.12, 'highpass'),
    put: () => burst(480, 0.09, 0.6),
    take: () => burst(620, 0.08, 0.4),
    fire: () => burst(1500, 0.5, 0.2),
    burn: () => burst(1100, 1.6, 0.3),
    eat: () => burst(1800, 0.1, 0.2),
    write: () => [0, 0.2, 0.36, 0.6].forEach((d) => burst(4200, 0.12, 0.1, 'highpass', d)),
    goat: () => burst(520, 0.35, 0.3),
    question: () => talk(0),
    silence: () => talk(0),
    stage: (stage) => talk([0.075, 0.035, 0][stage]),
    bell: () =>
      [0, 1.1, 2.2].forEach((d) => {
        burst(330, 1.6, 0.9, 'bandpass', d)
        burst(990, 0.9, 0.25, 'bandpass', d)
      }),
    shout: () => burst(620, 0.3, 0.5),
    hooves: () =>
      Array.from({ length: 12 }, (_, i) => i * 0.14).forEach((d) =>
        burst(210, 0.09, 0.9, 'lowpass', d),
      ),
    carve: () => [0, 0.3, 0.6, 1, 1.3].forEach((d) => burst(2600, 0.2, 0.14, 'bandpass', d)),
    sail: () => burst(500, 2.6, 0.3, 'lowpass'),
    crowd: (level) => talk(level),
    phase: (phase) => talk(phase === 'search' ? 0.075 : 0),
  }

  return {
    start,
    play: (name, data) => ctx && SOUNDS[name]?.(data),
    toggle: () => {
      on = !on
      if (master) master.gain.value = on ? 0.7 : 0
      return on
    },
  }
}
