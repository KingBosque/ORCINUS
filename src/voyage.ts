import { S, World } from './sim'
import { orca } from './orca'

type C = CanvasRenderingContext2D
const { sin, cos, abs, min, max, PI } = Math
const tau = 2 * PI
const sat = (n: number) => max(0, min(n, 1))
function path(c: C, d: string, color: string | CanvasGradient) {
  c.fillStyle = color
  c.fill(new Path2D(d))
}
function line(c: C, d: string, color: string, width: number) {
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke(new Path2D(d))
}
function dot(c: C, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fill()
}
function halo(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function wave(c: C, x: number, y: number, r: number, color: string) {
  if (r <= 0) return
  c.strokeStyle = color
  c.lineWidth = 0.055
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.stroke()
}
function hull(c: C, x: number, y: number) {
  c.save()
  c.translate(x, y)
  const g = c.createLinearGradient(0, -14, 0, 0)
  g.addColorStop(0, '#031424')
  g.addColorStop(0.8, '#113444')
  g.addColorStop(1, '#7d4833')
  path(c, 'M0 -40H18V-1L16 0H1L0 -2Z', g)
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 4; i++) {
      const a = j * 3,
        b = -1 - 4 * i
      line(c, `M${a} ${b}v-4h3l-3 4h3`, '#63828a64', 0.09)
      dot(c, a + 0.19, b - 0.26, 0.07, '#8caea5')
      if (!i) {
        dot(c, a + 1.5, b - 1.78, 0.62, '#9e6852')
        dot(c, a + 1.5, b - 1.78, 0.5, '#061520')
      }
    }
  }
  line(c, 'M.25 -3.7H17.8M1 -.2H16', '#ee8857', 0.14)
  for (const i of [1, 16]) {
    halo(c, i, 0, 2, '#ff9d4355')
    dot(c, i, 0, 0.16, '#ffd092')
  }
  c.restore()
}

// A broken jaw, cervical vertebrae and a fan of ribs. The echo runs tail to head.
function whaleFall(c: C, s: Float64Array, t: number) {
  c.save()
  c.translate(297, 54)
  const seen = s[S.Bones],
    pulse = seen ? sat(1 - s[S.Haunt] / 4) : 0
  const bone = seen ? '#dffdf3' : '#a0b5bc'
  if (seen) halo(c, 0, 0, 14, '#52f9ee59')
  c.lineCap = 'round'
  for (let i = 0; i < 32; i++) {
    const x = -i * 0.87 - 2.35,
      y = sin(i * 0.24) * 0.84 + i * 0.057
    const w = 1 - i / 42
    const lit = seen && abs(i - 32 * pulse) < 4
    if (lit) halo(c, x, y, 2, '#fff6b9ae')
    line(c, `M${x} ${y}l${-0.31 * w} ${-1.7 * w}`, bone, 0.19 * w)
    if (i < 15) {
      const l = 4.2 * sin((i + 2) * 0.17)
      line(c, `M${x} ${y}q-2.5 ${l * 0.5} -1.1 ${l}`, '#6b8fa2', 0.21)
      line(c, `M${x} ${y}q1.9 ${l * 0.38} .3 ${l}`, bone, 0.2)
    }
    dot(c, x, y, 0.55 * w, lit ? '#fffccd' : bone)
    dot(c, x - 0.12, y + 0.06, 0.29 * w, '#5b7786')
  }
  path(c, 'M-3 -.4Q-2 -3 1 -2L6 0L3 .4L1 .2L-1 1.6L-3 1Z', bone)
  path(c, 'M-2 1Q1 3 6 .3Q3 4 -2 2Z', bone)
  dot(c, -0.8, -0.24, 0.62, '#122c42')
  halo(c, -0.8, -0.24, 2 + sin(3 * t), seen ? '#ffcd7cae' : '#9adfeb85')
  dot(c, -0.8, -0.24, 0.22, seen ? '#fff0b8' : '#61d8ea')
  c.restore()
}

