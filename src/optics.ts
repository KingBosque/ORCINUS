type C = CanvasRenderingContext2D
const { sin, cos, abs, max, min, PI } = Math
declare const CAUSTICS: string
export function makeCausticTile() {
  const raw = atob(CAUSTICS),
    tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const c = tile.getContext('2d')!,
    map = c.createImageData(256, 256)
  for (let i = 0; i < raw.length; i++) map.data.set([191, 251, 246, raw.charCodeAt(i)], 4 * i)
  c.putImageData(map, 0, 0)
  return tile
}

function bloom(c: C, x: number, y: number, r: number, hue: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, hue)
  g.addColorStop(1, hue.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}

// A distant chain of translucent bells. Each catches the actual travelling sonar front.
function drift(c: C, v: Float64Array, s: Float64Array, t: number, weight: number) {
  c.save()
  const x0 = 351 + 3 * sin(t * 0.12),
    y0 = 44 + 2 * cos(t * 0.17)
  c.translate(x0, y0)
  c.rotate(0.22)
  c.globalAlpha = weight
  bloom(c, -9, 1, 15, '#227ead93')
  for (let j = 63; j >= 0; j--) {
    const i = 579 + 3 * j,
      x = -j * 0.59,
      y = v[i],
      r = 0.12 + v[i + 1] * 4.5
    const delay =
      s[16] -
      Math.hypot(s[14] - x0 - x * 0.976 + y * 0.218, s[15] - y0 - x * 0.218 - y * 0.976) / 33
    const flash = delay < 0 ? 0 : max(0, 1 - delay * 1.22)
    c.globalAlpha = weight * (0.13 + 0.14 * v[i + 2] + 0.29 * flash)
    c.beginPath()
    c.moveTo(x - 1, y - r)
    c.bezierCurveTo(x + 1.6, y - r * 0.8, x + 1.6, y + r * 0.7, x - 1, y + r)
    c.bezierCurveTo(x + 0.75, y + r * 0.35, x + 0.75, y - r * 0.5, x - 1, y - r)
    c.fillStyle = flash > 0.3 ? '#ffe3b2' : '#63dfed'
    c.fill()
    c.lineWidth = 0.026
    c.strokeStyle = '#baefff'
    c.stroke()
    if (j % 2 === 0) {
      c.beginPath()
      c.moveTo(x, y + r * 0.6)
      c.bezierCurveTo(
        x - 1,
        y + r * 2,
        x - 6 + sin(t * 0.52 + j * 0.24),
        y + r * 1.8,
        x - 6,
        y + r * 3.5,
      )
      c.strokeStyle = '#83c9e380'
      c.stroke()
    }
    c.beginPath()
    c.arc(x, y, 0.065 + 0.085 * v[i + 2] + 0.14 * flash, 0, 2 * PI)
    c.fillStyle = '#fffcdc'
    c.fill()
    if (j % 4 === 0) bloom(c, x, y, 1 + flash * 1.55, '#62cafa9a')
  }
  c.restore()
}

// A receding spiral of chambers, seen obliquely behind the migrating shells.
let chambers: HTMLCanvasElement | undefined
function vault(c: C, t: number, strength: number) {
  c.save()
  c.translate(453, 43)
  c.transform(0.94, -0.36, 0.22, 0.79, 0, 0)
  c.rotate(0.055 * sin(t * 0.24))
  c.globalAlpha = strength
  chambers ??= paintVault()
  c.globalAlpha = strength * (0.91 + 0.09 * cos(t * 0.76))
  c.drawImage(chambers, -22, -22, 44, 44)
  c.restore()
}
function paintVault() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 880
  const c = tile.getContext('2d')!
  c.setTransform(20, 0, 0, 20, 440, 440)
  c.globalCompositeOperation = 'lighter'
  bloom(c, 0, 0, 17, '#ee955e76')
  for (let i = 0; i < 110; i++) {
    const a = i * 0.145,
      r = 0.35 * Math.exp(a * 0.257)
    c.rotate(0.145)
    c.beginPath()
    c.moveTo(0.24 * r, 0)
    c.bezierCurveTo(0.56 * r, 0.19 * r, 0.73 * r, -0.19 * r, r, 0)
    c.quadraticCurveTo(1.05 * r, 0.12 * r, 1.014 * r, 0.15 * r)
    c.bezierCurveTo(0.66 * r, -0.16 * r, 0.71 * r, 0.28 * r, 0.24 * r, 0)
    c.globalAlpha = 0.095 + 0.066 * cos(2 * a - 0.45)
    c.fillStyle = '#ffde91'
    c.fill()
    c.strokeStyle = '#fff4ba'
    c.lineWidth = 0.012 + 0.004 * r
    c.stroke()
  }
  return tile
}

