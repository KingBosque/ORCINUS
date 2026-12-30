import { meshCreatures } from './creature-mesh'
import { S, World } from './sim'
import { OrcaDraw } from './orca-mesh'

type C = CanvasRenderingContext2D
const { sin, cos, abs, min, max, PI } = Math
const tau = 2 * PI
const sat = (n: number) => max(0, min(n, 1))
const noise = (x: number) => {
  const n = sin(x * 127.1 + 311.7) * 43758.5453
  return n - Math.floor(n)
}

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
  const end = color.startsWith('rgba(')
    ? color.replace(/,[^,)]+\)$/, ',0)')
    : color.startsWith('rgb(')
      ? color.replace('rgb(', 'rgba(').replace(')', ',0)')
      : color.slice(0, 7) + '00'
  g.addColorStop(1, end)
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function wave(c: C, x: number, y: number, r: number, color: string, width = 0.052) {
  if (r <= 0) return
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.stroke()
}

// Weathered sunken steel wreck hull with curved plates, rust bloom, recessed portals, and hanging kelp.
function hull(c: C, x: number, y: number, t: number) {
  c.save()
  c.translate(x, y)
  const g = c.createLinearGradient(0, -16, 0, 1)
  g.addColorStop(0, '#041220')
  g.addColorStop(0.55, '#102a38')
  g.addColorStop(0.84, '#243c44')
  g.addColorStop(1, '#5d392a')
  c.beginPath()
  c.moveTo(-0.4, -y - 1)
  c.lineTo(3.2, -y - 1.6)
  c.lineTo(4.7, -y - 4)
  c.lineTo(12, -y - 3.7)
  c.lineTo(13, -y - 2)
  c.lineTo(18.4, -y - 0.6)
  c.lineTo(18.1, -2.5)
  c.quadraticCurveTo(17.8, 0.2, 15.2, 0.3)
  c.lineTo(2.4, 0.3)
  c.quadraticCurveTo(-0.1, 0.1, -0.3, -2.6)
  c.closePath()
  c.fillStyle = g
  c.fill()
  line(c, `M5 ${-y - 3}h6M8 ${-y - 3}v-6l-4 5`, '#456074', 0.19)
  for (let j = 0; j < 4; j++)
    dot(c, 5.5 + j * 1.36, -y - 2.4, 0.23, j === 2 ? '#ffd592' : '#1b3845')
  // Soft steel plate seams and weathered rust streaks
  for (let j = 0; j < 6; j++) {
    const a = j * 3
    for (let i = 0; i < 4; i++) {
      const b = -1.2 - 4 * i
      c.strokeStyle = 'rgba(110,148,154,0.18)'
      c.lineWidth = 0.06
      c.beginPath()
      c.moveTo(a, b)
      c.lineTo(a, b - 4)
      c.lineTo(a + 3, b - 4)
      c.stroke()
      if (noise(j * 11 + i) > 0.45) {
        const rg = c.createLinearGradient(a + 1, b - 3.6, a + 1, b)
        rg.addColorStop(0, 'rgba(148,78,44,0.22)')
        rg.addColorStop(1, 'rgba(92,42,26,0)')
        c.fillStyle = rg
        c.fillRect(a + 0.4, b - 3.6, 0.9 + noise(i + j * 3) * 1.1, 3.4)
      }
      if (!i) {
        // Recessed porthole with brass rim and soft interior shadow
        dot(c, a + 1.5, b - 1.75, 0.66, '#4f4236')
        dot(c, a + 1.5, b - 1.75, 0.52, '#06121c')
        c.strokeStyle = 'rgba(202,160,112,0.34)'
        c.lineWidth = 0.08
        c.beginPath()
        c.arc(a + 1.5, b - 1.75, 0.59, -PI * 0.9, -PI * 0.15)
        c.stroke()
      }
    }
    // Gentle swaying algal tendrils from the bottom keel
    c.strokeStyle = 'rgba(32,76,72,0.52)'
    c.lineWidth = 0.09
    c.beginPath()
    const rx = a + 1.2
    c.moveTo(rx, 0.2)
    c.quadraticCurveTo(
      rx + sin(t * 0.9 + j) * 0.6,
      1.5,
      rx + sin(t * 0.9 + j + 1) * 0.9,
      2.7 + noise(j) * 1.3,
    )
    c.stroke()
  }
  // Keel warm warning strip and amber navigation lights
  const edgeGlow = c.createLinearGradient(0, -0.5, 0, 0.8)
  edgeGlow.addColorStop(0, 'rgba(235,146,92,0.55)')
  edgeGlow.addColorStop(1, 'rgba(235,146,92,0)')
  c.fillStyle = edgeGlow
  c.fillRect(0.5, -0.35, 16.8, 0.9)
  for (const i of [1.2, 16.4]) {
    halo(c, i, 0, 2.8, '#ff9d4348')
    dot(c, i, 0, 0.18, '#ffd498')
  }
  c.restore()
}

// Monumental weathered whale fall: curved sculpted ivory ribs, hollow socket, silt haze & bioluminescent mats.
function whaleFall(c: C, s: Float64Array, t: number) {
  c.save()
  c.translate(297, 54)
  const seen = s[S.Bones]
  const pulse = seen ? sat(1 - s[S.Haunt] / 4) : 0
  if (seen) halo(c, -6, -1, 18, '#5ef0e844')
  c.lineCap = 'round'

  // Soft abyssal sediment bank cradling the skeleton
  const bank = c.createRadialGradient(-12, 3.8, 2, -12, 3.8, 20)
  bank.addColorStop(0, 'rgba(22,42,56,0.68)')
  bank.addColorStop(1, 'rgba(6,16,28,0)')
  c.fillStyle = bank
  c.beginPath()
  c.ellipse(-12, 3.5, 22, 5.2, 0.04, 0, tau)
  c.fill()

  // Far-side ribs (darker atmospheric recession)
  for (let i = 0; i < 16; i++) {
    const x = -i * 0.88 - 2.4
    const y = sin(i * 0.23) * 0.8 + i * 0.055
    const l = 4.6 * sin((i + 1.8) * 0.175)
    c.strokeStyle = seen ? 'rgba(98,154,166,0.58)' : 'rgba(54,78,94,0.62)'
    c.lineWidth = 0.26 * (1 - i / 36)
    c.beginPath()
    c.moveTo(x - 0.15, y - 0.1)
    c.bezierCurveTo(x - 2.8, y + l * 0.35, x - 2.1, y + l * 0.85, x - 0.8, y + l * 1.05)
    c.stroke()
  }

  // Spine vertebrae arching into abyssal mist
  for (let i = 0; i < 32; i++) {
    const fade = sat(1 - i / 35)
    const x = -i * 0.88 - 2.35
    const y = sin(i * 0.23) * 0.8 + i * 0.055
    const w = 1 - i / 43
    const lit = seen && abs(i - 32 * pulse) < 4.5
    if (lit) halo(c, x, y, 2.8, '#fff2b688')
    const boneCol = lit
      ? '#fff6cc'
      : seen
        ? `rgba(218,244,236,${0.28 + 0.68 * fade})`
        : `rgba(148,172,182,${0.22 + 0.62 * fade})`
    // Neural spine dorsal ridge
    c.strokeStyle = boneCol
    c.lineWidth = 0.22 * w
    c.beginPath()
    c.moveTo(x, y - 0.1)
    c.quadraticCurveTo(x - 0.18 * w, y - 1.15 * w, x - 0.42 * w, y - 1.9 * w)
    c.stroke()
    // Vertebral centrum
    c.fillStyle = boneCol
    c.beginPath()
    c.ellipse(x, y, 0.56 * w, 0.44 * w, 0.1, 0, tau)
    c.fill()
    c.fillStyle = `rgba(38,58,72,${0.55 * fade})`
    c.beginPath()
    c.ellipse(x - 0.12 * w, y + 0.08 * w, 0.26 * w, 0.2 * w, 0.1, 0, tau)
    c.fill()
    // Near-side arched ribs with warm upper rim highlight
    if (i < 16) {
      const l = 4.65 * sin((i + 1.8) * 0.175)
      c.strokeStyle = lit ? '#fff5c8' : boneCol
      c.lineWidth = 0.25 * (1 - i / 36)
      c.beginPath()
      c.moveTo(x + 0.08, y + 0.04)
      c.bezierCurveTo(x + 2.25, y + l * 0.3, x + 1.5, y + l * 0.85, x + 0.2, y + l * 1.05)
      c.stroke()
    }
  }

  // Sculpted leviathan skull & lower jaw
  const skullGrad = c.createLinearGradient(-3, -3.5, 5, 2.5)
  skullGrad.addColorStop(0, seen ? '#e2f9f2' : '#bccfd4')
  skullGrad.addColorStop(0.55, seen ? '#8db4bc' : '#708b99')
  skullGrad.addColorStop(1, '#314756')
  path(
    c,
    'M-3.4 -0.3C-2.8 -2.8 -0.4 -3.2 1.8 -2.1L6.6 -0.15L4.5 0.5L1.2 0.35L-1.1 1.75L-3.2 1.1Z',
    skullGrad,
  )
  path(c, 'M-2.2 1.1Q1.2 3.2 6.4 0.35Q3.4 4.2 -2.1 2.2Z', skullGrad)
  // Hollow eye orbit with deep glow
  dot(c, -0.75, -0.32, 0.72, '#0a1c2c')
  halo(c, -0.75, -0.32, 2.6 + sin(t * 2.4) * 0.4, seen ? '#ffcb72aa' : '#7bdff078')
  dot(c, -0.75, -0.32, 0.24, seen ? '#fff0b8' : '#7be8f6')
  // Soft bone-eating plume motes
  for (let i = 0; i < 14; i++) {
    const px = -22 + noise(i * 5) * 26
    const py = -1.5 - ((t * 0.45 + noise(i * 9) * 6) % 5.5)
    dot(
      c,
      px,
      py,
      0.09 + noise(i) * 0.08,
      seen ? 'rgba(255,244,196,0.45)' : 'rgba(130,224,238,0.34)',
    )
  }
  c.restore()
}

// Monumental, organically shaded abyssal leviathan enveloped in deep volumetric haze.
function migrant(c: C, x: number, y: number, k: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  const tail = sin(t * 0.92) * 1.45
  const body = c.createLinearGradient(0, -3.8, 0, 3.6)
  body.addColorStop(0, '#c8e4e8')
  body.addColorStop(0.28, '#4e96a6')
  body.addColorStop(0.68, '#193b52')
  body.addColorStop(1, '#58899c')

  // Far pectoral silhouette
  c.fillStyle = 'rgba(24,52,72,0.55)'
  c.beginPath()
  c.moveTo(4.2, -0.8)
  c.quadraticCurveTo(1.2, -3.9, -2.8, -4.6)
  c.quadraticCurveTo(0.2, -2.4, 1.4, -0.8)
  c.closePath()
  c.fill()

  // Main sinuous cetacean body with wide notched flukes
  c.beginPath()
  c.moveTo(13.2, 0.05)
  c.bezierCurveTo(11.6, -1.7, 6.2, -3.15, -0.8, -2.25)
  c.bezierCurveTo(-5.8, -1.65, -9.8, -0.55 + tail * 0.45, -13.2, tail - 0.15)
  c.quadraticCurveTo(-15.4, tail - 2.1, -17.2, tail - 2.6)
  c.bezierCurveTo(-16.1, tail - 0.9, -15.3, tail - 0.25, -14.7, tail + 0.05)
  c.bezierCurveTo(-15.3, tail + 0.35, -16.1, tail + 1.0, -17.2, tail + 2.65)
  c.quadraticCurveTo(-15.4, tail + 2.0, -13.2, tail + 0.5)
  c.bezierCurveTo(-9.6, 0.8 + tail * 0.45, -5.0, 2.05, 0.5, 2.6)
  c.bezierCurveTo(6.8, 3.1, 11.8, 1.85, 13.2, 0.05)
  c.closePath()
  c.fillStyle = body
  c.fill()

  // Dorsal subtle highlight rim
  c.strokeStyle = 'rgba(218,248,244,0.34)'
  c.lineWidth = 0.22
  c.beginPath()
  c.moveTo(12.2, -0.45)
  c.bezierCurveTo(8.6, -2.15, 2.8, -2.85, -3.4, -1.85)
  c.stroke()

  // Ventral throat pleats
  c.strokeStyle = 'rgba(182,232,234,0.22)'
  c.lineWidth = 0.07
  for (let i = 1; i < 8; i++) {
    c.beginPath()
    c.moveTo(5.6, 0.65 + i * 0.15)
    c.quadraticCurveTo(8.6, 0.95 + i * 0.22, 12.1 - i * 0.62, 0.55 + i * 0.27)
    c.stroke()
  }

  // Luminous constellation mottling along the flank
  for (let i = 0; i < 20; i++) {
    const bx = 9.5 - i * 0.92
    const by = -0.9 + sin(i * 0.72) * 0.75 + (bx < -4 ? tail * 0.35 : 0)
    const glow = 0.35 + 0.45 * sin(t * 1.4 + i * 0.8)
    dot(c, bx, by, 0.09 + (i % 3) * 0.04, `rgba(220,252,248,${glow})`)
  }

  // Long graceful swept near pectoral flipper
  const finGrad = c.createLinearGradient(4, 0.2, -3, 5.4)
  finGrad.addColorStop(0, '#4d92a2')
  finGrad.addColorStop(0.6, '#1f4f66')
  finGrad.addColorStop(1, '#79bcc6')
  c.fillStyle = finGrad
  c.beginPath()
  c.moveTo(4.6, 0.55)
  c.bezierCurveTo(2.4, 2.5, -1.0, 4.4 + sin(t * 0.92) * 0.4, -4.4, 5.1 + sin(t * 0.92) * 0.5)
  c.bezierCurveTo(-2.5, 3.0, -0.4, 1.5, 1.6, 0.6)
  c.closePath()
  c.fill()
  dot(c, 5.8, 0.18, 0.16, '#0d2233')
  c.restore()
}

