import { S } from './sim'
// Procedural effects. Short filtered impulses share a decaying underwater return.
export function sound(s: Float64Array, cantus: (colour: number) => Float32Array) {
  const memory: AudioBuffer[] = []
  // A low, answered glide moves through the family. Keep it on the effects
  // bus so switching off the score leaves animal communication intact.
  function sing(colour: number, rate: number, pan: number, level: number) {
    if (muted) return
    const source = a.createBufferSource(),
      p = a.createStereoPanner(),
      g = a.createGain()
    source.buffer = memory[colour]
    source.playbackRate.value = rate
    p.pan.value = pan
    g.gain.value = level
    source.connect(p).connect(g)
    g.connect(master)
    g.connect(wet)
    source.start()
  }
  let a: AudioContext,
    master: GainNode,
    rumble: GainNode,
    noise: AudioBuffer,
    wet: DelayNode,
    feedback: GainNode
  let muted = false,
    lastHit = 0,
    beat = 0
  function enable() {
    if (!a) {
      a = new AudioContext()
      // Synthesize once at startup so the first reply can bank and sing
      // together without blocking a frame halfway through a call.
      for (const colour of [0, 1]) {
        const b = a.createBuffer(1, 72000, 24000)
        b.getChannelData(0).set(cantus(colour))
        memory[colour] = b
      }
      master = a.createGain()
      master.connect(a.destination)
      wet = a.createDelay()
      wet.delayTime.value = 0.157
      feedback = a.createGain()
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
  // Original modal score. Each eight-step breath leaves space for the
  // animal calls. The mirrored sea plays the coast contour backwards.
  let music = true
  let nextNote = 0,
    pulse = 0
  function score(stage: number) {
    if (!music || a.currentTime < nextNote || muted) return
    const procession = stage === 13 || stage === 20 || stage === 21
    const danger = s[190] > 0 || s[200] > 0 || stage === 18 || stage === 19
    const mirror = stage === 17
    const deep = s[26] > 0.45
    const i = pulse++ % 16
    nextNote = a.currentTime + (danger ? 0.265 : deep ? 0.59 : 0.45)
    if (stage === 0 || s[6] < 0.27 || stage === 15 || (s[179] > 0 && s[179] < 4)) return
    const root = stage === 21 ? 146.83 : danger ? 82.41 : deep ? 98 : 110
    const notes = danger
      ? [0, 1, 7, 8, 12, 15, 19]
      : deep
        ? [0, 7, 10, 14, 17, 20, 26]
        : [0, 7, 14, 16, 19, 23, 26]
    const contour = [2, 4, -1, 3, 1, -1, 5, -1, 4, -1, 2, 6, -1, 3, -1, -1]
    const play = (semitones: number, level: number, duration: number, attack: number) => {
      const n = a.createOscillator(),
        g = a.createGain(),
        start = a.currentTime
      n.type = 'sine'
      n.frequency.value = root * 2 ** (semitones / 12)
      g.gain.setValueAtTime(0, start)
      g.gain.linearRampToValueAtTime(level, start + attack)
      g.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      n.connect(g)
      g.connect(master)
      g.connect(wet)
      n.start()
      n.stop(start + duration + 0.02)
    }
    // Ice answers in high, widely separated pairs. Under the gallery
    // the answering voice folds back on the same intervals.
    if ((stage >= 9 && stage <= 12) || stage === 17 || stage === 19) {
      const shelf = stage <= 12
      nextNote = a.currentTime + (shelf ? 0.62 : stage === 19 ? 0.34 : 0.54)
      const pair = [0, 9, 16, 23, 19, 14, 7, 2]
      if (i % 8 === 0) play(stage === 19 ? -13 : -12, 0.062, 5.8, 1.1)
      if (i % 2 === 0 && s[20] > 1.5) {
        const n = pair[shelf ? i / 2 : 7 - i / 2] + (stage === 12 ? 7 : 0)
        play(n, 0.041, 3.8, 0.24)
        play(n + (shelf ? 19.03 : 7.04), 0.017, 2.8, 0.05)
      }
      return
    }
    if (procession) {
      // Long bowed harmonics over a moving bass. Leave room after a call.
      nextNote = a.currentTime + (stage === 21 ? 0.83 : 0.74)
      if (s[20] < 2.9 || (stage === 20 && s[280] !== 2)) return
      const answer = stage === 21
      const line = answer ? [7, 14, 16, 9, 12, 19, 16, 14] : [0, 7, 14, 11, 9, 4, 7, 2]
      if (i === 0 || i === 8) {
        const bass = i === 0 ? -12 : answer ? -17 : -15
        play(bass, 0.077, 7.6, 1.25)
        play(bass + 7.03, 0.036, 6.5, 1.7)
      }
      if (i % 2 === 0 && i !== 6) {
        const step = line[i / 2]
        play(step, 0.043, 4.1, 0.65)
        play(step + 12.06, 0.016, 3.4, 1.1)
        play(step + 19, 0.009, 2.7, 0.41)
      }
      return
    }
    if (i % 4 === 0) {
      const base = i === 8 ? (deep ? -2 : -5) : 0
      play(base, 0.092, danger ? 1.2 : 4, 0.23)
      play(base + 7, 0.043, 3, 0.4)
    }
    const j = contour[mirror ? 15 - i : i]
    if (j >= 0) {
      play(notes[j] + (danger ? 0 : 12), 0.047, danger ? 0.5 : 2.7, 0.035)
      play(notes[j] + 24.04, 0.015, 1, 0.018)
    }
  }
  function tick() {
    if (!a) return
    const dt = 1 / 120
    const stage = s[108],
      cue = s[112]
    score(stage)
    const age = s[20],
      spectral = stage === 15 || stage === 18 || stage === 20 || stage === 21
    if (stage === 13 || spectral) {
      const east = Math.sin(s[8] * 0.21) * 0.55
      if (age >= 0.48 && age < 0.48 + dt) sing(0, spectral ? 0.78 : 1, east, 0.24)
      if (age >= 1.62 && age < 1.62 + dt) sing(1, spectral ? 1.32 : 1.15, -east - 0.19, 0.135)
      if (stage === 13 && age > 5 && s[8] % 14 < dt) sing(0, 0.91, -0.48, 0.15)
    }
    if (s[7] && s[27] > 0 && stage > 0) voice(520, 2110, 1.42, 0.35, 0, true)
    if (stage === 3 && s[1] < 17 && (s[8] + 5.9) % 8.2 < dt)
      voice(130, 39, 3.4, 0.28 * (1 - s[1] / 17), 0, true)
    if (stage === 16 && s[16] >= 0.45 && s[16] < 0.45 + dt) {
      voice(62, 31, 3.1, 0.25)
      voice(126, 87, 2.4, 0.12, 0.29)
    }
    if (stage === 9 && s[8] % 8 < dt) voice(1100, 47, 2, 0.16, 0, true, -6)
    if (s[181] === 0) voice(640, 34, 0.47, 0.47, 0, true)
    if (cue === 67) call(268, 1204 - s[0])
    if (cue === 68) voice(420, 36, 1.7, 0.41, 0, true)
    if (cue === 53 || cue === 54) {
      voice(214, 86, 1.8, 0.38)
      voice(1780, 70, 0.72, 0.46, 0, true)
    }
    if (cue === 55 || cue === 56 || cue === 60 || cue === 61) voice(284, 26, 1.45, 0.52, 0, true)
    if (cue === 58 || cue === 59 || cue === 66) voice(67, 34, 2.7, 0.57, 0, true)
    if (cue === 57) voice(124, 490, 0.6, 0.4)
    if (
      stage === 20 &&
      (cue === 62 ||
        cue === 63 ||
        cue === 64 ||
        cue === 65 ||
        ((!s[280] || s[287]) && s[8] % 5 < dt))
    )
      call(498, s[281] - s[0])
    if (cue === 48) voice(83, 735, 0.88, 0.33, 0, false, s[239] - s[0])
    if (cue === 49 || cue === 50 || cue === 45) voice(1490, 44, 0.75, 0.6, 0, true)
    if (cue === 46 || cue === 47 || cue === 52) call(cue === 46 ? 432 : 198, s[230] - s[0])
    if (cue === 38 || cue === 39) voice(950, 68, 0.56, 0.48, 0, true)
    if (cue === 40 || cue === 41) call(338, -4)
    if (stage === 4 && !s[205] && s[8] % 4 < dt) call(338, 259 - s[0])
    if (s[16] < 1.2)
      for (let i = 0; i < 16; i += 3) {
        const d = s[208 + i]
        if (d < 36 && s[16] >= d / 33 && s[16] < d / 33 + dt)
          voice(1750 - d * 23, 328, 0.14, 0.04, 0, false, Math.cos((i * Math.PI) / 8) * d)
      }
    if (cue === 33 || (cue === 25 && s[S.Giant])) voice(152, 37, 3, 0.41, 0.17)
    if (cue === 34) {
      call(652, -6)
      voice(730, 48, 2, 0.43, 0.3)
    }
    if (s[30] > 4 || cue === 24) {
      voice(1040, 871, 0.43, 0.19)
      voice(513, 450, 0.64, 0.11, 0.17)
    }
    if (stage === 13 && s[8] % 7 < dt) voice(132, 48, 4, 0.26, 0, false, 8)
    if (stage === 14 && s[8] % 0.5 < dt) voice(280, 65, 1, 0.2, 0, true, 1024 - s[0])
    if (stage === 15 && !s[S.SingerFree]) {
      if (s[S.PassageTime] % 4 < dt) call(510, 1160 - s[0])
      if ((s[S.PassageTime] + 2) % 4 < dt) call(511, 1160 - s[0])
      if (s[S.FalseEcho] > 0 && s[16] >= s[S.FalseEcho] && s[16] < s[S.FalseEcho] + dt)
        voice(313, 43, 2.45, 0.46)
      if (s[S.TrueEcho] > 0 && s[16] >= s[S.TrueEcho] && s[16] < s[S.TrueEcho] + dt)
        voice(820, 480, 0.36, 0.24)
    }
    if (stage === 16 && s[S.PassageTime] % 2 < dt) voice(77, 32, 1.6, 0.34)
    if (stage === 17 && !s[S.GlassOpen] && s[S.PassageTime] % 3 < dt) call(421, -7)
    if (cue === 20 || cue === 26 || cue === 27) voice(1600, 44, 1.22, 0.8, 0, true)
    if (cue === 22) voice(103, 34, 3, 0.43, 0.75)
    if (cue === 23 || cue === 24 || cue === 28 || cue === 30) voice(3100, 120, 1.6, 0.53, 0, true)
    if (stage === 19 && s[S.Witness] < 2) {
      if (s[S.GazeTime] >= 2.8 && s[S.GazeTime] < 2.8 + dt) voice(180, 1380, 1.4, 0.31)
      if (s[S.GazeTime] >= 4.2 && s[S.GazeTime] < 4.2 + dt) voice(3600, 53, 0.98, 0.55, 0, true)
    }
    if (cue === 29) voice(1300, 411, 0.84, 0.31)
    if (cue === 21 || cue === 25 || cue === 31 || cue === 32) {
      call(337, 5)
      voice(760, 311, 1.4, 0.23, 0.34, false, -6)
      voice(254, 570, 1.86, 0.19, 0.62, false, 6)
    }
    if (s[S.Time] % 0.1 < dt) {
      feedback.gain.setTargetAtTime(0.15 + 0.24 * s[510], a.currentTime, 0.35)
      rumble.gain.setTargetAtTime(
        s[S.CaptureTime] > 0 && s[S.CaptureTime] < 3
          ? 0.008
          : s[7]
            ? 0.06
            : 0.28 +
              0.013 * Math.hypot(s[2], s[3]) +
              0.21 * s[505] +
              0.13 * s[509] +
              Math.abs(s[35]) * 0.014,
        a.currentTime,
        0.13,
      )
    }
    if (s[S.Haunt] === 0) {
      voice(164, 61, 2.6, 0.18)
      voice(322, 116, 2.3, 0.065, 0.31)
    }
    if (s[S.Stage] >= 9 && stage <= 12 && s[S.CalfCall] >= 0 && s[S.CalfCall] < dt)
      call(652, s[S.CalfX] - s[0])
    if (s[S.Cue] === 8) {
      voice(3400, 150, 1.2, 0.89, 0, true)
      voice(900, 78, 0.47, 0.21)
    }
    if (s[S.Cue] === 9) {
      call(337, 6)
      voice(1200, 3600, 0.82, 0.3, 0.6, true)
    }
    if (s[S.Cue] === 16 || s[S.Cue] === 18) {
      voice(780, 90, 0.67, 0.4, 0, true)
      voice(370, 1100, 0.8, 0.12, 0.17)
    }
    if (s[S.Cue] === 17 || (s[155] > 100.8 && s[155] < 101 && s[108] === 5))
      voice(900, 140, 0.8, 0.17)
    if (s[S.Cue] === 11 || s[S.Cue] === 14) voice(240, 31, 1.6, 0.73, 0, true)
    if (s[S.Cue] === 12) voice(85, 510, 0.75, 0.26)
    if (s[S.Cue] === 13) voice(2400, 155, 0.57, 0.62, 0, true)
    if (s[S.Cue] === 10 || s[S.Cue] === 13) {
      voice(890, 70, 0.55, 0.48, 0, true)
      call(724, 4)
    }
    if (s[108] === 7 && s[138] < 1 && s[8] % 4 < dt) call(238, s[139] - s[0])
    if (s[S.Cue] === 1) call(538, 5)
    if (s[S.Cue] === 3) for (let i = 0; i < 6; i++) voice(1400, 300 + i * 82, 0.42, 0.046, 0.09 * i)
    if (s[S.Cue] === 4 || s[S.Cue] === 7) {
      for (let j = 1; j <= 3; j++) voice(69 * j, 124 * j, 3, 0.21 / j, j * 0.17)
      if (s[S.Cue] === 7)
        for (let i = 0; i < 5; i++) voice(250 + i * 90, 720, 0.9, 0.075, 0.4 + i * 0.36)
    }
    if (s[S.Cue] === 5) {
      voice(42, 215, 1.48, 0.32)
      voice(380, 88, 1.4, 0.62, 0, true)
    }
    if (s[S.Cue] === 6) {
      voice(1450, 130, 2.5, 0.86, 0, true)
      voice(97, 26, 2, 0.63)
    }
    if (s[35] < 0 && s[8] % 3.47 < dt) voice(203, 48, 2.65, 0.82, 0, true)
    if (s[0] > 320 && s[8] % 4.9 < dt) voice(160, 50, 2.8, 0.079)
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
    setMusic(on: boolean) {
      music = on
    },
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