function migrant(c: C, x: number, y: number, k: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  const tail = sin(t * 1.24) * 1.55
  const body = c.createLinearGradient(0, -3, 0, 3)
  body.addColorStop(0, '#feffde')
  body.addColorStop(0.34, '#77dad7')
  body.addColorStop(0.72, '#367594')
  body.addColorStop(1, '#c4ffed')
  path(
    c,
    `M-13 ${tail}Q-10 0 -5 -1.5Q-4 -3 -4 -1.9Q3 -3.8 11 -1.5Q15 0 11 1.7Q4 4 -5 1.3Q-10 0 -13 ${tail + 0.6}L-16 ${tail + 2}Q-16 ${tail} -14 ${tail}L-16 ${tail - 2}Q-14 ${tail - 2} -13 ${tail}`,
    body,
  )
  line(c, 'M5 .4 Q10 1 13 0', '#16344e', 0.1)
  for (let i = 1; i < 8; i++)
    line(c, `M5 .6Q8 ${i * 0.4} ${12 - i * 0.68} ${0.69 + i * 0.28}`, '#e7fff6aa', 0.056)
  for (let i = 0; i < 23; i++)
    dot(c, 10 - i * 0.73, -1 + 0.39 * sin(i * 0.6), 0.05 + (i % 3) * 0.03, '#fff9da')
  path(c, `M4 .4Q1 ${4 + sin(t)} -4 ${5 + sin(t)}Q-2 2 1 .6Z`, '#90ddd9')
  dot(c, 5.5, 0.2, 0.18, '#16344e')
  c.restore()
}

function ammonite(c: C, x: number, y: number, size: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.rotate(0.16 * sin(t))
  for (let i = 0; i < 7; i++) {
    line(
      c,
      `M.5 .4 Q1.4 ${sin(i) * 0.5 + 1} ${1.6 + sin(t + i) * 0.26} ${0.3 + 0.23 * i + 0.2 * sin(i + t)}`,
      '#622f4f',
      0.095,
    )
  }
  dot(c, 0, 0, 1, '#703357')
  for (let i = 1; i <= 24; i++) {
    const a = (i * tau) / 24
    line(
      c,
      `M0 0Q${cos(a + 0.24) * 0.86} ${sin(a + 0.24) * 0.86} ${cos(a)} ${sin(a)}`,
      '#f5b47a',
      0.105,
    )
  }
  line(
    c,
    'M.8 .62C-.6 1.2 -1.22 -.76 -.07 -.74C.86 -.72 .53 .52 -.1 .28Q-.34 .2 -.2 -.13',
    '#ffe4aa',
    0.16,
  )
  dot(c, 0.88, 0.62, 0.11, '#fff0b9')
  c.restore()
}

function hunter(c: C, s: Float64Array, t: number) {
  const x = s[S.HunterX],
    y = s[S.HunterY],
    hunt = s[S.Hunt]
  c.save()
  if (hunt === 1) {
    const a = Math.atan2(s[S.AimY] - y, s[S.AimX] - x)
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.setLineDash([0.52, 0.32])
    line(c, 'M3 0H62', '#ffdfac', 0.11)
    c.restore()
    wave(c, s[S.AimX], s[S.AimY], 3.5 - 2 * s[S.HuntTime], '#ffecbb')
  }
  c.translate(x, y)
  if (hunt === 2) c.rotate(Math.atan2(s[S.ChargeY], s[S.ChargeX]))
  if (hunt === 4 && s[S.HuntTime] < 0.6) {
    const k = s[S.HuntTime] / 0.6
    halo(c, 5 + k * 10, 0, 10 * (1 - k), '#fffccddd')
    wave(c, 5 + k * 10, 0, 1 + k * 9, '#fff5c3')
    c.scale(cos(PI * k), 1)
  } else if (hunt >= 3) c.scale(-1, 1)
  const u = sin(t * (hunt === 2 ? 14 : 5))
  const jaw = hunt === 1 || hunt === 2 ? 1.1 : 0.24
  path(c, `M-5 0L-9 ${-3 + u} Q-7 0 -9 ${3 + u} L-4 .6Z`, '#351f3d')
  path(c, 'M-6 0Q-4 -1 -3 -3L.8 -1.85Q4 -2 5 -.1L3 0L3.7 1.1Q0 2 -6 0', '#17172f')
  path(c, 'M-5 -.2L-2 -1.6L-2.9 -2.95L1 -1.8L-.7 -.6Z', '#783453')
  path(c, 'M-.7 -1.6L2 -2L4 -1.4L5 -.16L3.2 -.45L1 .05Z', '#954653')
  path(c, 'M-3 1L1 .26L-1 3L-3 2.8Z', '#302044')
  for (let i = 0; i < 6; i++) {
    const a = 4.8 - i * 0.43
    path(c, `M${a} -.3l-.19 .6l-.17 -.58Z`, '#f2d09b')
    line(c, `M${1 - i * 0.95} -1.5l.53 1`, '#f9a26c', 0.083)
  }
  path(c, `M1 .19L4.86 ${jaw}L4 ${jaw + 0.6}L.8 1.5Z`, '#562443')
  line(c, `M2 .43L4.8 ${jaw}`, '#ffc388', 0.12)
  halo(c, 2.8, -0.86, hunt === 1 ? 4 : 1.1, '#ff451cba')
  dot(c, 2.8, -0.86, 0.21, '#fff4ac')
  c.restore()
}