// Iridescent, chambered logarithmic nautilus / ammonite with waving translucent arms.
function ammonite(c: C, x: number, y: number, size: number, t: number) {
  const m = c.getTransform()
  const a = x * m.a + m.e,
    b = y * m.d + m.f,
    r = size * 3 * Math.abs(m.a)
  if (!m.b && !m.c && (a < -r || b < -r || a > c.canvas.width + r || b > c.canvas.height + r))
    return
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.rotate(0.14 * sin(t * 0.9))

  // Soft warm ambient glow
  halo(c, 0, 0, 1.75, 'rgba(255,196,126,0.16)')

  // Delicate undulating translucent tentacles extending from aperture
  c.lineCap = 'round'
  for (let i = 0; i < 8; i++) {
    const spread = (i - 3.5) * 0.17
    const wave1 = sin(t * 1.9 + i * 0.9) * 0.24
    const wave2 = cos(t * 1.5 + i * 1.1) * 0.34
    const len = 1.2 + (i % 3) * 0.28
    c.strokeStyle = i % 2 ? 'rgba(182,118,128,0.68)' : 'rgba(242,196,154,0.58)'
    c.lineWidth = 0.085 - (i % 2) * 0.02
    c.beginPath()
    c.moveTo(0.62, 0.28 + spread * 0.35)
    c.bezierCurveTo(
      1.0 + len * 0.25,
      0.55 + spread * 0.7 + wave1,
      1.15 + len * 0.5,
      0.85 + spread * 0.95 - wave2,
      1.2 + len * 0.72 + wave2 * 0.6,
      1.05 + spread * 1.1 + wave1,
    )
    c.stroke()
  }

  // Deep hooded aperture shadow & watchful dark eye
  c.fillStyle = '#311a2d'
  c.beginPath()
  c.ellipse(0.62, 0.25, 0.42, 0.36, 0.35, 0, tau)
  c.fill()
  dot(c, 0.85, 0.14, 0.12, '#0f0c18')
  dot(c, 0.89, 0.1, 0.04, '#ffeac4')

  shell ??= makeShell()
  c.drawImage(shell, -1.1, -1.1, 2.2, 2.2)
  c.restore()
}

let shell: HTMLCanvasElement | undefined
function makeShell() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 352
  const c = tile.getContext('2d')!
  c.setTransform(160, 0, 0, 160, 176, 176)
  c.lineCap = 'round'
  // Shaded pearlescent shell disc
  const shellGrad = c.createRadialGradient(-0.26, -0.32, 0.08, 0.05, 0.05, 1.08)
  shellGrad.addColorStop(0, '#fff0d0')
  shellGrad.addColorStop(0.38, '#dca276')
  shellGrad.addColorStop(0.76, '#7b4358')
  shellGrad.addColorStop(1, '#311c32')
  c.fillStyle = shellGrad
  c.beginPath()
  c.arc(0, 0, 0.98, 0, tau)
  c.fill()

  // Smooth chambered ribs curving along logarithmic spiral
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18
    const fade = 0.25 + 0.65 * (0.5 + 0.5 * cos(a + 0.9))
    c.strokeStyle = `rgba(255,232,196,${fade * 0.62})`
    c.lineWidth = 0.058
    c.beginPath()
    c.moveTo(cos(a) * 0.18, sin(a) * 0.18)
    c.quadraticCurveTo(
      cos(a + 0.38) * 0.64,
      sin(a + 0.38) * 0.64,
      cos(a + 0.12) * 0.96,
      sin(a + 0.12) * 0.96,
    )
    c.stroke()
    c.strokeStyle = `rgba(68,28,48,${fade * 0.38})`
    c.lineWidth = 0.04
    c.beginPath()
    c.moveTo(cos(a + 0.12) * 0.22, sin(a + 0.12) * 0.22)
    c.quadraticCurveTo(
      cos(a + 0.48) * 0.66,
      sin(a + 0.48) * 0.66,
      cos(a + 0.22) * 0.96,
      sin(a + 0.22) * 0.96,
    )
    c.stroke()
  }

  // Smooth outer spiral ridge & glossy mother-of-pearl specular crescent
  c.strokeStyle = '#ffebc6'
  c.lineWidth = 0.09
  c.beginPath()
  for (let i = 0; i <= 42; i++) {
    const th = i * 0.28
    const r = 0.065 * Math.exp(th * 0.23)
    if (r > 0.98) break
    const sx = cos(th) * r
    const sy = sin(th) * r
    if (i === 0) c.moveTo(sx, sy)
    else c.lineTo(sx, sy)
  }
  c.stroke()
  c.strokeStyle = 'rgba(255,250,235,0.68)'
  c.lineWidth = 0.11
  c.beginPath()
  c.arc(-0.08, -0.06, 0.78, -PI * 0.85, -PI * 0.28)
  c.stroke()
  return tile
}

// Fearsome, monumental armored Dunkleosteus-leviathan replacing the old maroon triangles.
let predator: ReturnType<typeof meshCreatures> | undefined
function hunter(c: C, s: Float64Array, t: number, spatial: boolean) {
  const x = s[S.HunterX],
    y = s[S.HunterY],
    hunt = s[S.Hunt]
  c.save()
  if (hunt === 1) {
    const a = Math.atan2(s[S.AimY] - y, s[S.AimX] - x)
    c.save()
    c.translate(x, y)
    c.rotate(a)
    const beam = c.createLinearGradient(3, 0, 58, 0)
    beam.addColorStop(0, 'rgba(255,192,126,0.48)')
    beam.addColorStop(1, 'rgba(255,148,88,0)')
    c.fillStyle = beam
    c.beginPath()
    c.moveTo(3, -0.5)
    c.lineTo(58, -3.2)
    c.lineTo(58, 3.2)
    c.lineTo(3, 0.5)
    c.closePath()
    c.fill()
    c.setLineDash([0.55, 0.4])
    line(c, 'M3 0H58', 'rgba(255,228,176,0.75)', 0.08)
    c.restore()
    wave(c, s[S.AimX], s[S.AimY], 3.4 - 1.9 * s[S.HuntTime], 'rgba(255,232,182,0.8)', 0.07)
  }

  if (spatial) {
    if (predator === undefined) predator = meshCreatures()
    if (predator?.available()) {
      const k = hunt === 4 ? sat(s[S.HuntTime] / 0.6) : 0
      const yaw = hunt === 4 ? PI * k : hunt === 3 ? PI : sin(t * 0.95) * 0.14
      const angle = hunt === 2 ? Math.atan2(s[S.ChargeY], s[S.ChargeX]) : 0
      halo(c, x, y, 8.8, '#10081475')
      if (hunt === 4 && k < 1) {
        halo(c, x + 5 + k * 10, y, 12 * (1 - k), '#fff8c8dd')
        wave(c, x + 5 + k * 10, y, 1 + k * 10, '#fff2ba', 0.09)
      }
      predator.update(false, t)
      const attack = hunt === 1 || hunt === 2
      predator.drawHunter(
        c,
        x,
        y,
        1,
        yaw,
        angle,
        t * 4.2,
        hunt === 2 ? 1 : 0.32,
        attack ? 0.95 : 0.12 + 0.06 * sin(t * 1.8),
        attack ? 1 : 0.5,
        hunt === 4 ? 1 - k : 0,
      )
      c.restore()
      return
    }
  }
  c.translate(x, y)
  if (hunt === 2) c.rotate(Math.atan2(s[S.ChargeY], s[S.ChargeX]))
  if (hunt === 4 && s[S.HuntTime] < 0.6) {
    const k = s[S.HuntTime] / 0.6
    halo(c, 5 + k * 10, 0, 12 * (1 - k), '#fff8c8dd')
    wave(c, 5 + k * 10, 0, 1 + k * 10, '#fff2ba', 0.09)
    c.scale(cos(PI * k), 1)
  } else if (hunt >= 3) {
    c.scale(-1, 1)
  }

  // Deep menacing dark halo separating the armored predator from pale Other Sea basalt
  halo(c, 0, 0.2, 8.8, 'rgba(10,8,20,0.48)')

  const beat = sin(t * (hunt === 2 ? 12 : 4.2))
  const jawOpen = hunt === 1 || hunt === 2 ? 1.18 : 0.22 + 0.08 * sin(t * 1.7)

  // Powerful undulating tail & ragged heterocercal caudal fin
  const tailGrad = c.createLinearGradient(-11, -3, -2, 3)
  tailGrad.addColorStop(0, '#171525')
  tailGrad.addColorStop(0.55, '#2b2236')
  tailGrad.addColorStop(1, '#121224')
  c.fillStyle = tailGrad
  c.beginPath()
  c.moveTo(-2.2, -1.9)
  c.bezierCurveTo(-5.2, -1.5, -7.8, -0.8 + beat * 0.45, -10.8, -3.5 + beat * 1.1)
  c.bezierCurveTo(-9.2, -1.1 + beat * 0.7, -8.8, 0.1 + beat * 0.6, -10.4, 2.7 + beat * 1.1)
  c.bezierCurveTo(-7.8, 0.9 + beat * 0.45, -4.8, 1.5, -2.0, 1.95)
  c.closePath()
  c.fill()

  // Torn dorsal & ventral battle fins
  c.fillStyle = '#2a1c30'
  c.beginPath()
  c.moveTo(-3.4, -1.55)
  c.quadraticCurveTo(-4.8, -3.6, -6.2, -3.1 + beat * 0.3)
  c.quadraticCurveTo(-5.1, -1.9, -4.5, -1.2)
  c.closePath()
  c.fill()
  c.beginPath()
  c.moveTo(-1.0, 1.2)
  c.bezierCurveTo(-1.8, 3.2, -3.6, 3.9, -4.5, 3.1)
  c.bezierCurveTo(-3.6, 2.0, -2.8, 1.4, -2.6, 1.0)
  c.closePath()
  c.fill()

  // Muscular armored torso fading from dark obsidian-slate into tarnished bronze-plum
  const bodyGrad = c.createLinearGradient(0, -2.6, 0, 2.5)
  bodyGrad.addColorStop(0, '#5a3a44')
  bodyGrad.addColorStop(0.32, '#2d2034')
  bodyGrad.addColorStop(0.76, '#141425')
  bodyGrad.addColorStop(1, '#322230')
  c.fillStyle = bodyGrad
  c.beginPath()
  c.moveTo(-6.2, 0.1)
  c.bezierCurveTo(-4.6, -2.0, -1.5, -2.75, 1.8, -2.25)
  c.bezierCurveTo(3.8, -1.95, 5.1, -1.1, 5.55, -0.1)
  c.lineTo(3.2, 0.15)
  c.bezierCurveTo(1.2, 2.1, -3.0, 2.15, -6.2, 0.1)
  c.closePath()
  c.fill()

  // Interlocking bony thoracic & cranial armor plates with warm rim bevels
  const plateGrad = c.createLinearGradient(-2.5, -2.6, 4.8, 0.4)
  plateGrad.addColorStop(0, '#4f3540')
  plateGrad.addColorStop(0.45, '#7e4f48')
  plateGrad.addColorStop(1, '#3d2534')
  c.fillStyle = plateGrad
  c.beginPath()
  c.moveTo(-2.6, -0.5)
  c.bezierCurveTo(-2.1, -2.35, -0.4, -2.65, 1.35, -2.2)
  c.bezierCurveTo(3.2, -1.95, 4.75, -1.25, 5.35, -0.15)
  c.quadraticCurveTo(3.5, -0.48, 1.9, -0.18)
  c.lineTo(1.5, -0.55)
  c.quadraticCurveTo(-0.3, -0.25, -2.6, -0.5)
  c.closePath()
  c.fill()

  // Plate seam lines and battle-scar bevel glints
  c.strokeStyle = 'rgba(232,172,126,0.46)'
  c.lineWidth = 0.085
  c.beginPath()
  c.moveTo(-2.1, -2.1)
  c.quadraticCurveTo(-0.2, -2.55, 4.8, -0.95)
  c.stroke()
  c.strokeStyle = 'rgba(18,12,24,0.72)'
  c.lineWidth = 0.11
  c.beginPath()
  c.moveTo(-0.5, -2.35)
  c.quadraticCurveTo(-1.1, -1.25, -0.7, -0.35)
  c.moveTo(1.4, -2.15)
  c.quadraticCurveTo(1.0, -1.1, 1.5, -0.25)
  c.stroke()

  // Razor bony fangs along the upper shear plate
  for (let i = 0; i < 4; i++) {
    const fx = 4.95 - i * 0.62
    c.fillStyle = '#e8cda4'
    c.beginPath()
    c.moveTo(fx, -0.3)
    c.lineTo(fx - 0.18, 0.38 - i * 0.04)
    c.lineTo(fx - 0.32, -0.28)
    c.closePath()
    c.fill()
  }

  // Hinged armored lower jaw
  const jawGrad = c.createLinearGradient(0.8, 0.2, 4.8, jawOpen + 0.8)
  jawGrad.addColorStop(0, '#442636')
  jawGrad.addColorStop(0.65, '#6b3b42')
  jawGrad.addColorStop(1, '#2a1828')
  c.fillStyle = jawGrad
  c.beginPath()
  c.moveTo(0.8, 0.18)
  c.lineTo(4.95, jawOpen)
  c.quadraticCurveTo(4.5, jawOpen + 0.65, 3.6, jawOpen + 0.72)
  c.quadraticCurveTo(1.9, jawOpen + 0.38, 0.7, 1.45)
  c.closePath()
  c.fill()
  // Bright edge bevel on lower shear blade
  c.strokeStyle = '#ffcb8c'
  c.lineWidth = 0.095
  c.beginPath()
  c.moveTo(1.6, 0.42)
  c.lineTo(4.85, jawOpen)
  c.stroke()

  // Searing ember eye with atmospheric warning flare
  halo(c, 2.75, -0.88, hunt === 1 ? 4.8 : 1.9, hunt === 1 ? '#ff4a1ccc' : '#ff682488')
  dot(c, 2.75, -0.88, 0.25, '#ffbe58')
  dot(c, 2.82, -0.92, 0.11, '#fff6d4')
  c.restore()
}

