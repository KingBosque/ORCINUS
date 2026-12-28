import { landmarks } from './voyage'
import { S, World } from './sim'
import { orca } from './orca'
const { sin, cos, max, min, abs, PI } = Math
const clamp = (x: number) => min(1, max(0, x))
const noise = (x: number) => {
  const n = sin(x * 137.219) * 23734.93
  return n - Math.floor(n)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
type Drop = { x: number; y: number; vx: number; vy: number; life: number; spray: boolean }
export function scene(
  canvas: HTMLCanvasElement,
  world: World,
  reef: HTMLImageElement,
  sky: HTMLImageElement,
  plates: HTMLImageElement[],
) {
  const c = canvas.getContext('2d', { alpha: false })!,
    { s, floor } = world
  let cx = 13,
    cy = 4.8,
    h = 10.8,
    face = 1,
    bank = 0,
    prev = 0,
    friendFace = 1,
    clock = 0
  let drift = 0
  let drops: Drop[] = []
  function burst(x: number, y: number, power: number, spray = false) {
    for (let i = 0; i < power * 5; i++) {
      const rand = Math.random
      drops.push({
        x: x + rand() - 0.5,
        y,
        vx: (rand() - 0.5) * power * 0.53,
        vy: spray ? -rand() * power * 0.63 : (rand() - 0.74) * power * 0.38,
        life: 0.5 + rand(),
        spray,
      })
    }
  }
  function events() {
    if (s[S.Cue] === 8) {
      burst(755, 3, 18)
      burst(755, 0, 10, true)
    }
    if (s[S.Cue] === 9) burst(s[S.CalfX], 0, 6, true)
    if (s[S.FishHit] > 2) burst(s[0] + 2.35 * s[4] * cos(s[5]), s[1] + 2.35 * sin(s[5]), 4)
    if (s[S.Launch] || s[S.Entry]) {
      const power = s[S.Launch] * 0.89 + s[S.Entry]
      burst(s[0], 0, power, true)
      burst(s[0], 0.15, power)
    }
    if (s[S.Impact] > 3) burst(s[0] + s[4] * 1.8, s[1], s[S.Impact] * 0.53)
    if (s[S.Bump] > 3) burst(s[10], s[11], s[S.Bump] * 0.48)
    if (s[S.Breath]) burst(s[0] + s[4], 0, 4, true)
  }
  function ellipse(
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string | CanvasGradient,
    angle = 0,
  ) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, 7)
    c.fillStyle = color
    c.fill()
  }
  function line(points: number[], color: string, width: number) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  function kelp(x: number, y: number, size: number, t: number, near: boolean) {
    const seed = x * 13
    let a = x,
      b = y
    for (let i = 1; i <= 14; i++) {
      const q = i / 14,
        u = x + q * (sin(seed + t * 0.67 + q * 4) * 0.68 + 0.63 * sin(seed * 7)),
        v = y - size * q
      line([a, b, u, v], near ? '#091e2a' : '#123747', 0.038)
      const j = noise(seed + i * 2) > 0.5 ? 1 : -1
      const r = (0.24 + noise(seed + i) * 0.69) * (0.45 + size * 0.075)
      c.beginPath()
      c.moveTo(u, v)
      c.bezierCurveTo(
        u + j * r * 0.08,
        v - 0.34,
        u + j * r * 0.64,
        v - 0.18,
        u + j * r,
        v - 0.81 * r,
      )
      c.quadraticCurveTo(u + j * r * 0.57, v + 0.07, u, v)
      c.fillStyle = near ? '#061a26' : i % 3 ? '#225157' : '#877237'
      c.fill()
      a = u
      b = v
    }
  }
  function draw(dt: number, title: boolean, low: boolean, steady: boolean, brake: number) {
    clock += dt
    const t = clock,
      px = s[0],
      py = s[1],
      vx = s[2],
      vy = s[3],
      speed = Math.hypot(vx, vy)
    const w = canvas.width,
      H = canvas.height,
      aspect = w / H
    const smooth = (a: number, b: number, rate: number) => mix(a, b, 1 - Math.exp(-dt * rate))
    const outside = clamp((px - 26) / 23),
      deep = clamp((py - 10) / 26) * clamp((710 - px) / 50),
      other = s[S.Crossing]
    const storm = clamp((px - 105) / 23) * clamp((251 - px) / 25),
      fall = clamp((px - 229) / 25) * clamp((707 - px) / 45),
      ice = clamp((px - 651) / 47) * clamp((837 - px) / 40),
      dawn = clamp((px - 308) / 28) * clamp((707 - px) / 45)
    const wide = clamp((px - 462) / 36) * clamp((566 - px) / 17)
    drift += dt * s[35]
    const aim = title
      ? 10.6
      : 13 +
        outside * 6 +
        wide * 11 +
        storm * 6 +
        clamp(s[S.Finale] * 0.32) * 17 * clamp((678 - px) / 45) +
        ice * 5 +
        deep * 5 +
        (steady ? 0 : min(4, speed * 0.27)) +
        clamp((3 - py) / 4) * 5
    h = smooth(h, aim, 3)
    const view = max(h, (title ? 13 : 17) / aspect),
      unit = H / view,
      span = w / unit
    cx = smooth(cx, title ? 13 : px + vx * (steady ? 0.04 : 0.21) - wide * 4, 5.8)
    cy = smooth(cy, title ? 4.8 : py + vy * 0.125 + (py < 1 ? 1 : 0), 6.5)
    face = smooth(face, s[4], 9)
    friendFace = smooth(friendFace, s[S.FriendVX] < 0 ? -1 : 1, 7)
    bank = smooth(bank, max(-1, min(1, ((prev - s[5]) / (dt + 0.001)) * 0.28)), 8)
    prev = s[5]
    const left = cx - span / 2,
      right = left + span,
      top = cy - view / 2,
      bottom = top + view
    const surf = -top * unit
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.fillStyle = '#072740'
    c.fillRect(0, 0, w, H)
    if (surf > 0) {
      const a = max(surf + 4, w * 0.423, H * 0.67)
      c.drawImage(sky, (w - a * 2.5) * (0.46 + 0.35 * sin(cx * 0.013)), surf - a + 4, a * 2.5, a)
    }
    if (storm > 0 && surf > 0) {
      c.fillStyle = 'rgba(9,25,47,' + storm * 0.82 + ')'
      c.fillRect(0, 0, w, surf)
      c.strokeStyle = '#cce6ee66'
      c.lineWidth = 1
      c.beginPath()
      for (let j = 0; j < 170; j++) {
        const a = noise(j) * w,
          b = ((noise(j + 8) + t * 0.9) % 1) * surf
        c.moveTo(a, b)
        c.lineTo(a - 7, b + 16)
      }
      c.stroke()
    }
    // The far reef drifts slowly and disappears in the drop-off.
    const ah = max(H * 1.08, w / 2.3, unit * (title ? 11.5 : 14)) + min(max(0, -surf), H * 0.36),
      aw = ah * 2.4

    const shift = surf >= 0 ? surf : max(surf, H - ah * 0.985)
    c.save()
    c.beginPath()
    c.rect(0, max(0, surf), w, H)
    c.clip()
    c.drawImage(reef, (w - aw) * (0.5 + 0.45 * sin((cx - 13) * 0.046)), shift - ah * 0.015, aw, ah)
    for (const [i, alpha] of [storm, fall, dawn, ice].entries()) {
      if (alpha <= 0) continue
      c.globalAlpha = alpha
      c.drawImage(plates[i], (w - aw) * (0.5 + 0.36 * sin(cx * 0.034)), shift - ah * 0.015, aw, ah)
    }
    c.globalAlpha = 1
    const fog = c.createLinearGradient(0, 0, 0, H)
    fog.addColorStop(
      0,
      `rgba(0,34,68,${0.09 + deep * (1 - storm * 0.48 - fall * 0.64 - dawn * 0.32) * 0.9})`,
    )
    fog.addColorStop(
      1,
      `rgba(1,16,40,${0.26 + deep * (1 - storm * 0.48 - fall * 0.62 - dawn * 0.36) * 0.73})`,
    )
    c.fillStyle = fog
    c.fillRect(0, 0, w, H)
    if (deep && !dawn) {
      const glow = c.createRadialGradient(w * 0.53, H * 0.7, 0, w * 0.53, H * 0.7, w * 0.59)
      glow.addColorStop(0, `rgba(51,164,201,${deep * 0.31})`)
      glow.addColorStop(1, '#0a204500')
      c.fillStyle = glow
      c.fillRect(0, 0, w, H)
    }
    if (!low) {
      c.globalAlpha = min(1, 1 - deep + dawn * 0.55)
      for (let i = 0; i < 16; i++) {
        const a = w * (noise(i + 33) * 1.4 - 0.1 + 0.035 * sin(0.22 * t + i) - cx * 0.001)
        const l = w * (0.012 + noise(i) * 0.083)
        const ray = c.createLinearGradient(a, 0, a, H * 0.9)
        ray.addColorStop(0, '#eefff918')
        ray.addColorStop(1, '#b8ffed00')
        c.fillStyle = ray
        c.beginPath()
        c.moveTo(a, 0)
        c.lineTo(a + l, 0)
        c.lineTo(a + l - H * 0.35, H)
        c.lineTo(a - H * 0.55, H)
        c.fill()
      }
      c.globalAlpha = 1
    }
    c.setTransform(unit, 0, 0, unit, -left * unit, surf)
    // Rear ropes, suspended weights and a few floats across the pen.
    if (!title && left < 34) {
      for (let i = -2; i < 7; i++) {
        const x = 13 + (i * 6 - 13) * 0.72 + (cx - 13) * 0.28
        const y = 0.2 + sin(t * 1.8 + i * 2.1) * 0.08
        line([x, y, x + 2.16, y + 0.28, x + 4.32, y], '#153647aa', 0.054)
        if (i % 2 !== 0) line([x, y, x + 0.13, 14], '#18394769', 0.036)
        ellipse(x, y, 0.3, 0.17, '#173c49')
        ellipse(x, y - 0.05, 0.23, 0.1, '#de894c')
      }
    }
    for (let i = 0; i < 95; i++) {
      const a = i % 3,
        centre = 9 + a * 11 + ((t * 0.57 + 45 - a * 4) % 48) - 19
      const x =
        centre + noise(i) * 6 + sin(t * 1.8 + i) * 0.1 + Math.floor((cx - centre + 21) / 48) * 48
      const y = 2.6 + a * 3.3 + noise(i + 3) * 1.6 + sin(t * 0.6 + x * 0.8) * 0.34
      if (x < left - 0.5 || x > right + 0.5 || y > floor(x) || (x > 700 && x < 800)) continue
      const l = 0.07 + noise(i + 4) * 0.12
      c.fillStyle = deep > 0.63 ? '#7ec9de7d' : '#0533498f'
      c.beginPath()
      c.moveTo(x + l, y)
      c.quadraticCurveTo(x, y - l * 0.54, x - l, y + l * 0.28)
      c.lineTo(x - l, y - l * 0.28)
      c.quadraticCurveTo(x, y + l * 0.54, x + l, y)
      c.fill()
    }
    for (let i = 0; i < (low ? 95 : 310); i++) {
      const f = noise(3 * i + 4)
      const u =
        noise(i + 2) + 0.009 * t + drift * 0.011 + sin(i + t) * 0.003 - (cx * (0.25 + f)) / span
      const v = noise(i * 4 + 1) - t * 0.009 * (1 + f) - (cy * (0.35 + f)) / view
      ellipse(
        left + (u - Math.floor(u)) * span,
        top + (v - Math.floor(v)) * view,
        0.008 + 0.016 * f,
        0.009 + 0.02 * f,
        i % 5 ? '#abfff648' : '#effff9a8',
      )
    }
    c.restore()
    c.setTransform(unit, 0, 0, unit, -left * unit, surf)
    for (let i = Math.floor(left / 1.5); i < right / 1.5; i++) {
      const x = i * 1.5
      if (x > 34 && x < 137 && noise(i) > 0.42 && floor(x) - 10 < bottom)
        kelp(x, floor(x), 2 + noise(i + 1) * 8, t, false)
    }
    // Broken slate along the collision profile.
    for (let j = Math.floor(left); j <= right; j++) {
      const y = floor(j),
        z = floor(j + 1)
      c.fillStyle = '#05182b'
      c.beginPath()
      c.moveTo(j - 0.05, y)
      c.lineTo(j + 1.05, z)
      c.lineTo(j + 1.05, 140)
      c.lineTo(j - 0.05, 140)
      c.fill()
      for (let k = 0; k < 4; k++) {
        const r = noise(j * 8 + k),
          a = j + k * 0.25,
          b = mix(y, z, k / 4)
        c.fillStyle = ['#194555', '#153a4b', '#0c2a40', '#25566a'][k]
        c.beginPath()
        c.moveTo(a - 0.24, b + 0.2)
        c.lineTo(a + 0.26, b - 0.11 * r)
        c.lineTo(a + 0.56, b + 0.09)
        c.lineTo(a + 0.18, b + 0.26 + r)
        c.fill()
      }
    }
    for (const wall of title ? [] : [0, 33]) {
      if (wall < left - 1 || wall > right + 1) continue
      const gate = wall === 33,
        base = gate ? 13 * (1 - s[9]) : floor(wall)
      const x = wall
      if (wall === 0) {
        c.fillStyle = '#0a2232'
        c.fillRect(x - span, -0.3, span, 24)
      }
      line([x, 0, x, base], '#0a2431', 0.32)
      for (let y = base; y > 0; y -= 0.54) {
        line([x - 0.19, y, x + 0.19, y - 0.25], '#63868b', 0.09)
        line([x + 0.19, y, x - 0.19, y - 0.25], '#63868b', 0.09)
      }
      if (gate) {
        line([x, -0.7, x, 0.3], '#163147', 0.61)
        ellipse(x, -0.75, 0.13, 0.13, s[9] > 0.9 ? '#9dffce' : '#ffad56')
        line([x - 0.3, base, x + 0.3, base], '#f6b354', 0.16)
      }
    }
    if (!title && left < 34) {
      const x = s[10],
        y = s[11]
      line([21.5, 13, x, y], '#092839aa', 0.045)
      const g = c.createRadialGradient(x - 0.18, y - 0.23, 0.03, x, y, 0.53)
      g.addColorStop(0, '#fff3a3')
      g.addColorStop(0.4, '#ee9247')
      g.addColorStop(0.85, '#be4c28')
      g.addColorStop(1, '#603322')
      ellipse(x, y, 0.52, 0.52, g)
      c.save()
      c.translate(x, y)
      c.rotate((21.5 - x) * 0.3)
      line([-0.5, -0.05, 0, 0.04, 0.5, -0.05], '#ffe4ae', 0.105)
      c.restore()
    }
    if (!title) landmarks(c, world, left, right, t)
    for (let i = 48; i < 108; i += 6) {
      const x = s[i],
        y = s[i + 1],
        dx = s[i + 2],
        dy = s[i + 3]
      if (x < left - 1 || x > right + 1) continue
      c.save()
      c.translate(x, y)
      if (s[S.Stage] === 2) c.scale(1.65, 1.65)
      c.scale(dx < 0 ? -1 : 1, 1)
      c.rotate(Math.atan2(dy, abs(dx) + 0.4))
      const tail = -0.36 + 0.065 * sin(t * 17 + i)
      c.fillStyle = '#336675'
      c.beginPath()
      c.moveTo(-0.15, 0)
      c.lineTo(tail, -0.12)
      c.lineTo(tail + 0.05, 0)
      c.lineTo(tail, 0.12)
      c.fill()
      ellipse(0, 0, 0.265, 0.083, '#144a5a')
      ellipse(0.01, 0.022, 0.247, 0.047, '#d3ebe0')
      if (s[19] === 5 && s[16] > s[32] && s[16] - s[32] < 0.55)
        ellipse(0, 0, 0.31, 0.12, '#b5fff8cc')
      ellipse(0.18, -0.006, 0.019, 0.019, '#052332')
      c.restore()
    }
    if (deep > 0.2 && px > 298) {
      c.save()
      c.globalAlpha = deep
      for (let i = 0; i < 72; i++) {
        const x = 313 + noise(i + 16) * 70,
          y = 36 + noise(i + 2) * 13 + sin(i + t * 0.4)
        if (x < left - 2 || x > right + 2) continue
        const rad = 0.12 + noise(i + 23) * 0.41
        for (let j = 1; j <= 3; j++) ellipse(x, y, rad * j, rad * j, '#66ebf51c')
        ellipse(x, y, rad, rad * 0.54, '#beffebc4')
        for (let j = -2; j < 3; j++)
          line(
            [
              x + j * rad * 0.26,
              y,
              x + rad * 0.36 * j + 0.16 * sin(t + i),
              y + rad * 1.5,
              x + j * rad * 0.26,
              y + rad * 3,
            ],
            '#66fff57e',
            0.024,
          )
      }
      c.restore()
    }
    const age = s[16],
      delay = s[32]
    const echo = s[19] && age >= delay ? clamp(1 - (age - delay) * 1.7) : 0
    if (abs(s[21] - cx) < span / 2 + 5) {
      c.save()
      c.globalAlpha = 0.84
      orca(
        c,
        s[21],
        s[22],
        0.78,
        friendFace,
        Math.atan2(s[39], abs(s[38]) + 1),
        t * 4,
        0.6,
        0,
        0,
        s[19] === 3 ? echo : 0,
      )
      c.restore()
    }
    if (!title && !s[7] && speed > 3 && Math.random() < dt * speed * 3) {
      const x = px - 2.5 * s[4] * cos(s[5]),
        y = py - 2.5 * sin(s[5])
      drops.push({
        x,
        y: y + sin(s[37]) * 0.25,
        vx: -vx * 0.1,
        vy: -0.35,
        life: 0.68,
        spray: false,
      })
    }
    for (const d of drops) {
      d.life -= dt
      d.x += dt * d.vx
      d.y += dt * d.vy
      if (d.spray) d.vy += dt * 14
      else {
        d.vy -= dt * 1.8
        d.vx *= Math.exp(-dt * 2)
      }
      if (d.spray ? d.y > 0.1 : d.y < 0) d.life = 0
      if (d.life > 0) {
        const r = 0.06 * min(d.life, 1)
        ellipse(d.x, d.y, r, r * (d.spray ? 1.8 : 1), '#d3fff89e')
        if (!d.spray) ellipse(d.x, d.y, r * 0.7, r * 0.7, '#22748c91')
      }
    }
    drops = drops.filter((d) => d.life > 0).slice(-420)
    const bob = sin(t * 1.4) * 0.067
    orca(
      c,
      title ? 13.48 : px,
      title ? 5.55 + bob : py + bob * (1 - s[36]),
      title ? 1.19 : 1,
      title ? 1 : face,
      title ? -0.09 + sin(t * 0.81) * 0.024 : s[5],
      title ? t * 1.76 : s[37],
      title ? 0.27 : s[36] + clamp(0.19 - s[6]),
      bank,
      brake,
      other * 0.75,
    )
    function ring(x: number, y: number, r: number, alpha: number, color: string) {
      if (r < 0 || r > 90 || alpha <= 0) return
      c.save()
      c.globalAlpha = clamp(alpha)
      c.strokeStyle = color
      c.lineWidth = 0.037
      c.beginPath()
      c.arc(x, y, r, 0, PI * 2)
      c.stroke()
      c.restore()
    }
    ring(s[14], s[15], 33 * age, 0.8 - age * 0.83, '#a1fff4')
    if (echo) {
      ring(s[17], s[18], 33 * (age - delay), echo, '#fff4c7')
      if (s[19] === 1 || s[19] === 2) {
        for (let i = -20; i < 20; i++) {
          const x = s[17] + i * 0.2
          const points =
            s[19] === 1
              ? [x, floor(x), x + 0.2, floor(x + 0.2)]
              : [s[17], s[18] + i * 0.2, s[17], s[18] + i * 0.2 + 0.2]
          line(points, `rgba(175,255,248,${echo * (1 - abs(i) / 20)})`, 0.11)
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      ring(s[33], s[34], (s[20] - i * 0.16) * 12, 0.85 - s[20] * 0.47, '#ffd9a2')
      ring(s[40], s[41], (s[25] - i * 0.16) * 14, 0.92 - s[25] * 0.39, '#ffe1ae')
    }
    // Offscreen replies leave small wavefronts at the edge nearest the caller.
    if (s[25] >= 0 && s[25] < 2.35) {
      const dx = s[40] - cx,
        dy = s[41] - cy
      const k = max(abs(dx) / (span * 0.43), abs(dy) / (view * 0.39))
      if (k > 1) {
        for (let j = 0; j < 3; j++) {
          const q = s[25] - j * 0.28
          if (q > 0) ring(cx + dx / k, cy + dy / k, 0.14 + q * 0.72, 0.85 - q * 0.52, '#ffe1ae')
        }
      }
    }
    if (s[7]) {
      for (let i = 0; i < 32; i++) {
        const k = (i * 0.071 + t * 1.32) % 1
        const x = px + sin(3 * i) * (0.53 + k * 0.33) - vx * k * 0.12
        const y = py + (0.6 + noise(i) * 2) * k + sin(i) * 0.6
        if (y < 0) ellipse(x, y, 0.018, 0.025 + k * 0.028, '#eaffffb0')
      }
    }
    if (top < 0.48) {
      for (let k = 0; k < 3; k++) {
        const points: number[] = []
        for (let a = left; a < right + 0.25; a += 0.16)
          points.push(a, 0.063 * sin(a * 3 + t * 2 + k) + 0.09 * sin(a * 1.1 - t) + k * 0.065)
        line(points, ['#ddfffbbb', '#85d5d499', '#cefff777'][k], 0.047)
      }
    }
    for (let i = Math.floor(left); i < right; i++) {
      if (i < 135 && noise(i + 2) > 0.72 && floor(i) - 5 < bottom) {
        c.globalAlpha = 0.14 + 0.86 * clamp((abs(px - i) - 1.4) / 2)
        kelp(i, floor(i) + 0.6, 1.2 + noise(i + 8) * 3.2, t, true)
        c.globalAlpha = 1
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0)
    const vignette = c.createRadialGradient(
      w * 0.5,
      H * 0.46,
      H * 0.21,
      w * 0.5,
      H * 0.46,
      max(w, H) * 0.68,
    )
    vignette.addColorStop(0, '#00142800')
    vignette.addColorStop(1, s[6] < 0.2 || s[S.HitAge] < 0.65 ? '#781526eb' : '#001023be')
    c.fillStyle = vignette
    c.fillRect(0, 0, w, H)
  }
  return {
    draw,
    events,
    reset() {
      cx = s[0]
      cy = s[1]
      face = 1
      drops = []
    },
  }
}