export function landmarks(c: C, world: World, left: number, right: number, t: number) {
  coves(c, world.s, left, right, t)
  const { s, roof, floor } = world
  const x = s[0],
    y = s[1],
    stage = s[S.Stage],
    age = s[S.Haunt]
  c.save()
  if (right > 682) iceShelf(c, s, left, right, t)
  if (left < 33 && age < 3) {
    wave(c, 15, 16, age * 6, '#ffebac9c')
    halo(c, 15, 13, 4, '#ffe7ab63')
  }
  if (right > 113 && left < 119) {
    const end = 19 * (1 - s[S.Net])
    for (let i = 0; i < end; i += 0.65) {
      line(c, `M115.4 ${i}l1.2 .65M116.6 ${i}l-1.2 .65`, '#d8eee7a8', 0.055)
    }
    line(c, `M115.4 0V${end}M116.6 0V${end}`, '#081c29', 0.13)
    dot(c, 116, end, 0.47, '#f2a153')
  }
  if (right > 139 && left < 161) hull(c, 141, 17)
  if (right > 209 && left < 232) hull(c, 211, 21)
  if (x > 116 && x < 246) {
    for (let i = 0; i < 55; i++) {
      const a = left + ((((i * 7.283 - t * 8) % 60) + 60) % 60),
        b = 1 + ((i * 7.43) % 29)
      if (b < floor(a) && b > roof(a))
        line(c, `M${a} ${b}l${0.2 - s[35] * 0.056} -.06`, '#b4fff878', 0.043)
    }
  }
  if (s[19] === 7 && s[16] < 2.2) {
    halo(c, s[17], s[18], 4, '#a2fffd65')
    for (let i = -3; i < 4; i++)
      line(c, `M${s[17] + 2 * i} ${s[18] - 0.42}l.55 .42l-.55 .42`, '#cefff3', 0.092)
  }
  if (right > 243 && left < 338) {
    const a = s[S.Bones] ? 297 : 282
    for (let j = 0; j < 3; j++) wave(c, a, 54, (t * 4 + j * 1.4) % 17, '#c7fff349')
    if (stage === 4 && age < 3) wave(c, 278, 48, age * 22, '#ffeabbb5')
    whaleFall(c, s, t)
    if (s[S.Bones]) {
      c.save()
      c.globalAlpha = 0.67
      migrant(c, 291 + sin(t * 0.31) * 3, 44, 0.95, t)
      c.restore()
    }
    if (!s[S.Open]) {
      for (let i = 0; i < 25; i++) {
        line(c, `M310 37L${310 + 0.6 * sin(t + i)} 61`, '#7aeff52b', 0.18)
      }
    } else halo(c, 315, 51, 11, '#ffe3a4a5')
  }
  if (right >= 310 && left < 704) {
    // The roof and the bottom are sampled from the same functions as the hull contacts.
    c.fillStyle = '#102539'
    c.beginPath()
    c.moveTo(max(310, left), -40)
    for (let a = max(310, left); a < min(704, right) + 0.51; a += 0.5) c.lineTo(a, roof(a))
    c.lineTo(min(704, right) + 0.5, -40)
    c.fill()
    for (let j = Math.max(310, Math.floor(left)); j <= min(right, 704); j++) {
      const b = roof(j)
      path(c, `M${j - 1.2} ${b - 5}l1.2 5l1 -1l.5 -6Z`, j % 2 ? '#184354' : '#143148')
      line(c, `M${j} ${b}l-.64 -2.6`, '#65bfbc99', 0.09)
    }
  }
  if (right > 325 && left < 480) {
    c.save()
    c.globalAlpha = 0.56
    migrant(c, 365 + 8 * sin(0.2 * t), 40, 1.62, t * 0.71)
    c.restore()
    for (const [a, b, open] of [
      [402, 36, s[S.First]],
      [437, 52, s[S.Second]],
    ]) {
      if (a < left - 5 || a > right + 5) continue
      for (let i = roof(a); i < floor(a); i += 0.36) {
        if (abs(i - b) < open * 5.5) continue
        const z = a + sin(i * 1.35 + t) * 0.41
        line(c, `M${z - 1.5} ${i + 0.3}q2 -.7 3.2 .2`, '#bdfbe495', 0.065)
        dot(c, z, i, 0.19, '#2c6178')
        dot(c, z, i, 0.094, '#fff7cf')
      }
      halo(c, a, b, 6, '#ffefd589')
      for (let j = 0; j < 3; j++) wave(c, a, b, ((t + j) * 1.15) % 3.45, '#fffde1aa')
    }
  }
  if (right > 448) {
    for (let j = 0; j < 35; j++) {
      const a = 451 + j * 5.31 + sin(t * 0.44 + j) * 2
      if (a < left - 4 || a > right + 4) continue
      const b = roof(a) + 4 + (floor(a) - roof(a) - 8) * (0.5 + 0.46 * sin(j * 6.75 + t * 0.23))
      ammonite(c, a, b, 0.33 + 0.75 * abs(sin(j * 2)), t + j)
    }
  }
  if (stage === 6) {
    const x = s[S.SpiralX] || 499,
      v = s[S.SpiralSpeed]
    c.save()
    if (s[S.Hunt] !== 4) c.globalAlpha = 0.28
    halo(c, x, 43, 11, '#ffbf61aa')
    for (let j = 0; j < 32; j++) {
      const k = (t * 1.7 + j / 32) % 1
      dot(c, x - v * k, 43 + sin(j * 27) * (1 + k * 3), 0.12 * (1 - k), '#fff4ca')
    }
    ammonite(c, x, 43, 4.1, t)
    if (s[S.Hunt] === 4 && s[16] < 0.9) wave(c, x, 43, 4 + s[16] * 5, '#fff8ce')
    c.restore()
    if (s[S.Hunt] !== 4 || s[S.HuntTime] < 3) hunter(c, s, t)
  }
  if (stage === 7 && s[S.SpiralX] && s[S.Shaft] < 4) {
    const k = s[S.Shaft],
      x = s[S.SpiralX],
      y = 43 + min(34, k * 22)
    c.save()
    c.globalAlpha = sat(4 - k)
    halo(c, x, y, 10, '#ffbd6ba8')
    ammonite(c, x, y, 4.1, t)
    if (k > 0) {
      for (let j = 0; j < 48; j++) {
        const a = x + sin(j * 18) * (8 + k * 3),
          b = 58 + (j % 9) + k * k * (1 + (j % 4))
        path(c, `M${a} ${b}l1 -1l1 2l-2 1Z`, j % 2 ? '#287379' : '#10324a')
      }
    }
    c.restore()
  }
  if (right > 541 && left < 576) {
    const d = s[S.Shatter]
    if (d < 2.5) {
      c.save()
      c.globalAlpha = sat(1 - d * 0.44)
      for (let j = 0; j < 32; j++) {
        const a = 554 + sin(j * 9.182) * (1.42 + 6 * d),
          b = 20 + j * 1.4 + cos(j) * d * 9 + d * d * 3
        path(
          c,
          `M${a - 2} ${b}l2 ${-2 + sin(j)}l1.9 .7l.4 2.7l-2.4 1Z`,
          j % 3 === 0 ? '#91513d' : j % 2 ? '#be7143' : '#633345',
        )
        line(c, `M${a - 1.9} ${b}l2 ${-2 + sin(j)}l1.9 .7`, '#ffcb74', 0.12)
      }
      if (stage === 7) halo(c, 554, s[S.HunterY], 15, '#fff1c8dc')
      c.restore()
    }
  }
  if (right > 555 && left < 660) {
    const time = s[S.Finale]
    if (stage >= 7) {
      for (let i = 0; i < 5; i++) {
        const a = 593 + i * 9 + sin(t * 0.6 + i) * 3 + min(time, 7) * 2
        const b = 39 + 9 * sin(i * 1.6 + t * 0.26)
        orca(c, a, b, 0.7 + i * 0.073, 1, cos(i + t * 0.26) * 0.21, t * 3 + i, 0.57, 0, 0, 0.65)
        if (stage === 7 || time < 5) wave(c, a, b, (t * 4 + i * 3) % 11, '#fff8d280')
      }
    }
    if (stage === 8 && x < 660) {
      c.save()
      c.globalAlpha = sat(time * 0.38) * 0.87
      migrant(c, min(x, 622) - 29 + min(33, time * 6), min(y, 47) - 8, 2.05, t)
      c.restore()
      for (let j = 0; j < 4; j++) wave(c, x, y, (time - j * 0.29) * 6, '#fff6cfb0')
    }
    if (stage < 8) {
      for (let j = 0; j < 8; j++)
        line(c, `M646 13 Q${644 + sin(j + t) * 4} 44 646 76`, '#fffab345', 0.3)
    }
    if (stage >= 8) halo(c, 650, 39, 20, '#f8ead492')
  }
  c.restore()
}