export function landmarks(
  c: C,
  world: World,
  left: number,
  right: number,
  t: number,
  orca: OrcaDraw,
  spatial: boolean,
) {
  if (left < 208 && right > 166) screw(c, t)
  fishingGround(c, world, left, right, t, !spatial)
  basin(c, world, orca)
  const { s, roof, floor } = world
  const x = s[0],
    y = s[1],
    stage = s[S.Stage],
    age = s[S.Haunt]
  c.save()
  if (right > 820) farSea(c, world, left, right, orca)
  if (right > 682 && left < 850 && stage <= 12) iceShelf(c, s, left, right, t, orca)
  coves(c, world, left, right, t, orca)
  huntingWater(c, s, t, orca)
  underworld(c, s, t, orca)
  if (left < 33 && age < 3) {
    wave(c, 15, 16, age * 6, '#ffebac9c')
    halo(c, 15, 13, 4, '#ffe7ab63')
  }
  if (right > 113 && left < 119) {
    const end = 19 * (1 - s[S.Net])
    c.strokeStyle = 'rgba(210,236,232,0.52)'
    c.lineWidth = 0.048
    c.beginPath()
    for (let i = 0; i < end; i += 0.72) {
      c.moveTo(115.35, i)
      c.lineTo(116.65, i + 0.72)
      c.moveTo(116.65, i)
      c.lineTo(115.35, i + 0.72)
    }
    c.stroke()
    line(c, `M115.35 0V${end}M116.65 0V${end}`, '#071a26', 0.14)
    halo(c, 116, end, 1.9, '#ffaa4455')
    dot(c, 116, end, 0.44, '#e59247')
    dot(c, 115.86, end - 0.12, 0.15, '#ffe0a8')
  }
  if (right > 139 && left < 161) hull(c, 141, 17, t)
  if (right > 209 && left < 232) hull(c, 211, 21, t)
  if (x > 116 && x < 246) {
    c.strokeStyle = 'rgba(182,248,244,0.34)'
    c.lineWidth = 0.036
    c.beginPath()
    for (let i = 0; i < 48; i++) {
      const a = left + ((((i * 7.283 - t * 8.4) % 60) + 60) % 60)
      const b = 1 + ((i * 7.43) % 29)
      if (b < floor(a) && b > roof(a)) {
        c.moveTo(a, b)
        c.lineTo(a + 0.35 - s[35] * 0.08, b - 0.04)
      }
    }
    c.stroke()
  }
  if (s[19] === 7 && s[16] < 2.2) {
    halo(c, s[17], s[18], 4, '#a2fffd65')
    for (let i = -3; i < 4; i++)
      line(c, `M${s[17] + 2 * i} ${s[18] - 0.42}l.55 .42l-.55 .42`, '#cefff3', 0.092)
  }
  if (right > 243 && left < 338) {
    const a = s[S.Bones] ? 297 : 282
    for (let j = 0; j < 3; j++) wave(c, a, 54, (t * 4 + j * 1.4) % 17, '#c7fff336', 0.04)
    if (stage === 4 && age < 3) wave(c, 278, 48, age * 22, '#ffeabbb5')
    whaleFall(c, s, t)
    if (s[S.Bones]) {
      c.save()
      c.globalAlpha = 0.62
      migrant(c, 291 + sin(t * 0.31) * 3, 44, 0.95, t)
      c.restore()
    }
    if (!s[S.Open]) {
      for (let i = 0; i < 16; i++) {
        const vx = 310 + (i - 7.5) * 0.14
        const lg = c.createLinearGradient(vx, 37, vx, 61)
        lg.addColorStop(0, 'rgba(130,240,244,0)')
        lg.addColorStop(0.5, 'rgba(130,240,244,0.16)')
        lg.addColorStop(1, 'rgba(130,240,244,0)')
        c.strokeStyle = lg
        c.lineWidth = 0.22
        c.beginPath()
        c.moveTo(vx, 37)
        c.quadraticCurveTo(vx + sin(t + i * 0.7) * 0.6, 49, vx, 61)
        c.stroke()
      }
    } else halo(c, 315, 51, 13, '#ffe3a490')
  }
  if (right >= 310 && left < 704) {
    // Sculpted organic overhead basalt ceiling matching the authoritative roof(x) collision contour
    const rStart = max(310, left - 2)
    const rEnd = min(704, right + 2)
    c.save()
    c.beginPath()
    c.moveTo(rStart, -40)
    c.lineTo(rStart, roof(rStart))
    for (let a = rStart + 1.0; a < rEnd; a += 1.0) {
      const m = a - 0.5
      c.quadraticCurveTo(m, roof(m), a, roof(a))
    }
    c.lineTo(rEnd, roof(rEnd))
    if (rEnd === 704) {
      c.lineTo(703.7, -1.5)
      c.lineTo(702.1, -2)
      c.lineTo(700.5, -5)
      c.lineTo(698, -4.6)
      c.lineTo(695, -9)
      c.lineTo(690, -12)
    }
    c.lineTo(rEnd === 704 ? 688 : rEnd, -40)
    c.closePath()
    const ceilingGrad = c.createLinearGradient(0, -10, 0, 32)
    const isOther = sat((x - 386) / 40)
    ceilingGrad.addColorStop(0, isOther > 0.5 ? '#1b1d28' : '#06111c')
    ceilingGrad.addColorStop(0.65, isOther > 0.5 ? '#3b3740' : '#0d2030')
    ceilingGrad.addColorStop(1, isOther > 0.5 ? '#6e6460' : '#183444')
    c.fillStyle = ceilingGrad
    c.fill()
    c.clip()
    if (rEnd === 704) {
      const ice = c.createLinearGradient(694, 0, 705, 1)
      ice.addColorStop(0, '#16406800')
      ice.addColorStop(1, '#88dcea')
      c.fillStyle = ice
      c.fillRect(694, -20, 12, 64)
      for (let i = 0; i < 21; i++) {
        const x = 693 + i * 0.54
        path(c, `M${x} -6l-1 12 2 ${noise(i) * 16}Z`, i % 3 ? '#03345153' : '#d8fbff6b')
      }
    }
    // Layered geological strata bands (no harsh triangle sawteeth!)
    for (let band = 0; band < 3; band++) {
      c.beginPath()
      const off = band * 2.2 + 0.6
      for (let a = rStart; a <= rEnd + 1; a += 1.5) {
        const yy = roof(a) - off + sin(a * 0.14 + band * 1.9) * 1.1
        if (a === rStart) c.moveTo(a, yy)
        else c.lineTo(a, yy)
      }
      c.lineTo(rEnd + 1, -40)
      c.lineTo(rStart, -40)
      c.closePath()
      c.fillStyle =
        isOther > 0.5
          ? ['rgba(220,198,176,0.16)', 'rgba(84,74,80,0.22)', 'rgba(20,18,28,0.28)'][band]
          : ['rgba(94,166,178,0.12)', 'rgba(20,48,66,0.25)', 'rgba(4,14,24,0.34)'][band]
      c.fill()
    }
    c.restore()
    // Delicate sunlit/mineral rim highlight tracing the underside lip (soft & organic)
    c.strokeStyle = x > 386 ? 'rgba(244,218,186,0.22)' : 'rgba(98,196,204,0.16)'
    c.lineWidth = 0.11
    c.beginPath()
    for (let a = rStart; a <= rEnd; a += 1.0) {
      const yy = roof(a) - 0.05
      if (a === rStart) c.moveTo(a, yy)
      else c.lineTo(a, yy)
    }
    c.stroke()
  }
  if (right > 325 && left < 480) {
    c.save()
    c.globalAlpha = 0.44
    migrant(c, 365 + 8 * sin(0.2 * t), 40, 1.62, t * 0.71)
    c.restore()
    for (const [a, b, open] of [
      [402, 36, s[S.First]],
      [437, 52, s[S.Second]],
    ]) {
      if (a < left - 5 || a > right + 5) continue
      for (let i = roof(a); i < floor(a); i += 0.55) {
        if (abs(i - b) < open * 5.5) continue
        const z = a + sin(i * 1.1 + t) * 0.36
        halo(c, z, i, 0.9, 'rgba(255,236,188,0.24)')
        dot(c, z, i, 0.22, 'rgba(44,98,118,0.65)')
        dot(c, z, i, 0.1, '#fff6cc')
      }
      halo(c, a, b, 7, '#ffefd575')
      for (let j = 0; j < 3; j++) wave(c, a, b, ((t + j) * 1.15) % 3.45, '#fffde190', 0.045)
    }
  }
  if (right > 448) {
    for (let j = 0; j < 32; j++) {
      const a = 451 + j * 5.55 + sin(t * 0.42 + j) * 2
      if (a < left - 4 || a > right + 4) continue
      const b = roof(a) + 4 + (floor(a) - roof(a) - 8) * (0.5 + 0.44 * sin(j * 6.75 + t * 0.21))
      ammonite(c, a, b, 0.36 + 0.68 * abs(sin(j * 2)), t + j)
    }
  }
  if (stage === 6) {
    const sx = s[S.SpiralX] || 499
    const v = s[S.SpiralSpeed]
    c.save()
    if (s[S.Hunt] !== 4) c.globalAlpha = 0.32
    halo(c, sx, 43, 13, '#ffbf6199')
    for (let j = 0; j < 28; j++) {
      const k = (t * 1.7 + j / 28) % 1
      dot(c, sx - v * k, 43 + sin(j * 27) * (1 + k * 3), 0.14 * (1 - k), '#fff4ca')
    }
    ammonite(c, sx, 43, 4.1, t)
    if (s[S.Hunt] === 4 && s[16] < 0.9) wave(c, sx, 43, 4 + s[16] * 5, '#fff8ce')
    c.restore()
    if (
      (s[S.Hunt] === 1 || (s[S.HunterX] > left - 13 && s[S.HunterX] < right + 13)) &&
      (s[S.Hunt] !== 4 || s[S.HuntTime] < 3)
    )
      hunter(c, s, t, spatial)
  }
  if (stage === 7 && s[S.SpiralX] && s[S.Shaft] < 4) {
    const k = s[S.Shaft]
    const sx = s[S.SpiralX]
    const sy = 43 + min(34, k * 22)
    c.save()
    c.globalAlpha = sat(4 - k)
    halo(c, sx, sy, 12, '#ffbd6b96')
    ammonite(c, sx, sy, 4.1, t)
    if (k > 0) {
      for (let j = 0; j < 38; j++) {
        const a = sx + sin(j * 18) * (8 + k * 3)
        const b = 58 + (j % 9) + k * k * (1 + (j % 4))
        c.fillStyle = j % 2 ? 'rgba(62,108,112,0.75)' : 'rgba(28,48,66,0.82)'
        c.beginPath()
        c.moveTo(a - 0.9, b)
        c.lineTo(a + 0.3, b - 1.1)
        c.lineTo(a + 1.1, b + 0.6)
        c.lineTo(a - 0.2, b + 1.3)
        c.closePath()
        c.fill()
      }
    }
    c.restore()
  }
  if (right > 541 && left < 576) {
    const d = s[S.Shatter]
    if (d < 2.5) {
      c.save()
      c.globalAlpha = sat(1 - d * 0.44)
      for (let j = 0; j < 28; j++) {
        const a = 554 + sin(j * 9.182) * (1.42 + 6 * d)
        const b = 20 + j * 1.45 + cos(j) * d * 9 + d * d * 3
        const g = c.createLinearGradient(a - 2, b - 2, a + 2, b + 2)
        g.addColorStop(0, '#c88c62')
        g.addColorStop(0.55, '#6e4042')
        g.addColorStop(1, '#2a1d2c')
        c.fillStyle = g
        c.beginPath()
        c.moveTo(a - 2.1, b + 0.2)
        c.quadraticCurveTo(a - 0.4, b - 2.3 + sin(j), a + 1.8, b - 1.1)
        c.lineTo(a + 2.1, b + 1.5)
        c.quadraticCurveTo(a + 0.1, b + 2.8, a - 2.1, b + 0.2)
        c.closePath()
        c.fill()
        c.strokeStyle = 'rgba(255,214,142,0.52)'
        c.lineWidth = 0.09
        c.stroke()
      }
      if (stage === 7) halo(c, 554, s[S.HunterY], 16, '#fff1c8cc')
      c.restore()
    }
  }
  if (right > 555 && left < 660) {
    const time = s[S.Finale]
    if (stage >= 7) {
      for (let i = 0; i < 5; i++) {
        const a = 593 + i * 9 + sin(t * 0.6 + i) * 3 + min(time, 7) * 2
        const b = 39 + 9 * sin(i * 1.6 + t * 0.26)
        orca(
          c,
          a,
          b,
          0.7 + i * 0.073,
          1,
          cos(i + t * 0.26) * 0.21,
          t * 3 + i,
          0.57,
          0,
          0,
          0.65,
          i % 2,
        )
        if (stage === 7 || time < 5) wave(c, a, b, (t * 4 + i * 3) % 11, '#fff8d270', 0.04)
      }
    }
    if (stage === 8 && x < 660) {
      c.save()
      c.globalAlpha = sat(time * 0.38) * 0.85
      migrant(c, min(x, 622) - 29 + min(33, time * 6), min(y, 47) - 8, 2.05, t)
      c.restore()
      for (let j = 0; j < 4; j++) wave(c, x, y, (time - j * 0.29) * 6, '#fff6cfa0')
    }
    if (stage < 8) {
      for (let j = 0; j < 6; j++) {
        const lg = c.createLinearGradient(646, 13, 646, 76)
        lg.addColorStop(0, 'rgba(255,246,192,0)')
        lg.addColorStop(0.5, 'rgba(255,246,192,0.22)')
        lg.addColorStop(1, 'rgba(255,246,192,0)')
        c.strokeStyle = lg
        c.lineWidth = 0.45
        c.beginPath()
        c.moveTo(646, 13)
        c.quadraticCurveTo(644 + sin(j + t) * 4, 44, 646, 76)
        c.stroke()
      }
    }
    if (stage >= 8) halo(c, 650, 39, 24, '#f8ead48a')
  }
  c.restore()
}