// Accumulate converging rays at optical resolution. Only one additive
// composite touches the large target, regardless of how many rays overlap.
const shaft = document.createElement('canvas')
shaft.width = 288
shaft.height = 72
const light = shaft.getContext('2d', { willReadFrequently: true })!
export function seaLight(
  c: C,
  v: Float64Array,
  left: number,
  span: number,
  top: number,
  bottom: number,
  t: number,
  pool: number,
  coast: number,
  abyss: number,
  other: number,
  low: boolean,
  s: Float64Array,
  map: HTMLCanvasElement,
) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  if (abyss && left < 355 && left + span > 308) drift(c, v, s, t, abyss)
  if (other && left < 480 && left + span > 430) vault(c, t, other)
  if (top < 20 && bottom > 0) {
    const depth = max(0, 1 - max(0, top) / 20)
    const sun = left + 0.682 * span
    if (coast) {
      c.globalAlpha = coast
      bloom(c, sun, 0, span * 0.2, '#ffb95888')
    }
    if (pool) {
      c.globalAlpha = pool
      for (let x = 5; x < 34; x += 6) bloom(c, x, 0, 3, '#ffc28457')
    }
    if (!low) {
      light.setTransform(288 / span, 0, 0, 72 / 21, (-left * 288) / span, 0)
      light.clearRect(left - 1, -1, span + 2, 23)
      light.globalCompositeOperation = 'lighter'
      const g = light.createLinearGradient(0, 0, 0, 21)
      g.addColorStop(0, coast > 0.3 ? '#fff2b8' : '#9eedff')
      g.addColorStop(1, '#6694d200')
      light.fillStyle = g
      for (let i = 0; i < 192; i++) {
        const x = left + (span * i) / 192
        const focus = v[3 * i + 2]
        const hot =
          coast * max(0, 1 - abs(sun - x) / 6) + pool * (0.5 + 0.5 * cos(((x - 5) * PI) / 3))
        light.globalAlpha = depth * (0.01 + 0.085 * hot) * focus
        const dx = -7 + 2 * v[3 * i + 1] + (x - sun) * 0.21
        light.beginPath()
        light.moveTo(x, 0)
        light.lineTo(x + 0.18, 0)
        light.lineTo(x + dx + 1.1, 21)
        light.lineTo(x + dx - 1, 21)
        light.fill()
      }
      c.globalAlpha = 1
      c.drawImage(shaft, left, 0, span, 21)
      c.globalAlpha = 0.23 * depth
      const offset = (t * 0.42) % 9
      for (let x = Math.floor(left / 9) * 9 - 9 + offset; x < left + span; x += 9)
        c.drawImage(map, x, 0, 9, 0.78)
    }
  }
  c.restore()
}

export function crest(c: C, v: Float64Array, left: number, span: number, pool: number) {
  c.save()
  const dx = span / 192
  const g = c.createLinearGradient(0, -0.27, 0, 0.85)
  g.addColorStop(0, pool > 0.5 ? '#cbe8e893' : '#fff6caad')
  g.addColorStop(0.38, '#73bcc8ba')
  g.addColorStop(1, '#13546900')
  c.fillStyle = g
  c.beginPath()
  for (let i = 0; i <= 192; i++) c.lineTo(left + dx * i, v[3 * i])
  c.lineTo(left + span, 1)
  c.lineTo(left, 1)
  c.fill()
  c.beginPath()
  for (let i = 0; i <= 192; i++) c.lineTo(left + dx * i, v[3 * i])
  c.strokeStyle = '#deffffcf'
  c.lineWidth = 0.049
  c.stroke()
  c.fillStyle = pool > 0.5 ? '#e3ffff' : '#fff9ce'
  for (let i = 0; i < 192; i += 2) {
    const f = v[3 * i + 2]
    c.globalAlpha = min(1, f * (1.9 - pool * 0.75))
    c.fillRect(left + dx * i, v[3 * i] - 0.035, dx * 1.95, 0.02 + 0.085 * f)
    c.fillRect(left + dx * i - 0.22, 0.19 + 0.43 * v[3 * i], dx * 0.94, 0.029)
  }
  c.restore()
}
