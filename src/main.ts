import { prepareWhale } from './leviathan'
import { bearing, titles, shoreCues } from './story'
import { simulation, S, stick } from './sim'
import { scene } from './scene'
import { sound } from './audio'
declare const WASM: string,
  REEF: string,
  SKY: string,
  VESPER: string,
  FOREST: string,
  SOUND: string,
  STORM: string,
  FALL: string,
  DAWN: string,
  ICE: string,
  POOL_ART: string,
  COAST_ART: string,
  OTHER_ART: string,
  ABYSS_ART: string
const el = (id: string) => document.getElementById(id)!
const checked = (id: string) => (el(id) as HTMLInputElement).checked
const canvas = document.querySelector('canvas')!
async function image(url: string) {
  const im = new Image()
  im.src = url
  await im.decode()
  return im
}
async function start() {
  const world = simulation(Uint8Array.from(atob(WASM), (v) => v.charCodeAt(0)))
  const { s } = world
  const options = new URLSearchParams(location.hash.slice(1))
  const modes = ['legacy', 'mesh', 'paint', 'hybrid'] as const
  const mode = modes.find((name) => name === options.get('look')) ?? 'hybrid'
  const samples: Record<string, number> = { pool: 0, coast: 2, abyss: 5, other: 6 }
  titles.forEach((_, i) => {
    samples['chapter' + i] = i
  })
  const sample = Object.keys(samples).find((name) => name === options.get('scene'))
  const [reef, sky, ...plates] = await Promise.all(
    [
      REEF,
      SKY,
      STORM,
      FALL,
      DAWN,
      ICE,
      ...(mode === 'hybrid' || mode === 'paint'
        ? [POOL_ART, COAST_ART, OTHER_ART, ABYSS_ART, FOREST, SOUND, VESPER]
        : []),
    ].map(image),
  )
  const picker = el('benchmark') as HTMLSelectElement
  const chapters = document.createElement('optgroup')
  chapters.label = 'Chapter replay · separate progress'
  titles.forEach((title, i) => chapters.append(new Option(title, 'chapter' + i)))
  picker.append(chapters)
  picker.value = sample ?? ''
  picker.onchange = () => {
    if (picker.value) options.set('scene', picker.value)
    else options.delete('scene')
    location.hash = options.toString()
    location.reload()
  }
  const view = scene(canvas, world, reef, sky, plates, mode),
    audio = sound(s, world.cantus)
  const keys = new Set<string>()
  let playing = false,
    menu = false,
    last = performance.now(),
    lastButtons: boolean[] = [],
    touchX = 0,
    touchY = 0
  let hint = '',
    until = 0,
    gate = false,
    out = false,
    answered = false
  const input = { x: 0, y: 0, boost: 0, brake: 0, ping: false, call: false }
  function resize() {
    const cap = checked('low') ? 960 : 1800
    const pixel = Math.min(devicePixelRatio, cap / Math.max(innerWidth, innerHeight))
    canvas.width = Math.round(innerWidth * pixel)
    canvas.height = Math.round(innerHeight * pixel)
  }
  function clear() {
    keys.clear()
    touchX = touchY = 0
    input.brake = input.boost = 0
    input.ping = input.call = false
    el('thumb').style.transform = ''
  }
  const key = 'orcinus.v2.passage'
  let haunts = 0
  let freed = false
  let giant = false
  let bluefin = false
  let rescued = false
  let spiral = 0
  function rememberSpiral(value: number) {
    spiral = value
    try {
      if (!sample) localStorage.setItem(key + '.spiral', String(value))
    } catch {}
  }
  let saved = 0,
    stage = -1,
    announced = 0
  try {
    if (!sample) {
      spiral = Number(localStorage.getItem(key + '.spiral'))
      haunts = Number(localStorage.getItem(key + '.haunts')) & 31
      freed = localStorage.getItem(key + '.freed') === '1'
      giant = localStorage.getItem(key + '.giant') === '1'
      bluefin = localStorage.getItem(key + '.bluefin') === '1'
      rescued = localStorage.getItem(key + '.seal') === '1'
      const value = Number(localStorage.getItem(key))
      if (Number.isInteger(value) && value > 0 && value < titles.length) saved = value
    }
  } catch {}
  function title() {
    el('begin').textContent = sample ? 'Play selection' : saved ? 'Continue' : 'Begin'
    el('new').hidden = Boolean(sample) || !saved
  }
  function chapter() {
    stage = s[S.Stage]
    announced = s[8]
    el('chapter').innerHTML =
      '<small>' +
      [
        'I',
        'II',
        'III',
        'IV',
        'V',
        'VI',
        'VII',
        'VIII',
        'IX',
        'X',
        'X',
        'XI',
        'XII',
        'XIII',
        'XIV',
        'XV',
        'XVI',
        'XVII',
        'XVIII',
        'XIX',
        'XX',
        'CODA',
      ][stage] +
      '</small>' +
      titles[stage]
    if (stage > saved) {
      saved = stage
      try {
        if (!sample) localStorage.setItem(key, String(saved))
      } catch {}
    }
  }
  function show() {
    title()
    el('bearing').textContent = playing ? titles[s[S.Stage]] + ' · ' + bearing(s) : ''
    for (const id of ['title', 'bar']) el(id).hidden = playing || menu
    el('hud').hidden = !playing || menu
    el('touch').hidden = !playing || menu || !navigator.maxTouchPoints
    el('menu').hidden = !menu
    el('restart').hidden = el('quit').hidden = !playing
    el('resume').textContent = playing ? 'Resume' : 'Back'
    if (menu) {
      clear()
      audio.pause()
      el('resume').focus()
    } else if (playing) audio.enable()
  }
  function message(text: string, seconds = 4) {
    hint = text
    until = s[8] + seconds
  }
  function begin(point = sample ? samples[sample] : saved) {
    clear()
    playing = true
    menu = false
    gate = out = point > 0
    answered = point > 1
    world.resume(point)
    for (let i = 0; i < 4; i++) if (point >= [3, 8, 11, 13][i]) s[235 + i] = (haunts >> i) & 1
    if (point >= 17 && haunts & 16) s[246] = 1
    if (point >= 18 && freed) s[207] = 1
    if (point >= 13 && giant) s[S.Giant] = 20
    if (point >= 3 && bluefin) s[150] = 1
    if (point >= 7 && spiral) {
      s[S.SpiralX] = 582
      if (spiral === 2) s[S.Shaft] = 5
    }
    if (rescued && point >= 3) s[43] = 7
    chapter()
    view.reset()
    show()
    if (point) message(bearing(s))
    else
      message(
        navigator.maxTouchPoints
          ? 'Swim right toward the gate'
          : 'Swim with WASD, arrows or left stick   ·   Hold Shift or RT to surge',
        6,
      )
  }
  function pause() {
    menu = !menu
    show()
  }
  function mute() {
    const muted = audio.toggle()
    ;(el('mute') as HTMLInputElement).checked = muted
    document.querySelector('#sound span')!.textContent = muted ? 'Sound off' : 'Sound on'
    if (menu) audio.pause()
  }
  const button = el('begin') as HTMLButtonElement
  if (mode === 'hybrid' && !checked('low') && !options.has('study')) prepareWhale()
  button.disabled = false
  title()
  button.onclick = () => begin()
  el('new').onclick = () => {
    if (sample) return
    rescued = false
    bluefin = false
    giant = false
    haunts = 0
    freed = false
    rememberSpiral(0)
    saved = 0
    try {
      localStorage.removeItem(key + '.haunts')
      localStorage.removeItem(key + '.freed')
      localStorage.removeItem(key + '.giant')
      localStorage.removeItem(key + '.bluefin')
      localStorage.removeItem(key + '.seal')
      localStorage.removeItem(key)
    } catch {}
    begin(0)
  }
  el('mute').onchange = el('sound').onclick = mute
  el('help').onclick = el('pause').onclick = el('resume').onclick = pause
  el('restart').onclick = () => begin(stage)
  el('quit').onclick = () => {
    playing = menu = false
    world.reset()
    view.reset()
    show()
  }
  el('music').onchange = () => audio.setMusic(checked('music'))
  el('low').onchange = resize
  el('steady').toggleAttribute('checked', matchMedia('(prefers-reduced-motion: reduce)').matches)
  function press(code: string) {
    keys.add(code)
    if (code === 'KeyE') input.ping = true
    if (code === 'KeyQ') input.call = true
  }
  window.onkeydown = (e) => {
    if (e.repeat) return
    if (e.code === 'Escape') {
      pause()
      return
    }
    if (e.code === 'KeyM') {
      mute()
      return
    }
    if (menu) return
    if (!playing) {
      if (e.code === 'Enter' && document.activeElement === document.body) begin()
      return
    }
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    press(e.code)
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onblur = () => {
    clear()
    if (playing && !menu) pause()
  }
  window.onresize = resize
  resize()
  const pad = el('stick')
  function drag(e: PointerEvent) {
    const b = pad.getBoundingClientRect()
    ;[touchX, touchY] = stick((e.clientX - b.left - 52) / 42, (e.clientY - b.top - 52) / 42)
    el('thumb').style.transform = 'translate(' + touchX * 34 + 'px,' + touchY * 34 + 'px)'
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    drag(e)
  }
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) drag(e)
  }
  pad.onlostpointercapture = () => {
    touchX = touchY = 0
    el('thumb').style.transform = ''
  }
  for (const b of document.querySelectorAll<HTMLElement>('[data-key]')) {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId)
      press(b.dataset.key!)
    }
    b.onlostpointercapture = () => keys.delete(b.dataset.key!)
  }
  const down = (a: string, b: string) => +(keys.has(a) || keys.has(b))
  function controls() {
    const g = Array.from(navigator.getGamepads?.() ?? []).find((g) => g?.connected)
    const buttons = g?.buttons.map((b) => b.pressed) ?? []
    const edge = (i: number) => buttons[i] && !lastButtons[i]
    if (edge(9) || (edge(0) && (!playing || menu))) {
      if (!playing && !menu) begin()
      else pause()
    }
    if (playing && !menu) {
      if (edge(2)) input.ping = true
      if (edge(3)) input.call = true
      const [x, y] = stick(g?.axes[0] ?? 0, g?.axes[1] ?? 0)
      input.x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') || touchX || x
      input.y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp') || touchY || y
      input.boost = down('ShiftLeft', 'ShiftRight') || g?.buttons[7]?.value || 0
      input.brake = +keys.has('Space') || g?.buttons[6]?.value || 0
    }
    lastButtons = buttons
  }
  function events() {
    if (s[S.Stage] !== stage) {
      chapter()
      message(bearing(s), 3)
    }
    if (s[S.Cue] === 15) message('Your companion dives to cut off the eastern channel', 3)
    if (s[S.Cue] === 16) {
      bluefin = true
      try {
        if (!sample) localStorage.setItem(key + '.bluefin', '1')
      } catch {}
      message('The bluefin turns into your jaws. Rise with your companion.', 4)
    }
    if (s[S.Cue] === 17) message('It slips beneath you. Wait in the western kelp and call.', 4)
    if (s[S.Cue] === 18) message('The stone parts above you', 2)
    if (s[S.Cue] === 6) rememberSpiral(s[S.SpiralX] ? 1 : 0)
    if (s[S.Cue] === 14) rememberSpiral(2)
    if (s[S.Cue] === 14) message('A voice rises through the broken reef', 3)
    if (s[S.Cue] === 11) message('The hunter flees. A great spiral stirs to the left.', 4)
    if (s[S.Cue] === 13) message('The ice gives a little. Swim up through the crack.', 4)
    if (s[S.Cue] === 10) {
      rescued = true
      try {
        if (!sample) localStorage.setItem(key + '.seal', '1')
      } catch {}
    }
    if (s[S.Cue] === 10) message('The seal slips free. Follow the current.', 3)
    if (s[S.Cue] === 1 && s[127] === 1) message('A salmon breaks away. Call your companion.', 4)
    else if (s[S.Cue] === 1) message('The shoal scatters. Your companion turns east.', 3)
    if (s[S.Cue] === 2) message('The call from beneath the pen', 3)
    if (s[S.Cue] === 5) message('Dodge or surge head-on into its jaws', 1.45)
    if (s[S.Cue] === 6) message('The amber breaks', 2)
    if (s[S.Cue] === 7) message('The pod turns toward the rising light', 4)
    if (s[S.Cue] === 8) message('A little breath beside your own', 2.5)
    if (s[S.Cue] === 9) message('Together again   ·   Beyond the ice, a much larger voice', 5)
    if (s[S.Cue] === 41) {
      freed = true
      try {
        if (!sample) localStorage.setItem(key + '.freed', '1')
      } catch {}
    }
    if (s[S.Cue] === 33) {
      giant = true
      try {
        if (!sample) localStorage.setItem(key + '.giant', '1')
      } catch {}
    }
    if (s[S.Cue] === 46 || s[S.Cue] === 47 || s[S.Cue] === 52) {
      if (s[246]) haunts |= 16
      for (let i = 0; i < 4; i++) if (s[235 + i]) haunts |= 1 << i
      try {
        if (!sample) localStorage.setItem(key + '.haunts', String(haunts))
      } catch {}
    }
    const notice = shoreCues[s[S.Cue]]
    if (notice) message(notice, s[S.Cue] === 32 ? 11 : 3)
    if (s[S.Cue] === 26 || (s[S.Cue] === 20 && s[S.SingerFree])) view.reset()
    view.events()
    audio.tick()
    if (s[S.Breath] === 2) {
      view.reset()
      message('Out of breath  ·  Back at the surface')
    }
    if (s[9] > 0 && !gate) {
      gate = true
      message('The gate is lifting', 2.3)
    }
    if (s[0] > 37 && !out) {
      out = true
      message(
        navigator.maxTouchPoints
          ? 'Call into the open water'
          : 'Call with Q or Y   ·   Echolocate with E or X',
        5,
      )
    }
    if (s[24] && !answered) {
      answered = true
      message('Surge through the silver shoal', 4)
    }
  }
  function frame(now: number) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.125))
    last = now
    controls()
    if (!menu) {
      if (playing) world.advance(dt, input, events)
      view.draw(dt, !playing, checked('low'), checked('steady'), input.brake)
      if (playing) {
        el('air').hidden = !checked('gauge') && s[6] > 0.23
        el('fill').style.transform = 'scaleX(' + s[6] + ')'
        el('fill').style.background = s[6] < 0.23 ? '#ffaa78' : ''
        const time = s[8] - announced
        el('chapter').style.opacity = time < 3.4 || (stage === 12 && time < 8) ? '1' : '0'
        const advice = (time % 10 > 5 || s[S.Hunt] === 1) && stage < 21 ? bearing(s) : ''
        const text =
          s[6] < 0.15 && !s[S.Crossing]
            ? 'Rise for air'
            : stage === 21 && time < 10
              ? 'The calf chooses the open sea.    ·    ORCINUS    ·    End'
              : !checked('guide')
                ? ''
                : s[8] < until
                  ? hint
                  : advice
        el('hint').style.opacity = text ? '1' : '0'
        if (text && el('hint').textContent !== text) el('hint').textContent = text
      }
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
start().catch((e) => {
  el('begin').textContent = 'Could not load'
  console.error(e)
})