// Translucent crystalline glacial ice shelves with refracted cerulean undersides.
function iceShelf(c: C, s: Float64Array, left: number, right: number, t: number, orca: OrcaDraw) {
  const stage = s[S.Stage]
  for (const [a, b, h] of [
    [718, 748, 8],
    [748, 762, 3],
    [762, 796, 12],
  ]) {
    if (right < a || left > b || (a === 748 && stage >= 10)) continue
    const g = c.createLinearGradient(0, -0.3, 0, h)
    g.addColorStop(0, '#f4fffc')
    g.addColorStop(0.22, '#bce9f0')
    g.addColorStop(0.68, '#4a9ec0')
    g.addColorStop(1, '#1c5a80')
    c.beginPath()
    c.moveTo(a, -0.25)
    c.lineTo(b, -0.25)
    c.lineTo(b, h - 1.0)
    for (let i = b; i >= a; i -= 2.5) {
      c.lineTo(i, h - 0.35 + sin(i * 1.9) * 0.55)
    }
    c.closePath()
    c.fillStyle = g
    c.fill()
    c.save()
    c.clip()
    for (let i = a; i < b; i += 0.53) {
      const u = noise(i),
        k = h * (0.22 + 0.76 * u)
      path(
        c,
        `M${i} 0l${u * 4 - 1} ${k}l.65 ${-k * 0.32}L${i + 1.4} 0Z`,
        u > 0.55 ? '#efffff37' : '#17458d2a',
      )
      if (u > 0.76) line(c, `M${i} 0l1 ${k * 0.43}l-.55 .14l.72 ${k * 0.44}`, '#dfffff93', 0.052)
    }
    for (let j = 0; j < 9; j++)
      line(c, `M${a} ${h * 0.65 + j * 0.23}q8 ${sin(j * 0.4) * 2} 17 -1t19 0`, '#afffff30', 0.054)
    c.restore()
    c.strokeStyle = 'rgba(220,255,255,0.52)'
    c.lineWidth = 0.1
    c.beginPath()
    c.moveTo(a, h - 0.6)
    for (let i = a; i <= b; i += 2.5) c.lineTo(i, h - 0.3 + sin(i * 1.9) * 0.55)
    c.stroke()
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
      const a = 755 + sin(i * 8) * (6 + d * 1.1)
      const b = 3 - d * 4 + sin(i * 0.55) * d * 3 + d * d * 0.9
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
      2, // calf variant
    )
    for (let i = 0; i < 3; i++) wave(c, cx, cy, (s[S.CalfCall] - 0.22 * i) * 9, '#ffe1a360')
  }
  if (right > 792) {
    const u = s[S.Leap] - 1
    const leap = u > 0 ? u * (2 - u) * 8 : 0
    const ox = stage === 12 ? min(856, max(805, s[0] + 7)) : 825
    const oy = stage === 12 ? max(0.4, s[1] * 0.6 + 1) - leap : 5 + sin(t)
    orca(
      c,
      ox,
      oy,
      1.15,
      stage === 12 ? 1 : -1,
      u > 0 ? (u - 1) * 1.33 : -0.1,
      t * 3,
      0.48,
      0,
      0,
      0.12,
      1, // companion variant
    )
    if (stage === 12)
      orca(c, ox - 14, 2.6 + sin(t), 0.82, 1, 0.12 * cos(t), t * 4, 0.55, 0, 0, 0, 2)
    else for (let i = 0; i < 3; i++) wave(c, ox, oy, (t * 6 + i * 2) % 20, '#fff9c18c')
  }
}

// Sculpted organic stone monoliths & basalt arches replacing the ugly raw sawtooth rectangles!
function coves(c: C, { s, ledges }: World, left: number, right: number, t: number, orca: OrcaDraw) {
  c.save()
  for (const [a, b, y, h] of [
    ...ledges,
    ...(s[108] === 14 && !s[274] ? [[1060, 1081, 106, 5]] : []),
    ...(s[108] === 14 && !s[275] ? [[1038, 1053, 129, 11]] : []),
    [168, 201, 10, 22],
    [207, 224, 32, 6],
    [258, 294, 24, 10],
    [250, 276, 60, 8],
    [1438, 1485, 64, 7],
    [349, 377, 49, 12],
    ...(s[154]
      ? [
          [360, 374, 77, 7],
          [386, 393, 77, 7],
        ]
      : [[360, 393, 77, 7]]),
    ...(s[S.Shaft]
      ? [
          [564, 573, 58, 9],
          [591, 601, 58, 9],
        ]
      : [[564, 601, 58, 9]]),
  ]) {
    if (a > right + 3 || b < left - 3) continue
    const deepStone = a >= 340
    const rad = min(2.8, h * 0.42)
    c.save()
    c.beginPath()
    // Organic rounded basalt shelf silhouette (smooth corner blending — ZERO corner step/spike!)
    const span = b - a
    c.moveTo(a, y + rad)
    c.quadraticCurveTo(a + 0.1, y, a + rad, y)
    for (let px = a + rad; px <= b - rad; px += 2.4) {
      const env = Math.sin((PI * (px - (a + rad))) / max(1, span - 2 * rad))
      const topUnd = (sin(px * 0.55) * 0.24 + cos(px * 0.9) * 0.14) * env
      c.lineTo(px, y + topUnd)
    }
    c.lineTo(b - rad, y)
    c.quadraticCurveTo(b - 0.1, y, b, y + rad)
    c.lineTo(b, y + h - rad)
    c.quadraticCurveTo(b - 0.1, y + h, b - rad, y + h)
    for (let px = b - rad; px >= a + rad; px -= 2.4) {
      const env = Math.sin((PI * (px - (a + rad))) / max(1, span - 2 * rad))
      const botUnd = sin(px * 0.48 + 1.2) * 0.28 * env
      c.lineTo(px, y + h + botUnd)
    }
    c.lineTo(a + rad, y + h)
    c.quadraticCurveTo(a + 0.1, y + h, a, y + h - rad)
    c.closePath()

    const g = c.createLinearGradient(a, y, a, y + h)
    if (a === 1716) {
      g.addColorStop(0, '#ffe5b8')
      g.addColorStop(0.09, '#aa6477')
      g.addColorStop(0.5, '#301432')
      g.addColorStop(0.93, '#6e4162')
      g.addColorStop(1, '#ffcd9b')
    } else if (a > 720 && a < 800) {
      g.addColorStop(0, '#adffff')
      g.addColorStop(0.17, '#448faa')
      g.addColorStop(0.78, '#114060')
      g.addColorStop(1, '#66b0c3')
    } else if (a >= 1030) {
      g.addColorStop(0, '#bb8660')
      g.addColorStop(0.1, '#482e43')
      g.addColorStop(0.76, '#130f26')
      g.addColorStop(1, '#784657')
    } else if (deepStone) {
      g.addColorStop(0, '#2a4a58')
      g.addColorStop(0.18, '#132836')
      g.addColorStop(0.72, '#06111c')
      g.addColorStop(1, '#182b3a')
    } else {
      g.addColorStop(0, '#3e6e70')
      g.addColorStop(0.22, '#183846')
      g.addColorStop(0.75, '#091a28')
      g.addColorStop(1, '#22384c')
    }
    c.fillStyle = g
    c.fill()

    // Soft internal geological strata ledges & moss/bioluminescent fissures
    c.save()
    c.clip()
    for (let layer = 0; layer < 3; layer++) {
      const ly = y + (h * (layer + 1)) / 4
      c.fillStyle = deepStone
        ? ['rgba(68,128,142,0.14)', 'rgba(12,28,42,0.34)', 'rgba(42,96,112,0.12)'][layer]
        : ['rgba(94,162,158,0.15)', 'rgba(10,32,46,0.28)', 'rgba(54,108,118,0.14)'][layer]
      c.beginPath()
      c.moveTo(a - 1, ly)
      for (let px = a; px <= b + 2; px += 4) {
        c.lineTo(px, ly + sin(px * 0.35 + layer * 2.1) * 0.85)
      }
      c.lineTo(b + 1, y + h + 2)
      c.lineTo(a - 1, y + h + 2)
      c.closePath()
      c.fill()
    }
    c.restore()

    // Subtle geological rim highlight strictly clipped to the sculpted stone contour (zero corner overhang!)
    c.save()
    c.strokeStyle = deepStone ? 'rgba(116,204,216,0.20)' : 'rgba(136,214,202,0.24)'
    c.lineWidth = 0.12
    c.beginPath()
    c.moveTo(a + rad, y + 0.04)
    for (let px = a + rad; px <= b - rad; px += 2.4) {
      const env = Math.sin((PI * (px - (a + rad))) / max(1, span - 2 * rad))
      const topUnd = (sin(px * 0.55) * 0.24 + cos(px * 0.9) * 0.14) * env
      c.lineTo(px, y + topUnd + 0.04)
    }
    c.stroke()
    c.restore()

    if (a === 1716) {
      for (let i = 1719; i < 1763; i += 3) {
        line(c, `M${i} 77.3l1.5 2.7-1.5 2.7-1.5-2.7Z`, '#ffc58175', 0.1)
        dot(c, i, 80, 0.13 + 0.1 * sin(i - t * 5), '#ffe8ac')
      }
    }
    // Soft atmospheric fade pooling along the rock base (no straight dangling sticks!)
    if (deepStone) {
      for (let j = a + 3.0; j < b - 2.5; j += 4.2) {
        const py = y + h + sin(j * 0.48 + 1.2) * 0.2
        halo(c, j, py + 0.1, 1.35, 'rgba(72,216,228,0.16)')
        dot(c, j, py + 0.05, 0.12 + noise(j) * 0.08, 'rgba(154,252,250,0.48)')
      }
    } else {
      for (let j = a + 2.2; j < b - 2; j += 3.4) {
        const sway = sin(t * 0.85 + j * 0.7) * 0.22
        c.strokeStyle = 'rgba(42,102,94,0.40)'
        c.lineWidth = 0.085
        c.beginPath()
        c.moveTo(j, y + h - 0.1)
        c.quadraticCurveTo(j + sway * 1.2, y + h + 0.7, j + sway * 1.8, y + h + 1.5)
        c.stroke()
      }
    }
    c.restore()
  }

  if (s[108] === 2 && s[127]) {
    c.save()
    c.translate(s[133], s[134])
    c.scale(s[127] === 2 ? (s[256] > 0 ? 1 : -1) : Math.sign(cos(s[8] * 1.4)), 1)
    if (s[255] > 0) wave(c, 0, 0, 2, '#ffb959', 0.13)
    halo(c, 0, 0, 3.2, '#ffbc6587')
    path(c, 'M1.3 0Q.42 -.73 -1 0Q.3 .65 1.3 0', '#e76444')
    path(c, 'M1.3 0Q.8 .03 .64 -.25L.88 .19Z', '#21504b')
    path(c, 'M-.8 0L-1.5 -.38L-1.4 .4Z', '#d6ac71')
    dot(c, 1, -0.06, 0.055, '#fffad6')
    c.restore()
  }
  if (left < 183 && right > 137) {
    if (!s[43]) {
      line(c, 'M170 32V52M170 39H158', '#e6a85a', 0.14)
      for (let j = 32; j < 52; j += 1.2) line(c, `M169.1 ${j}l1.8 .9l-1.8 .9`, '#9fb8c088', 0.07)
      halo(c, 158, 39, 4.2, '#ffb743a8')
      dot(c, 158, 39, 0.58, '#e88b3a')
    }
    const k = min(s[43], 6)
    if (s[43] > 5) c.globalAlpha = sat(6 - s[43])
    c.save()
    c.translate(154 + 3 * k, 39 + sin(t * 2) - k * 0.66)
    c.rotate(0.13 * sin(t))
    seal(c)
    c.restore()
    c.globalAlpha = 1
  }
  if (right > 325 && left < 416) {
    for (const [j, a, b, color] of [
      [44, 384, 68, '#ff96b6'],
      [45, 342, 72, '#75edff'],
      [46, 374, 101, '#ffca69'],
    ] as const) {
      let rx = s[j] ? s[0] - 5 - (j - 44) * 3 : a + sin(t) * 1.2
      let ry = s[j] ? s[1] + 2 * sin(t + j * 2) : b + sin(t * 1.7)
      c.save()
      if (s[j]) {
        // Compress the group in a shaft and fan out again in open water.
        if (ry > 47 && ry < 63 && rx > 347 && rx < 379) rx = s[0] > 363 ? 379 : 347
        if (ry > 75 && ry < 86 && rx > 358 && rx < 395)
          rx = s[154] && Math.abs(s[0] - 380) < 7 ? 380 : s[0] > 376 ? 395 : 358
        ry = Math.max(ry, 32)
      }
      c.translate(rx, ry)
      const sc = s[j] ? 0.56 : 1
      c.scale(sc, sc)
      halo(c, 0, 0, 8.5, color + '72')
      const v = sin(t * 2 + j) * 1.6
      c.strokeStyle = color
      c.lineWidth = 0.09
      c.beginPath()
      c.moveTo(0, 0)
      c.quadraticCurveTo(-4, 0.8, -7, sin(t) * 1.1)
      c.stroke()
      const rayGrad = c.createRadialGradient(0.4, -0.2, 0.1, 0, 0, 2.2)
      rayGrad.addColorStop(0, '#fffdf5')
      rayGrad.addColorStop(0.55, color)
      rayGrad.addColorStop(1, color + '44')
      c.fillStyle = rayGrad
      c.beginPath()
      c.moveTo(-2, 0)
      c.quadraticCurveTo(-1, -1, -2, v - 2.1)
      c.quadraticCurveTo(1, -1, 2.1, 0)
      c.quadraticCurveTo(0, 1, -2, v + 2.1)
      c.closePath()
      c.fill()
      dot(c, 1.4, -0.09, 0.12, '#142333')
      if (!s[j]) wave(c, 0, 0, j === 45 ? 5 * (1 - s[47]) : (t * 2) % 6, color, 0.045)
      c.restore()
    }
  }
  if (right > 558 && left < 647 && s[108] === 7 && s[138] < 1) {
    const sx = s[139],
      sy = s[140]
    halo(c, sx, sy, 8, '#ffb94899')
    orca(c, sx, sy, 0.92, 1, -0.1, t * 3, 0.46, 0, 0, 1, 3) // ancient spectral singer variant
    for (let i = 0; i < 3; i++) wave(c, sx, sy, (s[8] % 4) * 10 - i * 2, '#ffeabe80', 0.045)
    const d = Math.hypot(sx - s[0], sy - s[1])
    if (d > 12)
      wave(
        c,
        s[0] + ((sx - s[0]) * 10) / d,
        s[1] + ((sy - s[1]) * 10) / d,
        1 + sin(t * 4) * 0.45,
        '#fff6bf',
      )
    if (s[142]) halo(c, s[142], s[143], 3, '#fffcd489')
  }
  c.restore()
}

function seal(c: C) {
  const sg = c.createLinearGradient(0, -0.8, 0, 0.8)
  sg.addColorStop(0, '#c8dbd6')
  sg.addColorStop(0.55, '#8ca8b2')
  sg.addColorStop(1, '#4c6572')
  path(c, 'M1.1 -.35Q-.7 -1.05 -2.05 0L-2.65 -.32L-2.45 .4L-2.0 .15Q-.2 1.05 1.1 .36Z', sg)
  dot(c, 1.02, 0, 0.54, '#c8dbd4')
  dot(c, 1.2, -0.14, 0.11, '#081826')
  dot(c, 1.24, -0.17, 0.036, '#e8fffb')
  path(c, 'M0 .21Q-.12 1 -.88 1L-.46 .2Z', '#475c73')
  line(c, 'M-.3 -.45L-.5 .45', '#ffb657', 0.16)
}