function iceShelf(c: C, s: Float64Array, left: number, right: number, t: number) {
  const stage = s[S.Stage]
  for (const [a, b, h] of [
    [718, 748, 8],
    [748, 762, 3],
    [762, 796, 12],
  ]) {
    if (right < a || left > b || (a === 748 && stage >= 10)) continue
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#f4fff8')
    g.addColorStop(0.26, '#bce7ed')
    g.addColorStop(1, '#3a8bab')
    path(c, `M${a} -.24H${b}V${h - 0.7}L${b - 1} ${h}H${a + 1}L${a} ${h - 1}Z`, g)
    for (let i = a; i <= b - 2; i += 2) {
      const r = h * (0.2 + 0.38 * abs(sin(i * 21)))
      path(c, `M${i} 0l.9 ${r}l1.1 ${h - r}V0Z`, i % 6 ? '#ffffff37' : '#0a457433')
      const b = 0.34 + sin(i * 2.171) * 0.8
      path(c, `M${i} ${h - 0.7}l1 ${b}l1 ${-b - 0.1}l-.6 -1.1Z`, i % 4 ? '#96cbdcca' : '#bdeff777')
      if (i % 6 === 0) line(c, `M${i + 0.5} ${h - 0.6}l${b} -1.4l-.65 -1.2`, '#d0ffff8a', 0.057)
    }
  }
  if (stage < 10) {
    if (stage === 9 && s[S.SealX]) {
      c.save()
      c.translate(s[S.SealX], s[S.SealY])
      halo(c, 0, 0, 2.7, '#ffbb62ad')
      c.rotate(s[S.SealY] < 10 ? -1.1 : 0.16 * sin(5 * t))
      seal(c)
      c.restore()
      if (s[S.SealTap] > 0) {
        line(c, 'M749 0L752 1L753 3L757 .1L760 3', '#ffffff', 0.24)
        wave(c, 753, 3, 1 + ((t * 3) % 5), '#ffecaa')
      }
    }
    const echo = (s[19] === 8 && s[16] < 2) || s[S.SealTap] > 0
    halo(c, 755, 3, echo ? 8 : 4, '#fff9b6bd')
    line(
      c,
      'M749 2.6L754 1.4L755 2L757 1L761 2.1M754 1.4L755 .2M755 2L754.7 3',
      echo ? '#fffde6' : '#246b92',
      0.14,
    )
  } else if (s[S.Fracture] < 3) {
    const d = s[S.Fracture]
    c.save()
    c.globalAlpha = sat(1 - d / 3)
    for (let i = 0; i < 29; i++) {
      const a = 755 + sin(i * 8) * (6 + d * 1.1),
        b = 3 - d * 4 + sin(i * 0.55) * d * 3 + d * d * 0.9
      path(c, `M${a} ${b}l.25 -.63l.58 .7l-.27 .42Z`, '#ddfff9')
    }
    c.restore()
  }
  const cx = s[S.CalfX],
    cy = s[S.CalfY]
  if (stage >= 9) {
    orca(
      c,
      cx,
      cy,
      0.56,
      stage === 9 ? sin(t * 1.3) : 1,
      stage === 10 ? -0.19 : 0.06 * sin(2 * t),
      t * 5,
      0.52,
      0,
      0,
      0.45,
    )
    for (let i = 0; i < 3; i++) wave(c, cx, cy, (s[S.CalfCall] - 0.22 * i) * 9, '#ffe1a360')
  }
  if (right > 792) {
    const u = s[S.Leap] - 1
    const leap = u > 0 ? u * (2 - u) * 8 : 0
    const x = stage === 12 ? min(856, max(805, s[0] + 7)) : 825
    const y = stage === 12 ? max(0.4, s[1] * 0.6 + 1) - leap : 5 + sin(t)
    orca(
      c,
      x,
      y,
      1.15,
      stage === 12 ? 1 : -1,
      u > 0 ? (u - 1) * 1.33 : -0.1,
      t * 3,
      0.48,
      0,
      0,
      0.12,
    )
    if (stage === 12) orca(c, x - 14, 2.6 + sin(t), 0.82, 1, 0.12 * cos(t), t * 4, 0.55, 0, 0, 0)
    else for (let i = 0; i < 3; i++) wave(c, x, y, (t * 6 + i * 2) % 20, '#fff9c18c')
  }
  if (right > 860) {
    path(c, 'M862 -3L868 -7H960V39H862Z', '#0b2839')
    path(c, 'M862 -3L868 -7H960V-1H862Z', '#add0da')
  }
}

