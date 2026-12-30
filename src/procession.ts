import { spatialWhale } from './leviathan'
// The same animals swim below the wild surface and above its final reflection.
// Body stations are in metres, with local flexion about the thorax.
type C = CanvasRenderingContext2D
const { sin, cos, abs, min, max, PI } = Math
const sat = (a: number) => max(0, min(1, a))
const options = new URLSearchParams(location.hash.slice(1))
const study = options.get('study') || (options.get('look') === 'paint' ? 'paint' : null)
const silhouette = study === 'ink'
function shape(c: C, d: string, paint: string | CanvasGradient) {
  c.fillStyle = paint
  c.fill(new Path2D(d))
}
function arc(c: C, d: string, colour: string, w: number) {
  c.strokeStyle = colour
  c.lineWidth = w
  c.stroke(new Path2D(d))
}
function halo(c: C, x: number, y: number, r: number, hue: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, hue)
  g.addColorStop(1, hue.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

// Articulated rorqual. The caudal stock bends before the flukes sweep.
// Pleats, top light and scars use the inside of this frame's body as a mask.
function leviathan(c: C, v: Float64Array, i: number, ghost: boolean, detail: boolean) {
  const p = v[i + 3],
    roll = 0.42 * sin(p * 0.71),
    lift = v[i + 5],
    k = v[i + 6],
    f = v[i + 7]
  const ped = 1.68 * k,
    tip = 2.5 * f + 0.68 * k
  const outline = new Path2D(
    `M-10.4 ${ped - 0.18} Q-7.9 ${k * 0.69 - 0.6} -5.9 -.98 Q-5.5 -1.13 -5.83 -1.75 Q-5.29 -1.7 -4.85 -1.18 C-2.1 -1.8 1.76 -2.48 4.23 -1.52 Q4.6 -1.66 4.92 -1.44 Q7.78 -1.34 9.52 -.63 Q10.43 -.32 9.43 .12 C8.27 1.77 5 2.63 1.18 2.35 Q-1.68 2.29 -5.55 1 Q-8.47 ${k + 0.39} -10.4 ${ped + 0.2}Z`,
  )
  c.save()
  c.translate(-10.08, ped)
  c.rotate((ped - tip) * 0.38)
  c.scale(1, 0.32 + 0.54 * abs(cos(p - 0.7)))
  shape(
    c,
    'M.42 0 Q-.07 -1.98 -3.82 -2.75 Q-2.8 -1.4 -2.26 -.18 L-1.84 0 Q-2.71 .6 -3.17 2.3 Q-.46 1.65 .42 0',
    ghost ? '#92cbdc' : '#122638',
  )
  c.restore()
  c.save()
  c.translate(2, 1)
  c.rotate(-0.48 + 0.36 * cos(p))
  shape(c, 'M0 0C-.4 1.9 -1.3 4.5 -5.7 5.3Q-3.4 3 -.86 0Z', ghost ? '#7abac8' : '#192534')
  c.restore()
  c.save()
  c.clip(outline)
  const g = c.createLinearGradient(0, -2.16, 0, 2.44)
  const scheme = ghost
    ? ['#fff3c4', '#8bc3ca', '#365273', '#29264e', '#ffc48a']
    : ['#ffce97', '#846e71', '#35374f', '#10223a', '#b6cdca']
  for (const [j, a] of [0, 0.12, 0.34, 0.7, 1].entries()) g.addColorStop(a, scheme[j])
  c.fillStyle = detail && !silhouette ? g : ghost ? '#9fdfe1' : '#18243a'
  c.fillRect(-12, -6, 24, 12)
  if (detail && !silhouette) {
    shape(c, 'M-7 1 Q-1 2.1 4 .67 Q7.5 .15 10 -.34 V4H-7Z', ghost ? '#ffcc9633' : '#c0e7dd55')
    for (let j = 0; j < 14; j++) {
      const u = j / 14
      arc(
        c,
        `M${1 - u * 4} ${0.89 + u * 1.36} Q${6 - u} ${0.43 + u * 2.7} 9.9 ${-0.3 + u * 0.74}`,
        j % 3 ? '#eaf7ef5c' : '#15253866',
        0.034,
      )
    }
    for (let j = 0; j < 94; j++) {
      const x = -5 + 14.8 * abs(sin(j * 77.1)),
        y = -1.92 + 0.49 * sin(x * 1.8 - p) + 0.59 * sin(j * 17.62) + 0.48 * abs(x / 8)
      c.fillStyle = j % 4 ? '#ffc58952' : '#fff2ceb3'
      c.beginPath()
      c.ellipse(x, y, 0.032 + 0.033 * abs(sin(j)), 0.029, 0.1, 0, 2 * PI)
      c.fill()
    }
    arc(
      c,
      'M-4.3 -.7q2.1 .27 2.76 -.25M-4.5 -.6q1.44 .44 2.56 .03M6 -.83l-.4 .4',
      '#cee4df6b',
      0.035,
    )
    const glow = ghost ? '#ffcb8a' : '#ffb165'
    halo(c, 4.72, -1.9, 5.9, glow + '50')
    c.lineWidth = 0.125
    c.strokeStyle = '#ffe1acbb'
    c.stroke(outline)
    c.globalAlpha *= 0.9
    arc(c, 'M4.4 .38 Q6.5 -.44 10 -.42', '#091628', 0.076)
    arc(c, 'M5.2 .18 Q6.5 -.31 10 -.32', '#fff4bf9c', 0.038)
  }
  c.restore()
  c.save()
  c.translate(2.36, 0.91 + roll)
  c.rotate(0.16 * k - 0.31 * lift)
  const fin =
    'M.48 -.1 C-.04 1.2 -3.4 3.4 -6.63 3.77 Q-6.79 3.58 -5.91 3.05 Q-4.34 1.94 -1.22 .41 Q-.58 -.42 .48 -.1Z'
  shape(c, fin, ghost ? '#96c8d5' : detail ? '#2c465a' : '#192638')
  if (detail) arc(c, 'M-6.64 3.76 Q-2.6 3.1 .26 .32', ghost ? '#ffe098' : '#bdcacc', 0.106)
  c.restore()
  if (detail) {
    c.fillStyle = '#091527'
    c.beginPath()
    c.ellipse(4.04, 0.19, 0.17, 0.11, 0, 0, 2 * PI)
    c.fill()
    c.fillStyle = '#fff5cb'
    c.fillRect(4.08, 0.11, 0.065, 0.066)
  }
  if (ghost && lift > 0.01) {
    c.save()
    c.globalAlpha *= lift
    halo(c, 4, 0.1, 3, '#ffd08ade')
    arc(c, 'M-4.7 -1.24 Q1 -2.6 4.12 -1.55 Q7.3 -1.46 9.34 -.73', '#fff1b9', 0.089)
    c.restore()
  }
}
export function migration(
  c: C,
  v: Float64Array,
  x: number,
  y: number,
  left: number,
  span: number,
  top: number,
  bottom: number,
  low: boolean,
) {
  const sea = v[4],
    graves = sat((x - 1070) / 36) * sat((1256 - x) / 46),
    last = sat((x - 1504) / 40) * sat((1681 - x) / 46)
  const freed = sat((x - 1795) / 47) * sat((1928 - x) / 54)
  const ghost = graves + last + freed
  if (sea + ghost <= 0) return
  const h = bottom - top
  c.save()
  for (let j = 15; j >= 1; j--) {
    const i = 8 + j * 8
    const X = left + span * (0.5 + v[i]),
      Y = max(top, 0) + (bottom - max(top, 0)) * v[i + 1]
    const z = v[i + 2] * span * 0.021
    if (X + 11 * z < left || X - 15 * z > left + span || (low && j > 10)) continue
    c.save()
    c.translate(X, Y)
    c.rotate(v[i + 4] - freed * 0.38)
    c.scale(z, z)
    c.globalAlpha =
      sea * (0.08 + 0.225 * v[i + 2]) + ghost * (0.055 + 0.39 * v[i + 5] + 0.15 * freed)
    leviathan(c, v, i, !!ghost, j < 5 || v[i + 5] > 0.52)
    c.restore()
  }
  // The rib cage briefly carries the animal again. A call draws the
  // leading voice through it before the more distant calves answer.
  if (graves && v[2] > 0.001) {
    const reply = v[2]
    c.save()
    c.translate(left + span * (0.38 + 0.18 * reply), top + h * (0.73 - 0.34 * reply))
    c.rotate(-0.36 + v[12] * 0.5)
    c.scale(span * 0.032, span * 0.032)
    c.globalAlpha = graves * reply * 0.66
    halo(c, 2, -1, 9, '#89d2fd66')
    if (low || study || !spatialWhale(c, v, true)) leviathan(c, v, 8, true, true)
    c.globalAlpha *= 0.69
    for (let r = 0; r < 5; r++) {
      const fall = r * 0.52 + 0.65
      c.beginPath()
      c.moveTo(-6, -0.9 + v[14])
      c.bezierCurveTo(-13, fall + v[14] * 3, -15, -fall * 2, -27, fall * 3)
      c.strokeStyle = r === 0 ? '#ffeaab' : '#b3e4fb'
      c.lineWidth = 0.064 - r * 0.009
      c.stroke()
    }
    c.restore()
  }
  if (sea) {
    const X = v[8],
      Y = v[9]
    if (X > left - 19 && X < left + span + 22 && Y > top - 9 && Y < bottom + 9) {
      c.save()
      c.translate(X, Y)
      c.rotate(v[12] - 0.06)
      c.scale(1.38, 1.38)
      c.globalAlpha = 0.94 * sea * (1 - 0.25 * sat(1 - Math.hypot(x - X, y - Y) / 6))
      if (low || study || !spatialWhale(c, v, false)) leviathan(c, v, 8, false, true)
      if (v[13] > 0.2) {
        c.globalAlpha *= v[13]
        halo(c, 4.4, -2, 2.5, '#ffb0638a')
      }
      c.restore()
    }
  }
  c.restore()
}
export function shoal(
  c: C,
  v: Float64Array,
  left: number,
  right: number,
  top: number,
  bottom: number,
  low: boolean,
) {
  const weight = v[7] + v[4]
  if (weight <= 0) return
  c.save()
  for (let i = 136; i < (low ? 1000 : 1480); i += 8) {
    const x = v[i],
      y = v[i + 1]
    if (x < left - 1 || x > right + 1 || y < max(0.2, top - 1) || y > bottom + 1) continue
    const d = v[i + 3],
      a = v[i + 2],
      silver = v[i + 4]
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(d, d)
    c.globalAlpha = weight * (0.36 + 0.53 * silver)
    c.fillStyle = silver > 0.9 ? '#fff3bf' : silver > 0.48 ? '#8ccec5' : '#124953'
    c.beginPath()
    c.moveTo(1, 0)
    c.quadraticCurveTo(0.37, -0.49, -0.67, 0)
    c.lineTo(-1.19, 0.27 * v[i + 5])
    c.lineTo(-1.1, -0.3 * v[i + 5])
    c.lineTo(-0.72, 0)
    c.quadraticCurveTo(0.31, 0.37, 1, 0)
    c.fill()
    c.restore()
  }
  c.restore()
}
// The second surface is beyond the sky. The migrants return inverted.
export function beyond(
  c: C,
  v: Float64Array,
  w: number,
  h: number,
  sky: number,
  alpha: number,
  t: number,
  low: boolean,
) {
  if (!alpha || sky < 2) return
  c.save()
  c.beginPath()
  c.rect(0, 0, w, sky)
  c.clip()
  for (let j = 6; j >= 0; j--) {
    const i = 8 + j * 8
    const u = j ? 0.5 + v[i] : 0.32 + 0.12 * sin(t * 0.15)
    c.save()
    c.translate(w * u, h * ((j ? 0.125 : 0.217) + 0.038 * sin(v[i + 3] * 0.46) + (0.12 * j) / 7))
    const z = w * (j ? 0.017 * v[i + 2] : 0.019)
    c.rotate(-0.17 + v[i + 4] * 0.38)
    c.scale(z, -z)
    c.globalAlpha = alpha * (j ? 0.36 : 0.86)
    if (j || low || study || !spatialWhale(c, v, true)) leviathan(c, v, i, true, j < 2)
    c.restore()
  }
  c.restore()
}