function fishingGround(
  c: C,
  world: World,
  left: number,
  right: number,
  t: number,
  sparse: boolean,
) {
  const s = world.s
  if (s[108] === 5 && s[150]) {
    if (!s[154]) {
      halo(c, 380, 84, 6, '#84fbff66')
      line(c, 'M375 84L378 82L377 81L381 80L380 77M381 80L384 83L386 83', '#bfffffb3', 0.11)
    } else {
      const age = t - s[154]
      if (age < 2) {
        c.save()
        c.globalAlpha = sat(1 - age / 2)
        halo(c, 380, 81, 9, '#abffffac')
        for (let i = 0; i < 42; i++) {
          const x = 380 + sin(i * 16) * (5 + age * 3),
            y = 78 + noise(i) * 6 - age * noise(i + 8) * 9 + age * age * 6
          path(c, `M${x} ${y}l.8 -.4l.4 .9l-.8 .3Z`, i % 3 ? '#1e495b' : '#68bbc2')
        }
        c.restore()
      }
    }
  }
  const ghost = s[108] === 5 && s[150] && !s[154]
  if (left < 111 && right > 51) {
    for (let i = 0; i < 51; i++) {
      const x = 56 + noise(i + 2) * 49
      const y = world.floor(x) + 0.4
      if (x < left - 6 || x > right + 6 || (sparse && i % 3 === 2)) continue
      const h = min(y - 2, (x < 74 || x > 94 ? 17 : 5) * (1 + noise(i + 89)))
      c.save()
      const g = c.createLinearGradient(x, y - h, x, y)
      g.addColorStop(0, i % 3 ? '#77996399' : '#bec35d99')
      g.addColorStop(0.41, '#185f4cae')
      g.addColorStop(1, '#082932ce')
      c.fillStyle = c.strokeStyle = g
      c.lineWidth = 0.055
      const segments = Math.ceil(h * (sparse ? 0.43 : 0.76))
      let bx = x,
        by = y
      for (let j = 1; j <= segments; j++) {
        const a = j / segments,
          Y = y - h * a
        const near = sat(1 - Math.hypot(x - s[0], Y - s[1]) / 6)
        const X =
          x +
          a *
            (1.18 * sin(0.73 * t - 0.17 * x - 0.11 * Y) +
              0.42 * sin(t * 0.71 + i - a * 4) +
              0.38 * sin(a * 11 + t + i) +
              near * s[505] * s[2] * 0.13)
        c.beginPath()
        c.moveTo(bx, by)
        c.lineTo(X, Y)
        c.stroke()
        const d = (j % 2 ? 1 : -1) * (0.48 + noise(j + i)),
          l = min(Y - 0.15, 1 + noise(i + j + 14) * 2)
        const bend = sin(t * 0.98 + j * 0.8 + i) * 0.76
        c.beginPath()
        c.moveTo(X, Y)
        c.bezierCurveTo(X + d * 1.4, Y - 0.45 * l, X + d * 0.42, Y - 0.54 * l, X + d + bend, Y - l)
        c.bezierCurveTo(X + d * 0.87, Y - 0.67 * l, X + d * 1.84, Y - 0.2 * l, X, Y)
        c.fill()
        bx = X
        by = Y
      }
      c.restore()
    }
  }
  if (!ghost && (s[108] !== 2 || left > 110)) return
  const x = ghost ? 380 : s[152],
    y = ghost ? s[155] : 36 - 7 * sin((min(0, s[153]) * PI) / 2)
  c.save()
  c.translate(x, y)
  if (ghost) {
    c.rotate(-PI / 2)
    c.globalAlpha = 0.35 + 0.55 * sat(2 - s[16])
    wave(c, 0, 0, 3 + sin(t * 3), '#98ffff')
  } else if (s[153]) c.scale(-1, 1)
  halo(c, 0, 0, 6, ghost ? '#72fbffce' : '#ffe28b69')
  c.scale(1.45, 1.45)
  const tail = sin(t * 12) * 0.26
  path(c, `M-1.4 0L-2.4 ${-1 + tail}Q-2 ${tail} -2.4 ${1 + tail}Z`, '#e7b452')
  path(c, 'M-1.7 0Q0 -1.1 1.8 0Q.3 1.05 -1.7 0', ghost ? '#aeffff' : '#f5d990')
  path(c, 'M-1.7 0L-.45 -.46L-.53 -.97L.25 -.51Q1 -.5 1.8 0Q0 -.23 -1.7 0', '#134e73')
  for (let i = 0; i < 5; i++) line(c, `M${-0.93 + i * 0.32} -.28l.14 .52`, '#eaffff', 0.08)
  dot(c, 1.1, -0.07, 0.13, '#071d35')
  c.restore()
}

// The long crossing. Local origin at the shoulder, metres in world space.
function giant(c: C, x: number, y: number, k: number, t: number) {
  c.save()
  c.translate(x, y)
  c.scale(k, k)
  c.rotate(0.085 * sin(t))
  const f = 2.3 * sin(t * 1.6),
    q = f * 0.32
  const g = c.createLinearGradient(0, -3, 0, 2.7)
  g.addColorStop(0, '#749699')
  g.addColorStop(0.28, '#25425a')
  g.addColorStop(0.75, '#112337')
  g.addColorStop(1, '#abbebe')
  path(
    c,
    `M-13 ${f} Q-8 ${q - 0.7} -6 -1.6 L-5.7 -2.45 L-4.9 -1.9 Q3 -3.6 9 -.72 Q10 .5 7 1.6 Q2 3.7 -4 1.4 Q-9 ${q + 0.6} -13 ${f + 0.38}Z`,
    g,
  )
  path(
    c,
    `M-12 ${f} q-2 -1 -4 -1 Q-15 ${f + 0.4} -12 ${f + 0.6} L-14 ${f + 1.5}Q-11 ${f + 1} -12 ${f}`,
    '#21394e',
  )
  for (let j = 0; j < 8; j++)
    line(c, `M${3 - 0.32 * j} ${0.58 + 0.2 * j} Q6 ${0.8 + j * 0.29} 9 -.16`, '#b7cbca9c', 0.072)
  for (let i = 0; i < 27; i++)
    dot(c, 3 + noise(i) * 5, -1.4 + noise(18 + i) * 0.96, 0.06, '#d9d6b5a6')
  dot(c, 3.6, 0.35, 0.19, '#06182c')
  dot(c, 3.67, 0.29, 0.06, '#f9ecd9')
  c.translate(1, 1)
  c.rotate(0.22 * sin(1.6 * t))
  path(c, 'M0 0Q-2 .5 -5.9 5.1 Q-5 5.45 -2 3.54 Q1.5 1 .5 0', '#688691')
  line(c, 'M-5.9 5.1Q-4 5.3 -.1 1.9', '#ebf7dd', 0.15)
  c.restore()
}