function coves(c: C, s: Float64Array, left: number, right: number, t: number) {
  c.save()
  for (const [a, b, y, h] of [
    [168, 201, 10, 22],
    [207, 224, 32, 6],
    [349, 377, 49, 12],
    [360, 393, 77, 7],
    ...(s[S.Shaft]
      ? [
          [564, 573, 58, 9],
          [591, 601, 58, 9],
        ]
      : [[564, 601, 58, 9]]),
  ]) {
    if (a > right || b < left) continue
    const g = c.createLinearGradient(0, y, 0, y + h)
    g.addColorStop(0, '#388787')
    g.addColorStop(0.18, '#163449')
    g.addColorStop(0.7, '#061426')
    g.addColorStop(1, '#344766')
    path(c, `M${a} ${y + 1}l1 -1H${b - 1}l1 1v${h - 2}l-1 1H${a + 1}l-1 -1Z`, g)
    for (let j = a + 1; j < b; j++) {
      const u = sin(j * 42)
      path(c, `M${j} ${y}l.85 ${1 + u}l-.53 2l-1 -2Z`, '#76dcd62c')
      line(c, `M${j} ${y + h - 0.3}q${u} .8 ${u * 0.45} ${1.1 + u}`, '#91ebe582', 0.07)
      dot(c, j + u * 0.45, y + h + 0.8 + u, 0.08, '#95ffff')
    }
  }
  if (s[108] === 2 && s[127]) {
    c.save()
    c.translate(s[133], s[134])
    c.scale(s[127] === 2 ? -1 : Math.sign(cos(s[8] * 1.4)), 1)
    halo(c, 0, 0, 3, '#ffbc6587')
    path(c, 'M1.3 0Q.42 -.73 -1 0Q.3 .65 1.3 0', '#e76444')
    path(c, 'M1.3 0Q.8 .03 .64 -.25L.88 .19Z', '#21504b')
    path(c, 'M-.8 0L-1.5 -.38L-1.4 .4Z', '#d6ac71')
    dot(c, 1, -0.06, 0.055, '#fffad6')
    c.restore()
  }
  if (left < 183 && right > 137) {
    if (!s[43]) {
      line(c, 'M170 32V52M170 39H158', '#fcb452', 0.16)
      for (let j = 32; j < 52; j++) line(c, `M169 ${j}l2 1l-2 1`, '#bccdd9', 0.08)
      halo(c, 158, 39, 4, '#ffb743bc')
      dot(c, 158, 39, 0.65, '#f68c36')
    }
    const k = min(s[43], 6)
    c.save()
    c.translate(154 + 3 * k, 39 + sin(t * 2) - k * 0.66)
    c.rotate(0.13 * sin(t))
    seal(c)
    c.restore()
  }
  if (right > 325 && left < 416) {
    for (const [j, a, b, color] of [
      [44, 384, 68, '#ff96b6'],
      [45, 342, 72, '#75edff'],
      [46, 374, 101, '#ffca69'],
    ] as const) {
      const x = s[j] ? s[0] - 5 - (j - 44) * 3 : a + sin(t) * 1.2
      const y = s[j] ? s[1] + 2 * sin(t + j * 2) : b + sin(t * 1.7)
      c.save()
      c.translate(x, y)
      c.scale(s[j] ? 0.56 : 1, s[j] ? 0.56 : 1)
      halo(c, 0, 0, 8, color + '88')
      const v = sin(t * 2 + j) * 1.6
      line(c, `M0 0q-4 1 -7 ${sin(t)}`, color, 0.085)
      path(c, `M-2 0Q-1 -1 -2 ${v - 2}Q1 -1 2 0Q0 1 -2 ${v + 2}Z`, color)
      path(c, 'M-2 0Q0 -1 2 0Q0 1 -2 0', '#ffffffaa')
      dot(c, 1.4, -0.09, 0.12, '#142333')
      if (!s[j]) wave(c, 0, 0, j === 45 ? 5 * (1 - s[47]) : (t * 2) % 6, color)
      c.restore()
    }
  }
  if (right > 558 && left < 647 && s[108] === 7 && s[138] < 1) {
    const x = s[139],
      y = s[140]
    halo(c, x, y, 7, '#ffb948a5')
    orca(c, x, y, 0.92, 1, -0.1, t * 3, 0.46, 0, 0, 1)
    for (let i = 0; i < 3; i++) wave(c, x, y, (s[8] % 4) * 10 - i * 2, '#ffeabe89')
    const d = Math.hypot(x - s[0], y - s[1])
    if (d > 12)
      wave(
        c,
        s[0] + ((x - s[0]) * 10) / d,
        s[1] + ((y - s[1]) * 10) / d,
        1 + sin(t * 4) * 0.45,
        '#fff6bf',
      )
    if (s[142]) halo(c, s[142], s[143], 3, '#fffcd489')
  }
  c.restore()
}

function seal(c: C) {
  path(c, 'M1 -.3Q-.7 -1 -2 0L-2.6 -.3L-2.4 .39L-2 .15Q-.2 1 1 .35Z', '#9cb7c0')
  dot(c, 1, 0, 0.53, '#c4d6cf')
  dot(c, 1.18, -0.13, 0.105, '#05182a')
  path(c, 'M0 .21Q-.1 1 -.85 1L-.46 .2Z', '#475c73')
  line(c, 'M-.3 -.45L-.5 .45', '#ffb657', 0.16)
}
