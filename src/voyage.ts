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
  c.moveTo(-0.4, -40)
  c.lineTo(18.4, -40)
  c.lineTo(18.1, -2.5)
  c.quadraticCurveTo(17.8, 0.2, 15.2, 0.3)
  c.lineTo(2.4, 0.3)
  c.quadraticCurveTo(-0.1, 0.1, -0.3, -2.6)
  c.closePath()
  c.fillStyle = g
  c.fill()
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
  c.restore()
}

// Fearsome, monumental armored Dunkleosteus-leviathan replacing the old maroon triangles.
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
) {
  coves(c, world.s, left, right, t, orca)
  fishingGround(c, world, left, right, t)
  const { s, roof, floor } = world
  const x = s[0],
    y = s[1],
    stage = s[S.Stage],
    age = s[S.Haunt]
  c.save()
  if (right > 682) iceShelf(c, s, left, right, t, orca)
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
    c.lineTo(rEnd, -40)
    c.closePath()
    const ceilingGrad = c.createLinearGradient(0, -10, 0, 32)
    const isOther = sat((x - 386) / 40)
    ceilingGrad.addColorStop(0, isOther > 0.5 ? '#1b1d28' : '#06111c')
    ceilingGrad.addColorStop(0.65, isOther > 0.5 ? '#3b3740' : '#0d2030')
    ceilingGrad.addColorStop(1, isOther > 0.5 ? '#6e6460' : '#183444')
    c.fillStyle = ceilingGrad
    c.fill()
    c.clip()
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
    if (s[S.Hunt] !== 4 || s[S.HuntTime] < 3) hunter(c, s, t)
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
    // Crystalline internal refraction facets
    for (let i = a; i <= b - 3; i += 3) {
      const r = h * (0.28 + 0.36 * abs(sin(i * 13)))
      c.fillStyle = i % 6 ? 'rgba(235,255,255,0.22)' : 'rgba(12,68,116,0.24)'
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i + 1.4, r)
      c.lineTo(i + 3, 0)
      c.closePath()
      c.fill()
    }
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
  if (right > 860) {
    path(c, 'M862 -3L868 -7H960V39H862Z', '#0b2839')
    path(c, 'M862 -3L868 -7H960V-1H862Z', '#add0da')
  }
}

// Sculpted organic stone monoliths & basalt arches replacing the ugly raw sawtooth rectangles!
function coves(c: C, s: Float64Array, left: number, right: number, t: number, orca: OrcaDraw) {
  c.save()
  for (const [a, b, y, h] of [
    [168, 201, 10, 22],
    [207, 224, 32, 6],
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
    if (deepStone) {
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
    c.scale(s[127] === 2 ? -1 : Math.sign(cos(s[8] * 1.4)), 1)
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
      const rx = s[j] ? s[0] - 5 - (j - 44) * 3 : a + sin(t) * 1.2
      const ry = s[j] ? s[1] + 2 * sin(t + j * 2) : b + sin(t * 1.7)
      c.save()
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

function fishingGround(c: C, world: World, left: number, right: number, t: number) {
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
      const h = (x < 74 || x > 94 ? 17 : 5) * (1 + noise(i + 89))
      const sway = sin(t * 0.83 + i) * 1.4
      const color = i % 3 ? '#0c5048be' : '#79983da0'
      line(c, `M${x} ${y}q-2 ${-h * 0.55} ${sway} ${-h}`, color, 0.14)
      for (let j = 1; j < 11; j++) {
        const a = j / 11,
          d = (j % 2 ? 1 : -1) * (1 + noise(j + i))
        path(
          c,
          `M${x - 4 * a * (1 - a) + sway * a * a} ${y - h * a}q${d * 1.6} -.6 ${d} -3q0 1.5 ${-d} 3`,
          color,
        )
      }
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