function farSea(c: C, world: World, left: number, right: number, orca: OrcaDraw) {
  const s = world.s,
    x = s[0],
    y = s[1],
    stage = s[108],
    t = s[8]
  function whale(a: number, b: number, k: number, face = 1, kind = 1) {
    if (a < left - 6 || a > right + 6) return
    orca(
      c,
      a,
      b,
      k,
      face,
      0.08 * sin(t * 1.8 + a),
      t * 4 + a * 0.07,
      0.64,
      0,
      0,
      kind === 3 ? 0.82 : 0.23,
      kind,
    )
  }
  function reef(a: number, b: number, h: number, down: boolean) {
    if (b < left || a > right) return
    c.save()
    c.translate(a, h)
    c.scale(1, down ? -1 : 1)
    const w = b - a
    const g = c.createLinearGradient(0, 0, 0, 44)
    g.addColorStop(0, '#487688')
    g.addColorStop(0.12, '#20354d')
    g.addColorStop(1, '#070d23')
    path(c, `M0 190V3Q0 0 3 0H${w - 3}Q${w} 0 ${w} 3 V190Z`, g)
    for (let i = 0; i < w; i += 1.6) {
      const j = noise(i + a)
      path(c, `M${i} 2l.5 -2l1 1l-.5 ${9 + j * 26}Z`, j > 0.4 ? '#899fd025' : '#03092454')
      line(c, `M${i} 1q.7 -1.5 1.6 -1`, '#bbe8db75', 0.15)
    }
    c.restore()
  }
  function glass(a: number) {
    c.save()
    const g = c.createLinearGradient(a - 13, 0, a, 0)
    g.addColorStop(0, '#adeaff00')
    g.addColorStop(1, '#a8fbff96')
    c.fillStyle = g
    c.fillRect(a - 13, 19, 13, 80)
    line(c, `M${a} 19V99`, '#c5ffff', 0.32)
    for (let i = 0; i < 22; i++)
      path(c, `M${a} ${i * 3.5 + 19}l${-noise(i) * 7} -4l${noise(i) * 7} 8Z`, '#c8fdfa66')
    c.restore()
  }
  c.save()
  if (left < 1030) {
    if (stage === 13) {
      const j = s[S.PartnerLeap]
      if (!s[S.CaptureTime]) whale(x - 8, max(2, y * 0.5 + 2) - j * (2 - j) * 6, 0.65, 1, 2)
      whale(x - 14, 6 + sin(t), 0.96)
    }
    if (s[S.CaptureTime] > 0 && s[S.CaptureTime] < 5) {
      const u = s[S.CaptureTime],
        a = 940 + u * 15,
        b = max(2, s[S.CaptureDepth] * 0.5 + 2) + u * 7
      whale(a, b, 0.65, 1, 2)
      halo(c, a, b, 7, '#ffbc7899')
      for (let i = -3; i <= 3; i++) line(c, `M${a} ${b - 4}q${i * 2} 4 0 8`, '#ffe4a1', 0.14)
    }
    if (left < 924 && right > 882) {
      const u = s[S.Giant]
      if (u < 10) {
        giant(c, 892 - u * 6, 29 + sin(t) + u, 0.99, t)
        if (!u) {
          line(c, 'M899 30Q909 32 918 28', '#ffad54', 0.19)
          halo(c, 909, 30, 4, '#ff9b54a6')
          dot(c, 909, 30, 0.56, '#ffd165')
        } else wave(c, 909, 30, min(u * 12, 99), '#ffda8a8a', 0.16)
      }
    }
    for (let i = 0; i < 4; i++) {
      c.save()
      c.globalAlpha = 0.33 + i * 0.15
      if (i === 0) continue
      const a = 860 + i * 37 + 11 * sin(t * 0.33 + i)
      if (a > left - 17 && a < right + 18)
        giant(c, a, 17 + 6 * sin(t * 0.38 + i * 2), 0.88 + i * 0.12, t + i)
      c.restore()
    }
    for (let i = 0; i < 36; i++) {
      const a = 919 + 0.48 * sin(i * 0.22 + t)
      line(c, `M${a - 1} ${i}l2 1l-2 1`, '#adc2b5', 0.075)
      line(c, `M${a + 1} ${i}l-2 1l2 1`, '#759dac', 0.065)
    }
    line(c, 'M918 0V36H920V0', '#292a3a', 0.21)
    halo(c, 919, 0, 6, '#ff953a8a')
    dot(c, 919, 0, 0.86, '#ff923d')
    dot(c, 919, 36, 0.83, '#1a2633')
  }
  if (right > 1010 && left < 1110) {
    // Hydrothermal stacks behind the return gallery. Mineral seams along the
    // chimney pick out the solid side of the rising current.
    if (y > 74) {
      c.save()
      c.globalAlpha = sat((y - 74) / 30)
      for (let i = 0; i < 22; i++) {
        const a = 982 + i * 4.7,
          b = 108 + noise(i * 17) * 72,
          w = 2 + noise(i + 6) * 4
        const hue = i % 3 === 0 ? '#ee6229' : '#5ef7e0'
        halo(c, a, b, w * 4, hue + '32')
        path(c, `M${a - w} 222L${a - w * 0.3} ${b}h${w * 0.6}L${a + w} 222Z`, '#09142880')
        for (let j = 0; j < 8; j++) {
          const v = (t * (1 + noise(i)) + j * 2) % 17
          halo(c, a + sin(t + i + v * 0.48) * v * 0.2, b - v, 1 + v * 0.45, hue + '22')
        }
      }
      if (s[275]) {
        c.globalAlpha *= 0.56
        giant(c, 1025 + sin(t * 0.45) * 14, 120 + sin(t) * 3, 1.23, t)
      }
      c.restore()
    }
    reef(1036, 1060, 69, true)
    reef(1081, 1099, 52, false)
    for (let j = 0; j < 21; j++) {
      const h = 67 + j * 6.3
      line(c, `M1081 ${h}l6 -4 5 1 7 -3`, '#78a8bf45', 0.26)
      halo(c, 1081, h, 3.2, '#72fddb39')
    }
    for (const a of [1024, 1070]) {
      const red = a === 1024
      const h = red ? 1 + 0.76 * sin(t * 1.5) : 1
      for (let j = 0; j < 6; j++) {
        const b = a + j * 2.1 - 6,
          d = world.floor(b) - noise(j) * 10
        path(
          c,
          `M${b - 2} ${world.floor(b)}L${b - 1} ${d}h2L${b + 2} ${world.floor(b)}Z`,
          '#181c2b',
        )
        halo(c, b, d, 7, red ? '#ff4f1bba' : '#43f6ed99')
      }
      for (let i = 0; i < 74; i++) {
        const b = a + sin(i + t) * 6,
          d = 84 - ((i * 4.17 + t * 14 * h) % 65)
        line(c, `M${b} ${d}l.23 ${-h * (2 + sin(i))}`, red ? '#ff965884' : '#9fffffaa', 0.14)
      }
    }
  }
  if (right > 1060 && left < 1880) {
    const a = max(1060, left),
      b = min(1880, right)
    const tint = c.createLinearGradient(0, 18, 0, 155)
    tint.addColorStop(0, '#16092a91')
    tint.addColorStop(0.36, '#06153529')
    tint.addColorStop(0.55, '#e6ac7a74')
    tint.addColorStop(1, '#a5616100')
    c.fillStyle = tint
    c.save()
    c.beginPath()
    c.moveTo(a, 19)
    c.lineTo(b, 19)
    for (let i = b; i >= a; i--) c.lineTo(i, world.floor(i))
    c.closePath()
    // The central span is uniformly lit. Fill its contour directly, avoiding
    // the repeated antialiased clip on each two-metre strip.
    if (a >= 1084 && b <= 1856) c.fill()
    else {
      c.clip()
      for (let i = a; i < b; ) {
        const alpha = sat((i - 1060) / 24) * sat((1880 - i) / 24)
        const width = alpha === 1 ? min(b - i, 2 * (1 + Math.floor((1856 - i) / 2))) : 2
        c.globalAlpha = alpha
        c.fillRect(i, 19, width + 0.03, 140)
        i += width
      }
    }
    c.restore()
    c.fillStyle = '#071427'
    c.fillRect(a, -50, b - a, 69)
    for (let i = Math.floor(a); i < b; i++) {
      const l = noise(i) * 3
      path(c, `M${i} 19l.6 ${l}l.5 ${-l}`, '#0e2035')
      for (let j = 0; j < 3; j++)
        dot(c, i, 91 - noise(i * 7 + j) * 66, 0.06 + 0.08 * noise(j + i), '#fef8d8ac')
    }
    for (let j = 0; j < 5; j++) {
      c.beginPath()
      for (let i = a; i <= b; i += 1) c.lineTo(i, 87 + j * 1.6 + sin(t + i * 0.27 + j) * 0.7)
      c.strokeStyle = '#fff6c783'
      c.lineWidth = 0.12
      c.stroke()
    }
  }
  if (right > 1105 && left < 1255) {
    for (let i = 0; i < 19; i++) {
      const a = 1114 + i * 6
      line(c, `M${a} 93q${i % 2 ? 14 : -14} -16 2 ${-20 - noise(i) * 13}`, '#c0dee437', 1.4)
    }
    if (stage === 15) {
      const h = 158 - min(1, s[276]) * 139
      for (let i = 0; i < 6; i++) {
        const a = 1216 + 2 * i
        const tip = h + sin(i * 4 + t)
        path(
          c,
          `M${a - 1} 19Q${a - 5} ${tip * 0.65} ${a} ${tip}Q${a + 1.7} ${tip - 3} ${a + 2} 19Z`,
          i % 2 ? '#674459' : '#372237',
        )
        line(c, `M${a} 19Q${a - 2} ${tip * 0.74} ${a} ${tip - 2}`, '#ffc19688', 0.24)
        dot(c, a, tip - 2, 0.38, '#ffbb87')
      }
      if (!s[276]) {
        halo(c, 1204, 100, 12, '#ffcb6791')
        for (let i = 0; i < 16; i++) {
          const angle = i * 0.34
          const r = 8 - i * 0.32
          wave(c, 1204 + r * cos(angle), 100 + r * sin(angle), 1.1 + i * 0.052, '#ffcf91aa', 0.19)
        }
        if (s[278] > 0)
          for (let i = 0; i < 4; i++) wave(c, 1204, 100, (t * 10 + i * 5) % 20, '#ffdfac', 0.15)
      }
    }
    if (!s[S.SingerFree]) {
      glass(1192)
      for (const b of [36, 72]) {
        const elapsed = s[16] - s[b === 36 ? 174 : 175]
        const echo = elapsed > 0 && elapsed < (b === 36 ? 2.5 : 1.1)
        halo(c, 1160, b, 8, '#ffdc8280')
        if (b === 36 && (echo || s[S.Alert] > 0)) borrower(c, 1160, b, t, -1)
        else whale(1160, b, 0.91, -1, 3)
        for (let j = 0; j < 3; j++) wave(c, 1160, b, ((t + j * 0.22) % 4) * 4, '#ffedaa7b', 0.12)
        if (echo) wave(c, 1160, b, elapsed * 10, b === 36 ? '#ff8e56' : '#87ffff', 0.26)
      }
    } else if (stage === 15) {
      if (!s[276]) {
        whale(1204, 100, 0.78, -1, 3)
        borrower(c, s[S.Pursuer], s[277], t, s[270] < s[166] ? -1 : 1)
      } else whale(x + 8, y - 3, 0.8, 1, 3)
    }
  }
  if (right > 1230 && left < 1410) {
    // A passing silhouette bears a reef on its dorsal ridge.
    c.save()
    c.globalAlpha = 0.69
    giant(c, 1324 + 9 * sin(t * 0.23), 52, 6.7, t * 0.48)
    c.restore()
    for (let i = 0; i < 21; i++) {
      const a = 1250 + i * 6
      ammonite(c, a, 30 + noise(i) * 50, 0.62 + noise(i + 4), t + i)
    }
    for (const a of [1292, 1344]) {
      const gap = a === 1292 ? s[S.RibGap] : 106 - s[S.RibGap]
      for (const sign of [-1, 1]) {
        c.save()
        c.beginPath()
        c.rect(a - 20, 19, 40, 59)
        c.clip()
        c.translate(a, gap + sign * 9.25)
        c.scale(1, sign)
        path(c, 'M0 0Q-12 16 -6 80H9Q-6 27 0 0', '#172031')
        for (let j = 0; j < 7; j++)
          line(c, `M0 0 Q${-4 - j * 1.6} 26 ${8 - j * 2.3} 70`, '#b0a181a3', 0.4)
        for (let i = 0; i < 18; i++) dot(c, -3.6 + sin(i * 0.27), 3 + i * 2, 0.44, '#ffd079')
        halo(c, 0, 0, 7, '#ffe091bb')
        c.restore()
      }
    }
    halo(c, 1372, 51, 15, '#ffaa62a9')
    dot(c, 1372, 51, 4, '#3b1b30')
    dot(c, 1372, 51, 3.3, '#fd9446')
    dot(c, 1371, 51, 2.4, '#040919')
    dot(c, 1370, 50, 0.61, '#fffeae')
    wave(c, 1372, 51, (t * 10) % 24, '#ffce8866', 0.22)
  }
  if (right > 1380 && left < 1525) {
    const open = s[S.GlassOpen]
    halo(c, 1465, 23, 51, '#ffdf95ad')
    for (let i = 0; i < 8; i++) {
      const a = 1411 + i * 14
      path(c, `M${a} 22l-4 58l12 -58Z`, '#ffe59612')
    }
    if (!open) {
      glass(1508)
      for (let i = 0; i < 14; i++) {
        const a = 1410 + i * 7
        line(c, `M${a} 19Q${a + 3} 23 ${a + 7} 19`, '#feffd490', 0.16)
      }
      for (let i = 0; i < 6; i++) {
        const u = t * 0.67 + i
        whale(1464 + 36 * sin(u), 48 + 12 * cos(u), 0.72 + 0.2 * noise(i), cos(u), i % 3)
      }
      line(c, 'M1424 56V96', '#ffe2a1', 0.16)
      halo(c, 1424, 56, 9, '#ffb944bc')
      dot(c, 1424, 56, 1.44, '#f89040')
      line(c, 'M1422.6 56H1425.4', '#ffefce', 0.27)
      if (s[S.Rebound] || s[16] < 1.4) wave(c, 1424, 56, (t * 8) % 16, '#ffd09b', 0.19)
    } else if (stage === 17)
      for (let i = 0; i < 4; i++) whale(x - 6 - i * 7, 48 + 5 * sin(i + t), 0.81)
    for (let i = 0; i < 60; i++) {
      const a = 1432 + noise(i) * 69,
        b = 29 + noise(i + 67) * 32
      path(c, `M${a + sin(t + i)} ${b}l-1 -.37l-1 .72Z`, '#ffe591')
    }
  }
  if (right > 1510 && left < 1690) {
    reef(1554, 1567, 55, true)
    reef(1602, 1618, 50, false)
    reef(1650, 1661, 56, true)
    if (stage === 18) {
      if (s[S.Giant] && s[S.Chorus] > 3) giant(c, x - 21, 49 + 6 * sin(t), 1.23, t)
      if (s[S.Tide]) {
        glass(s[S.Tide])
        halo(c, s[S.Tide], 51, 46, '#fd827a84')
        for (let i = 0; i < 5; i++) {
          const b = 27 + i * 13 + sin(t + i) * 3
          whale(s[S.Tide] + 5, b, 0.96, 1, i % 3)
          if (s[S.Chorus] > 3) wave(c, s[S.Tide] + 5, b, (t * 7) % 14, '#fff79d', 0.23)
        }
      }
      whale(x - 6, y + 3, 0.94, 1, 3)
    }
  }
  if (right > 1660 && left < 1840) aquarium(c, s, t, world.floor, whale, left, right)
  if (right > 1800 && (stage === 21 || s[280] === 2)) {
    const exit = s[S.PassageTime]
    for (let i = 0; i < 5; i++) {
      const a = 1827 + ((exit * 6 + i * 17) % 88)
      if (a < left - 21 || a > right + 26) continue
      giant(c, a, max(14, 62 - (a - 1830) * 0.51) + sin(t + i) * 3, 0.7 + noise(i), t + i)
    }
    for (let i = 0; i < 5; i++)
      whale(x - 9 - i * 6, max(2, y + sin(t + i) * 4 + 3), 0.77 + i * 0.055, 1, i % 2 ? 3 : 1)
    whale(
      x + 7,
      max(0.4, y * 0.86 + 1) - (stage === 21 ? max(0, 4 - 4 * (exit - 2.1) ** 2) : 0),
      0.61,
      1,
      2,
    )
    if (right > 1987) reef(1989, 2020, -1, false)
  }
  c.restore()
}
function borrower(c: C, x: number, y: number, t: number, face: number) {
  c.save()
  c.translate(x, y)
  c.scale(face, 1)
  halo(c, 0, 0, 15, '#ff5a375c')
  for (let i = 0; i < 10; i++)
    line(c, `M-2 0Q-9 ${i - 5} -24 ${sin(t * 3 + i) * 6}`, '#c4938369', 0.27)
  path(c, 'M-19 0Q-6 -12 6 -5Q-6 0 6 5Q-6 11 -19 0', '#100e23')
  for (let i = 0; i < 8; i++)
    for (const j of [-1, 1])
      path(
        c,
        `M${i - 2} ${j * (2 + i * 0.39)}l${1 + sin(t + i)} ${-j * 2.3}l.3 ${j * 2.4}Z`,
        '#ffdaa3',
      )
  dot(c, -4, -2, 1, '#fc4229')
  c.restore()
}

// A glass siphonophore carries whole seas in its bells. The same amber
// light as the pen float marks captive life inside each chamber.
let aquariumOutline: Path2D | undefined
function aquarium(
  c: C,
  s: Float64Array,
  t: number,
  bed: World['floor'],
  whale: (x: number, y: number, k: number, f?: number, v?: number) => void,
  left: number,
  right: number,
) {
  const phase = s[S.Witness],
    clock = s[S.GazeTime],
    stage = s[108]
  const free = phase >= 3
  c.save()
  const night = c.createLinearGradient(1668, 0, 1826, 0)
  night.addColorStop(0, '#11091d00')
  night.addColorStop(0.4, '#1d11316d')
  night.addColorStop(0.78, '#230e2d89')
  night.addColorStop(1, '#230e2d00')
  c.fillStyle = night
  if (!aquariumOutline) {
    const edge = new Path2D()
    edge.moveTo(1668, 19)
    edge.lineTo(1826, 19)
    for (let i = 1826; i >= 1668; i--) edge.lineTo(i, bed(i))
    edge.closePath()
    aquariumOutline = edge
  }
  c.fill(aquariumOutline)
  for (let i = 0; i < 150; i++) {
    const a = 1682 + noise(i) * 136
    if (a >= left - 0.2 && a <= right + 0.2)
      dot(c, a, 20 + noise(i + 41) * 71, noise(i + 14) * 0.17, '#ffe7bf')
  }
  for (let i = 0; i < 13; i++) {
    const a = 1684 + i * 10 + sin(i + t * 0.35) * 2,
      b = 27 + noise(i + 85) * 52,
      r = 3 + noise(i + 8) * 5
    if (a + 1.5 * r < left || a - 1.5 * r > right) continue
    halo(c, a, b, r * 1.5, '#faa97955')
    if (!free) {
      // Each preserved animal occupies its own curved, iridescent lens.
      c.save()
      c.translate(a, b)
      c.scale(r, r)
      const glaze = c.createRadialGradient(-0.28, -0.36, 0.12, 0, 0, 1)
      glaze.addColorStop(0, '#94fff729')
      glaze.addColorStop(0.66, '#492f6a39')
      glaze.addColorStop(0.9, '#f0a77928')
      glaze.addColorStop(1, '#ffdfab80')
      c.fillStyle = glaze
      c.beginPath()
      c.arc(0, 0, 1, 0, Math.PI * 2)
      c.fill()
      for (const side of [-1, 1]) {
        c.beginPath()
        c.ellipse(
          0,
          0,
          0.48 + 0.13 * sin(t * 0.4 + i),
          1,
          0.22,
          side < 0 ? 0 : Math.PI,
          side < 0 ? Math.PI : 2 * Math.PI,
        )
        c.strokeStyle = side < 0 ? '#efbb9088' : '#86dbfb69'
        c.lineWidth = 0.018
        c.stroke()
      }
      c.restore()
      wave(c, a, b, r, '#ffc68769', 0.13)
      line(c, `M${a - r * 0.9} ${b}q0 ${-r * 0.8} ${r * 0.9} ${-r * 0.9}`, '#fff3c1a6', 0.19)
    }
    if (i % 2) ammonite(c, a, b + (free ? min(16, clock * 2) : 0), 0.97, t + i)
    else if (i % 4 === 0) whale(a, b, 0.58, -1, 3)
  }
  c.save()
  const eyeX = 1791 + (free ? min(50, clock * 7) : 0)
  c.translate(eyeX, 53)
  for (let j = 0; j < 28; j++) {
    const d = j - 14,
      v = sin(t * 1.4 + j * 0.4) * 4
    line(
      c,
      `M8 0 Q-12 ${d * 2.5} -33 ${d * 2.1 + v} T-78 ${d * 2.8 - v}`,
      j % 3 ? '#f6a7853c' : '#ffe6c071',
      0.14 + (j % 3) * 0.06,
    )
  }
  if (right >= eyeX - 35 && left <= eyeX + 35) {
    for (let j = 0; j < 14; j++) {
      const a = (j * tau) / 14 + 0.12 * sin(t * 0.54),
        r = 30 + 3 * sin(j * 0.78 + t)
      c.save()
      c.rotate(a)
      const g = c.createLinearGradient(0, 0, r, 0)
      g.addColorStop(0, '#360f2d')
      g.addColorStop(0.65, '#a8494eb9')
      g.addColorStop(1, '#ffce9373')
      path(c, `M0 -6Q${r * 0.7} -9 ${r} 0Q${r * 0.8} 9 0 5Z`, g)
      line(c, `M0 -6Q${r * 0.7} -9 ${r} 0`, '#ffdb96a8', 0.2)
      for (let k = 0; k < 9; k++) dot(c, 9 + k * 2, sin(k * 0.6 + t), 0.34, '#ffda8b')
      c.restore()
    }
    halo(c, 0, 0, 21, '#ffd685bc')
    dot(c, 0, 0, 12, '#511328')
    for (let j = 0; j < 42; j++) {
      const a = (j * tau) / 42
      line(c, `M${cos(a) * 7} ${sin(a) * 7}l${cos(a) * 4} ${sin(a) * 4}`, '#ffa54f', 0.48)
    }
    dot(c, 0, 0, 7.7, '#ffdc88')
    dot(c, -2, phase < 2 ? (s[S.GazeY] - 53) * 0.1 : 0, 5.1, '#150d27')
    dot(c, -4, -2, 1.55, '#fffde1')
  }
  c.restore()
  if (stage === 19 && phase < 2) {
    const b = s[S.GazeY],
      lock = clock >= 2.8,
      cast = clock >= 4.2
    c.save()
    if (!lock) c.setLineDash([1.4, 1])
    line(
      c,
      `M1786 53Q1778 ${b} 1768 ${b}H1705`,
      cast ? '#cfffff99' : lock ? '#ff663a' : '#ffdfa1',
      cast ? 9 : lock ? 0.62 : 0.2,
    )
    c.restore()
    if (lock && !cast) wave(c, 1768, b, 1 + (4.2 - clock) * 6, '#fff2bc', 0.21)
    if (phase === 1) {
      const h = s[S.SeamY]
      if (s[S.Exposed] > 0) {
        halo(c, 1778, h, 13, '#b2ffff')
        wave(c, 1778, h, 5, '#e1ffff', 0.44)
        path(c, `M1773 ${h}l5 -4l3 4l-3 4Z`, '#e5ffff')
      }
    }
  }
  if (!free) {
    glass(1790)
    halo(c, 1740, 67, 13, '#ffe5908a')
    whale(1740, 67, 0.73, -1, 2)
    for (let j = 0; j < 8; j++) {
      const d = j - 3.5
      line(c, `M1740 59 Q${1740 + d * 4.5} 67 1740 75`, phase === 0 ? '#ffcc76' : '#99dfe955', 0.25)
    }
    if (phase > 0) wave(c, 1740, 67, (t * 7) % 14, '#afffff', 0.23)
  } else {
    for (let i = 0; i < 8; i++) {
      const a = 1740 + min(105, clock * 12 + i * 3)
      whale(a, 65 - i * 3 + sin(t + i) * 4, 0.64 + i * 0.055, 1, i === 0 ? 2 : 1)
    }
    for (let i = 0; i < 4; i++) wave(c, 1740, 67, clock * 13 - i * 4, '#ffeabb9f', 0.23)
  }
  c.restore()
  function glass(a: number) {
    for (let j = 0; j < 7; j++) line(c, `M${a + j * 0.7} 19v80`, '#b4ffff55', 0.2)
  }
}

