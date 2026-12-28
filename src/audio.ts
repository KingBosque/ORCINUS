import { S } from './sim'
// Procedural effects. Short filtered impulses share a decaying underwater return.
export function sound(s: Float64Array) {
  let a: AudioContext, master: GainNode, rumble: GainNode, noise: AudioBuffer, wet: DelayNode
  let muted = false,
    lastHit = 0,
    beat = 0
  function enable() {
    if (!a) {
      a = new AudioContext()
      master = a.createGain()
      master.connect(a.destination)
      wet = a.createDelay()
      wet.delayTime.value = 0.157
      const feedback = a.createGain()
      feedback.gain.value = 0.22
      wet.connect(feedback)
      feedback.connect(wet)
      feedback.connect(master)
      noise = a.createBuffer(1, a.sampleRate * 3, a.sampleRate)
      const b = noise.getChannelData(0)
      for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1
      const source = a.createBufferSource(),
        filter = a.createBiquadFilter()
      source.buffer = noise
      source.loop = true
      filter.frequency.value = 290
      rumble = a.createGain()
      rumble.gain.value = 0.29
      source.connect(filter).connect(rumble).connect(master)
      source.start()
    }
    master.gain.value = muted ? 0 : 0.68
    void a.resume()
  }
  function voice(
    f: number,
    to: number,
    d: number,
    volume: number,
    delay = 0,
    wind = false,
    pan = 0,
  ) {
    if (!a || muted) return
    const start = a.currentTime + delay
    const g = a.createGain(),
      p = a.createStereoPanner()
    p.pan.value = Math.tanh(pan / 9)
    g.gain.setValueAtTime(0, start)
    g.gain.linearRampToValueAtTime(volume, start + Math.min(0.048, d * 0.15))
    g.gain.exponentialRampToValueAtTime(0.0001, start + d)
    g.connect(p)
    p.connect(master)
    p.connect(wet)
    if (wind) {
      const src = a.createBufferSource(),
        filter = a.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(f, start)
      filter.frequency.exponentialRampToValueAtTime(to, start + d)
      src.buffer = noise
      src.connect(filter).connect(g)
      src.start(start)
      src.stop(start + d)
    } else {
      const src = a.createOscillator()
      src.frequency.setValueAtTime(f, start)
      src.frequency.exponentialRampToValueAtTime(to, start + d)
      src.connect(g)
      src.start(start)
      src.stop(start + d)
    }
  }
  function call(f: number, pan: number) {
    for (const m of [1, 2, 3]) {
      voice(f * m, f * 1.65 * m, 0.47, 0.095 / m, 0, false, pan)
      voice(f * 1.51 * m, f * 0.79 * m, 0.68, 0.079 / m, 0.29, false, pan)
    }
  }
  function tick() {
    if (!a) return
    const dt = 1 / 120
    if (s[S.Time] % 0.1 < dt)
      rumble.gain.setTargetAtTime(
        s[7] ? 0.06 : 0.28 + 0.026 * Math.hypot(s[2], s[3]),
        a.currentTime,
        0.13,
      )
    if (s[S.Entry] || s[S.Launch]) {
      voice(1100, 100, 1.5, s[S.Entry] ? 1.25 : 0.58, 0, true)
      voice(114, 30, 0.68, s[S.Entry] ? 0.36 : 0.13)
    }
    if (s[S.FishHit] > 2) voice(1200, 190, 0.28, 0.42, 0, true)
    if (s[S.Breath]) voice(900, 3300, 0.93, 0.45, 0, true)
    if (s[29] + s[30] > 2 && a.currentTime - lastHit > 0.15) {
      voice(s[30] ? 182 : 74, 36, 0.43, Math.min(0.39, (s[29] + s[30]) * 0.03))
      lastHit = a.currentTime
    }
    if (s[16] === 0) for (let j = 0; j < 6; j++) voice(2800, 750, 0.029, 0.15, j * 0.038)
    if (s[19] && s[16] >= 2 * s[32] && s[16] < 2 * s[32] + dt)
      voice(1100 / s[19], 230 / s[19], 0.37, 0.12, 0, false, s[17] - s[0])
    if (s[20] === 0) call(421, 0)
    if (s[25] >= 0 && s[25] < dt) call(338, s[21] - s[0])
    if (s[6] < 0.24 && a.currentTime > beat) {
      voice(76, 36, 0.31, 0.33)
      voice(65, 31, 0.26, 0.24, 0.19)
      beat = a.currentTime + 0.53 + 2.5 * s[6]
    }
  }
  return {
    enable,
    tick,
    pause: () => {
      if (a) void a.suspend()
    },
    toggle() {
      muted = !muted
      enable()
      return muted
    },
  }
}
