import { simulation, S, stick } from './sim'
import { scene } from './scene'
import { sound } from './audio'
declare const WASM: string, REEF: string, SKY: string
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
  const [reef, sky] = await Promise.all([image(REEF), image(SKY)])
  const view = scene(canvas, world, reef, sky),
    audio = sound(s)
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
  function show() {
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
  function begin() {
    clear()
    playing = true
    menu = false
    gate = out = answered = false
    world.reset()
    view.reset()
    show()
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
  button.disabled = false
  button.textContent = 'Begin'
  button.onclick = begin
  el('mute').onchange = el('sound').onclick = mute
  el('help').onclick = el('pause').onclick = el('resume').onclick = pause
  el('restart').onclick = begin
  el('quit').onclick = () => {
    playing = menu = false
    world.reset()
    view.reset()
    show()
  }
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
      message('Listen', 1.3)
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
        const text = s[6] < 0.15 ? 'Rise for air' : s[8] < until ? hint : ''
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