function basin(c: C, world: World, orca: OrcaDraw) {
  const s = world.s,
    t = s[8],
    ghost = s[108] === 17
  if (s[181] < 0.52) {
    wave(c, s[182], s[183], 0.5 + s[181] * 19, '#dcffffab', 0.16)
    for (let i = 0; i < 32; i++)
      dot(c, s[182] + cos(i) * s[181] * 17, s[183] + sin(i) * s[181] * 16, 0.12, '#e4ffffae')
  }
  if (s[16] < 2.1) {
    for (let i = 0; i < 16; i++) {
      const r = s[208 + i],
        u = s[16] - r / 33,
        a = (i * PI) / 8
      if (r >= 36 || u < 0 || u > 0.86) continue
      c.save()
      c.globalAlpha = 1 - u / 0.86
      c.translate(s[14] + r * cos(a), s[15] + r * sin(a))
      c.rotate(a)
      line(c, 'M-.45 -1.3 Q.4 0 -.45 1.3', '#8afff1', 0.15)
      halo(c, 0, 0, 2, '#9bfffca2')
      c.restore()
    }
  }
  if (!ghost && s[108] !== 4) return
  const a = ghost ? 1440 : 244,
    h = ghost ? 82 : 80
  c.save()
  if (ghost && s[207]) c.globalAlpha = 0.54
  if (!ghost) {
    halo(c, 262, 97, 22, '#0fffd63a')
    for (let j = 0; j < 31; j++) {
      const x = 250 + j * 0.84,
        b = noise(j + 5) * 8
      path(c, `M${x} 67l.4 ${b}l.55 ${-b}Z`, '#152835')
      line(c, `M${x + 0.4} ${67 + b}q.2 1 .45 1.6`, '#5ba7a584', 0.1)
      dot(c, x + 0.85, 68.6 + b, 0.11, '#a6ffff')
    }
  }
  for (let i = 0; i < 32; i++) {
    const x = a + noise(i) * 37,
      y = world.floor(x) - 0.5,
      b = 2 + noise(i + 7) * 8
    line(c, `M${x} ${y}q-1 -3 ${sin(i + t)} ${-b}`, ghost ? '#ffddb06a' : '#78c9c258', 0.19)
    dot(c, x + sin(i + t), y - b, 0.23, ghost ? '#ffc779' : '#a0fff3')
  }
  if (!ghost) {
    const q = s[206],
      x = 259 + min(q * 7, 23),
      y = 87 + 5 * max(0, 1 - q) - min(36, max(0, q - 3.25) * 9)
    halo(c, x, y, 7, '#fbc97a7a')
    orca(c, x, y, 1, 1, q > 3.25 && q < 7.25 ? -1.45 : 0, t * 5, 0.65, 0, 0, 0.4, 1)
    if (!s[205] && Math.hypot(x - s[0], y - s[1]) > 12) {
      const d = Math.atan2(y - s[1], x - s[0])
      c.save()
      c.translate(s[0], s[1])
      c.rotate(d)
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = 0.4 + 0.35 * cos(t * 3 + i)
        line(c, `M${8 + i} -1.3q.8 1.3 0 2.6`, '#ffd17e', 0.16)
      }
      c.restore()
    }
    if (!s[205]) wave(c, x, y, (t * 5) % 22, '#ffd0799d', 0.13)
  } else if (!s[165]) {
    wave(c, a + 18, h, 22 - s[201] * 2.7, '#fff4bd61', 0.18)
    for (let j = 0; j < 4; j++) ammonite(c, a + 10 * j, 76 + sin(t + j), 0.86, t)
  }
  if (s[196] > 1.1) halo(c, s[202], s[203], 3 + (2.4 - s[196]) * 5, '#140925d9')
  if (ghost && s[165] === 0 && s[201] > 6) {
    halo(c, 1457, 82, 20, '#ffe2ad9c')
    wave(c, 1457, 82, (8 - s[201]) * 13, '#fcdfaa', 0.3)
  }
  if (s[197] <= 0) {
    c.save()
    c.translate(s[192], s[193])
    c.rotate(Math.atan2(s[195], s[194]))
    halo(c, 0, 0, 4, '#ff8c71a0')
    path(c, 'M-1 0Q0 -1.2 1.9 0Q0 1.2 -1 0', '#feae79')
    path(c, 'M.5 0L1 -1L2 0L1 1Z', '#f47464')
    dot(c, -0.52, -0.17, 0.19, '#230e32')
    for (let j = 0; j < 6; j++)
      line(c, `M-.7 0q-.6 ${sin(j + t * 7)} -2 ${sin(j) * 0.55}`, '#ffc996', 0.085)
    c.restore()
  }
  const x = s[186],
    y = s[187],
    v = sin(t * (s[200] > 0 ? 16 : 6))
  if (s[190] > 0) line(c, `M${x} ${y}l${s[198] * 19} ${s[199] * 19}`, '#ffab7599', 0.15)
  c.translate(x, y)
  c.rotate(Math.atan2(s[189], abs(s[188]) + 1) * (s[188] < 0 ? -1 : 1))
  c.scale(s[188] < 0 ? -1 : 1, s[191] > 0 ? -0.84 : 1)
  const g = c.createLinearGradient(0, -1.7, 0, 1.65)
  g.addColorStop(0, ghost ? '#ffd286' : '#77a8b2')
  g.addColorStop(0.46, ghost ? '#9a514c' : '#21415b')
  g.addColorStop(0.63, '#899ca2')
  g.addColorStop(1, '#f9f1dc')
  path(c, `M-4 0L-7 ${v - 3}Q-6 ${v} -6 ${v + 2}L-4 .5Z`, g)
  path(c, 'M-5 0Q-3 -.38 -1 -1.2L-.8 -3.3L.65 -1.28Q4 -1.2 5.6 0L4.2 .31L5 .6Q2 2 -2 .75L-5 .4Z', g)
  path(c, 'M1.3 .4L-1 3.2Q.2 1.2 -.3 .32Z', '#39576c')
  for (let i = 0; i < 5; i++) line(c, `M${2.9 - 0.28 * i} -.7l-.15 .93`, '#101f33', 0.09)
  if (s[190] > 0 || s[200] > 0) {
    path(c, 'M2.9 .2L5.25 .05L4.9 .68Z', '#451427')
    for (let j = 0; j < 6; j++) path(c, `M${3.4 + j * 0.28} .13l.14 .29l.11 -.31Z`, '#ffeece')
  }
  dot(c, 3.8, -0.35, 0.21, '#030d22')
  dot(c, 3.85, -0.41, 0.075, '#fffee4')
  if (s[190] > 0 || s[200] > 0) halo(c, 4, 0, 3, '#ff743bbd')
  if (s[191] > 0 || s[16] < 1) wave(c, 0, 0, 6, '#fdf6b579', 0.12)
  c.restore()
}

// A dense moving silhouette at a distance, individually flashing fish on approach.
function ball(
  c: C,
  x: number,
  y: number,
  t: number,
  face: number,
  ghost: boolean,
  stun: number,
  age: number,
) {
  if (age > 1.4) return
  c.save()
  c.translate(x, y)
  c.scale(face, 1)
  c.globalAlpha = sat(1 - age / 1.4)
  const hue = ghost ? '#83fafa' : stun > 0 ? '#ffb353' : '#ffe2a7'
  halo(c, 0, 0, 8, hue + '59')
  for (let i = 0; i < 62; i++) {
    const f = noise(i),
      u = t * (stun > 0 ? 0.3 : 1.8) + i * 4.5
    c.save()
    const r = (0.35 + f) * (1 + age * 4)
    c.translate(r * 3.4 * sin(u), r * (1.65 * cos(u) + sin(i * 7 + t) * 0.4))
    c.rotate(stun > 0 ? u * 0.5 : 0.25 * sin(u * 3))
    c.scale(0.65 + 0.45 * f, 0.76)
    path(
      c,
      'M.82 0Q.36 -.39 -.57 0L-.98 -.29L-.91 .24L-.57 .02Q.36 .43 .82 0',
      cos(u) > 0 ? hue : ghost ? '#56a4c6' : '#4898ae',
    )
    line(c, 'M-.51 0Q.22 -.03 .67 .02', '#fffbe6', 0.06)
    dot(c, 0.52, -0.045, 0.055, '#102844')
    c.restore()
  }
  if (stun > 0) wave(c, 0, 0, 4 + 0.3 * sin(10 * t), hue, 0.1)
  c.restore()
}
function huntingWater(c: C, s: Float64Array, t: number, orca: OrcaDraw) {
  const a = s[224],
    x = s[0],
    y = s[1],
    stage = s[108]
  c.save()
  if (a && abs(x - a - 14) < 53) {
    const ghost = stage === 8
    const px = s[230],
      py = s[231]
    const face = px > s[225] ? -1 : 1
    if (stage === 3 && s[43]) {
      c.save()
      c.translate(px, py)
      c.scale(face, 1)
      c.rotate(0.2 * sin(t * 2))
      seal(c)
      c.restore()
    } else if (stage !== 11 && stage !== 3)
      orca(c, px, py, 0.86, face, 0.12 * sin(t * 3), t * 4, 0.65, 0, 0, 0.4, ghost ? 3 : 1)
    if (s[232] > 0 && !s[234]) wave(c, px, py, (t * 5) % 6, '#ffdf89aa', 0.095)
    ball(c, s[225], s[226], t, s[227] < 0 ? -1 : 1, ghost, s[229], s[234])
    if (!s[234] && s[16] < 1.7)
      wave(c, s[225], s[226], 3 + s[16] * 5, ghost ? '#8dffff' : '#ffe7a2', 0.14)
    if (!s[234] && s[16] < 2) {
      const edge = a + 1
      for (let i = 0; i < 12; i++) dot(c, edge - 4 + sin(i), s[226] - i * 2, 0.17, '#ffeba8aa')
    }
  }
  if (stage === 13 && s[237] && s[178] > 0 && s[178] < 3) {
    const d = s[178]
    orca(c, 909 + 5 * d, 30 - 6 * d, 0.56, 1, -0.8, t * 6, 0.8, 0, 0, 0.4, 2)
    wave(c, 909, 30, d * 6, '#ffe5a383', 0.12)
  }
  // A rooted colony, luminous vesicles and a single striking proboscis.
  if (s[239] && abs(x - s[239]) < 53) {
    const bx = s[239],
      by = s[240],
      q = s[243],
      u = s[244] - bx,
      v = s[245] - by
    const hot = q > 0 && q < 2.2
    const tint =
      stage === 14 ? '#ff8651' : stage === 15 ? '#89ecff' : stage === 18 ? '#e4bcff' : '#ffca7c'
    const ink = hot ? '#ff7242' : tint
    c.save()
    c.translate(bx, by)
    halo(c, 0, -2, 11, ink + '45')
    for (let i = -14; i <= 14; i++) {
      const z = i * 0.53,
        w = z + sin(i + t) * 1.4,
        h = (1 + noise(i) * 3.7) * (hot ? 0.54 : 1)
      line(c, `M${z} .3q${sin(t + i)} -2 ${w - z} ${-h}`, '#ad4b56', 0.23)
      dot(c, w, -h, 0.13 + noise(i) * 0.13, ink)
    }
    if (q > 0 && q < 0.84) {
      const ax = s[241] - bx,
        ay = s[242] - by
      line(c, `M0 0L${ax} ${ay}`, '#ff895d99', 0.095)
      wave(c, ax, ay, 5 - q * 4, '#ff9f73', 0.16)
    }
    for (let i = -2; i <= 2; i++) {
      const d = `M${i} 0Q${u * 0.4 + i * 2} ${v * 0.36 - 4} ${u + i * 0.48} ${v - 1}`
      line(c, d, '#5b263d', 0.81)
      line(c, d, ink, 0.13)
    }
    c.translate(u, v - 1)
    halo(c, 0, 0, 4, ink + '88')
    for (let i = 0; i < 11; i++) {
      c.rotate(tau / 11)
      path(c, 'M-.6 0Q-1.1 -1.2 0 -2.2Q-.3 -1 .6 0', ink)
    }
    dot(c, 0, 0, 1.12, '#300f26')
    dot(c, 0, 0, 0.46, ink)
    c.restore()
  }
  if (stage === 16 && x > 1230 && x < 1400) {
    const tow = s[236] && s[16] < 2.7
    for (let i = 0; i < 78; i++) {
      const z = 1260 + ((((i * 11.4 + (tow ? t : -t) * 17) % 114) + 114) % 114),
        h = 87 + noise(i) * 15
      line(c, `M${z} ${h}l${tow ? 3 : -3} .24`, tow ? '#65ffff94' : '#ffdc9c70', 0.1)
    }
    if (s[236] && y > 74) ball(c, x + 6, 95, t, tow ? 1 : -1, true, 0, 0)
  }
  if (stage === 19 && y > 80 && s[20] < 2 && x > 1716 && x < 1765) {
    c.globalAlpha = sat(1 - s[20] / 2)
    orca(c, x, 67, 0.9, -1, 0, t * 4, 0.38, 0, 0, 0.3, 3)
    wave(c, x, 67, s[20] * 8, '#ffe097', 0.19)
  }
  c.restore()
}

// Behind the swimming plane: the screw and shaft of the second wreck.
function screw(c: C, t: number) {
  c.save()
  c.translate(179, 71)
  c.globalAlpha = 0.66
  path(c, 'M-1 -2L29 -8L28 -3L0 2Z', '#12212e')
  c.scale(0.67, 1)
  c.rotate(0.17 * t)
  for (let i = 0; i < 4; i++) {
    c.rotate(PI / 2)
    const blade = 'M-1.3 0C-1 -5 -8 -10 -3 -13C4 -16 8 -11 6 -7Q4 -2 1 0Z'
    const g = c.createLinearGradient(-5, -10, 5, -6)
    g.addColorStop(0, '#a27850')
    g.addColorStop(0.18, '#624c3d')
    g.addColorStop(0.85, '#233641')
    g.addColorStop(1, '#465853')
    path(c, blade, g)
    line(c, blade, '#c6976280', 0.12)
  }
  dot(c, 0, 0, 2.3, '#84563b')
  dot(c, 0, 0, 1.76, '#362f2a')
  for (let i = 0; i < 10; i++)
    dot(c, 2 * cos((i * tau) / 10), 2 * sin((i * tau) / 10), 0.12, '#c7aa80')
  c.restore()
  for (let j = 0; j < 3; j++) {
    const a = 169 + j * 10
    for (let i = 0; i < 8 + j * 3; i++) {
      c.save()
      c.translate(a + sin(t * 0.52 + j) * i * 0.12, 56 + i * 0.63)
      c.scale(i % 2 ? 0.31 : 0.47, 1)
      wave(c, 0, 0, 0.48, '#8e806eaa', 0.13)
      c.restore()
    }
  }
}

// All cues originate in world space. Long-range returns give bearing without
// revealing a route through the rock.
function underworld(c: C, s: Float64Array, t: number, orca: OrcaDraw) {
  const stage = s[108],
    x = s[0],
    y = s[1]
  function returnSong(a: number, b: number, hue: string) {
    const d = Math.hypot(a - x, b - y)
    const q = s[16] < 2.5 ? s[16] : t % 5
    if (q > 2.4) return
    const angle = Math.atan2(b - y, a - x)
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    for (let j = 0; j < 3; j++) {
      const r = 6 + j * 1.3 - q
      c.strokeStyle = hue
      c.globalAlpha = sat(2.4 - q)
      c.beginPath()
      c.arc(0, 0, r, -0.18, 0.18)
      c.lineWidth = 0.15
      if (d > 10) c.stroke()
      wave(c, d, 0, q * 7 - j, hue, 0.09)
    }
    c.restore()
  }
  c.save()
  if (stage === 3) {
    const age = s[249]
    if (age < 5) {
      const bx = s[253] + min(age, 1) * 6,
        by = s[254] + age * age * 5
      c.save()
      c.globalAlpha = sat(4 - age)
      if (!age && x > 133) returnSong(bx, by, '#ffc78b')
      // Riveted wreck, starboard trip lever and loaded double chain.
      line(c, 'M201 101 L212 86 V57 L231 38 V-3M231 38V51', '#302831', 0.71)
      line(c, 'M201 101 L212 86 V57 L231 38 V-3M231 38V51', '#cf8954', 0.13)
      for (let i = 0; i < 10; i++) line(c, `M231 ${i * 4}l-3 -3v6Z`, '#bd845f', 0.22)
      for (let j = 0; j < 2; j++) {
        const a = 185 + 4 * j
        line(c, `M${a} 87 L${bx - 2 + 4 * j} ${by}`, '#14212a', 0.55)
        for (let i = 0; i < 21; i++) {
          const q = i / 21
          wave(c, a + (bx - 187) * q, 87 + (by - 87) * q, 0.31, '#c9b893', 0.095)
        }
      }
      path(c, 'M201 97h7l-1 9h-6Z', '#773d35')
      for (let i = 0; i < 3; i++) line(c, `M202 ${98 + i * 2.6}l4 1.4`, '#ffb45f', 0.57)
      halo(c, 202, 102, 5, '#ff82485c')
      c.translate(bx, by)
      c.rotate(-s[250])
      const g = c.createLinearGradient(0, -3, 0, 3)
      g.addColorStop(0, '#ce9b6f')
      g.addColorStop(0.4, '#743f38')
      g.addColorStop(1, '#211e29')
      path(c, 'M-3 -2.7H3L4 1.6L3 2.4H-3L-4 1.6Z', g)
      for (let j = -2; j <= 2; j += 2) {
        dot(c, j, 0, 0.85, '#201c24')
        wave(c, j, 0, 0.85, '#e5b877', 0.15)
        line(c, `M${j - 0.5} -2.3h1`, '#ffca75', 0.25)
      }
      c.restore()
    }
    if (age > 0 && age < 4)
      for (let i = 0; i < 44; i++)
        dot(c, 201 + sin(i) * age * 4, 101 - age * (5 + noise(i) * 7), noise(i) * 0.24, '#daede89e')
  }
  if (stage === 8) {
    const phase = s[260],
      age = s[265]
    if (phase !== 4 || age < 4) {
      if (phase !== 4 && y < 97) returnSong(663, 119, '#ffad88')
      // The same long whiskers that seal the passage trail the animal on release.
      c.save()
      c.globalAlpha = phase === 4 ? sat(1 - age * 0.6) : 1
      for (let j = 0; j < 13; j++) {
        const a = 696 + sin(j * 17 + t) * 1.7
        line(
          c,
          `M${a} 5 Q${a - 5 + sin(t + j) * 8} 55 695 90T${s[261] + 19} ${s[262]}`,
          j % 2 ? '#63293bd4' : '#ff98709e',
          0.31,
        )
        for (let k = 0; k < 10; k++) dot(c, a, 10 + ((k * 10 + j + t * 4) % 87), 0.15, '#ffd19ac2')
      }
      c.restore()
      if (phase === 1) {
        const a = s[266],
          b = s[267]
        line(c, `M${s[261]} ${s[262]}L${a} ${b}`, '#ff7c6b88', 0.095)
        wave(c, a, b, 7 - age * 3, '#ff976e', 0.19)
        if (s[269]) ball(c, a, b, t, 1, true, 0, 0)
      }
      c.save()
      c.translate(s[261], s[262])
      c.scale(phase === 4 || ((phase === 2 || phase === 3) && s[263] > 0) ? -1 : 1, 1)
      const bend = sin(t * 3) * 3
      const g = c.createLinearGradient(0, -6, 0, 5)
      g.addColorStop(0, '#bc8864')
      g.addColorStop(0.16, '#472837')
      g.addColorStop(0.64, '#130f25')
      g.addColorStop(1, '#a75348')
      path(
        c,
        `M-2 -.2Q-1 -5 8 -5Q15 -5 23 ${bend}L29 ${bend - 6}L27 ${bend}L29 ${bend + 5}L23 ${bend + 1}Q13 6 6 4L-1 2Q3 3 5 .4Z`,
        g,
      )
      for (let i = 0; i < 11; i++) {
        const h = i * 0.5 - 1.2
        path(c, `M${h} -.24l.43 ${1.3 - 0.06 * i}l.14 -1.25Z`, '#ffeabb')
        line(c, `M${6 + i * 1.1} -4q-1 2 1 ${6 - i * 0.32}`, '#cd75599c', 0.22)
      }
      path(c, 'M12 1Q16 8 21 7L16 0M9 -4L14 -8L15 -4Z', '#32182b')
      halo(c, 2, -1.7, 4, '#f5432599')
      dot(c, 2, -1.7, 0.5, '#ffc171')
      dot(c, 2, -1.7, 0.25, '#250f1e')
      if (phase === 3) {
        halo(c, 7, 0, 7, '#ffcc57c7')
        for (let j = 0; j < 3; j++) line(c, `M${6 + j} -3q-2 3 .4 5`, '#fff1bf', 0.31)
        wave(c, 7, 0, 3.7 + sin(t * 5) * 0.5, '#ffda84', 0.13)
      }
      c.restore()
    }
  }
  if (stage === 14 && y > 62) {
    const current = s[273] * 29 - 11
    for (let i = 0; i < 90; i++) {
      const a = 1008 + ((((i * 8.12 + (29 / 0.81) * -cos(t * 0.81) - 11 * t) % 43) + 43) % 43)
      const b = 143 + noise(i) * 27
      line(c, `M${a} ${b}l${current * 0.11} .28`, current > 0 ? '#88fbefb0' : '#ff825c9a', 0.12)
    }
    for (let i = 0; i < 9; i++) {
      const a = 1015 + 6 * i
      const h = 5 + noise(i) * 12
      path(c, `M${a - 2} 198l1 -${h}h1.8l1 ${h}Z`, '#251933')
      halo(c, a, 198 - h, 7, '#ff663c75')
    }
    if (!s[275]) {
      line(c, 'M1040 132q6 9 11 0', '#e9a05a', 0.32)
      wave(c, 1045, 130, (t * 4) % 9, '#ffe7a38a', 0.12)
    }
    for (let i = 0; i < 54; i++) {
      const a = 1064 + noise(i) * 13,
        b = 165 - ((t * 17 + noise(80 + i) * 49) % 52)
      line(c, `M${a} ${b}l.2 -2.5`, '#8bfdfbad', 0.13)
    }
    if (!s[274]) {
      line(c, 'M1060 110l5 -1 3 1 3 -3 3 3 7 -1', '#bcfff4', 0.24)
      halo(c, 1071, 111, 7, '#74fff799')
    }
  }
  if (stage === 20 && s[280] < 2) {
    if (y > 65) {
      // The freed bells trail their filaments down into the last nursery.
      for (let i = 0; i < 11; i++) {
        const a = 1816 + 7 * i,
          b = 88 + noise(i + 7) * 116
        const h = 3 + noise(i) * 6
        halo(c, a, b, h * 2, '#fac28725')
        const cap = c.createLinearGradient(0, b - h, 0, b)
        cap.addColorStop(0, '#e8cba473')
        cap.addColorStop(0.5, '#b564841c')
        cap.addColorStop(1, '#e8979060')
        path(c, `M${a - h} ${b}q${h} ${-2 * h} ${2 * h} 0q${-h} -1 ${-2 * h} 0`, cap)
        for (let j = -2; j <= 2; j++)
          line(c, `M${a} ${b - h}q${j * h * 0.44} 2 ${j * h * 0.36} ${h}`, '#ffe5bbb0', 0.046)
        line(c, `M${a - h} ${b}q${h} ${-2 * h} ${2 * h} 0q${-h} -1 ${-2 * h} 0`, '#e1b9ac66', 0.1)
        for (let j = -2; j <= 2; j++) {
          line(
            c,
            `M${a + j * h * 0.35} ${b}q${sin(t + j + i) * 6} 7 ${j} 12t${j + sin(t) * 2} 9`,
            '#ffbe873e',
            0.075,
          )
        }
      }
    }
    const a = s[281],
      b = s[282]
    if (!s[280] || s[287]) returnSong(a, b, '#ffc474')
    orca(c, a, b, 0.64, s[289] || 1, s[288], t * 5, 0.57, 0, 0, 0.6, 2)
    if (s[287] || !s[280]) halo(c, a, b, 6, '#ffaf5b55')
    if (x > 1860)
      for (let i = 0; i < 6; i++) line(c, `M1895 0q${sin(t + i) * 4} 75 0 174`, '#e4bc8b69', 0.22)
    if (y > 92 && y < 171) {
      const ax = s[290],
        ay = s[291],
        q = s[292]
      if (q > 4.15) {
        wave(c, s[293], s[294], (q - 4) * 6, '#ff8583', 0.17)
        line(c, `M${ax} ${ay}L${s[293]} ${s[294]}`, '#ff9e8459', 0.09)
      }
      for (let i = -6; i <= 6; i++) {
        line(
          c,
          `M1857 148C1868 ${140 + i} ${ax + sin(i + t) * 6} ${ay + 8} ${ax + i * 0.45} ${ay}`,
          i % 2 ? '#310f35' : '#cc5d78',
          0.52,
        )
        path(c, `M${ax + i * 0.45} ${ay}l-.29 -2 .62 1.9Z`, '#ffe1b6')
      }
      halo(c, ax, ay, 6, '#ff406079')
    }
  }
  c.restore()
}
