import { currents, weather } from './tides'
import { migration, shoal, beyond } from './procession'
import { depths, skyline } from './horizons'
import { makeCausticTile, seaLight, crest } from './optics'
import { landmarks } from './voyage'
import { S, World } from './sim'
import { orca as painted } from './orca'
import { meshOrca, OrcaDraw } from './orca-mesh'

const { sin, cos, max, min, abs, PI } = Math
const clamp = (x: number) => min(1, max(0, x))
const noise = (x: number) => {
  const n = sin(x * 137.219) * 23734.93
  return n - Math.floor(n)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k

type Drop = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  spray: boolean
}

export function scene(
  canvas: HTMLCanvasElement,
  world: World,
  reef: HTMLImageElement,
  sky: HTMLImageElement,
  plates: HTMLImageElement[],
  mode: 'legacy' | 'mesh' | 'paint' | 'hybrid',
) {
  const c = canvas.getContext('2d', { alpha: false })!
  const { s } = world
  // The bathymetry export is pure. Cache exactly the half-metre lattice
  // used by the renderer. Arbitrary animal positions still query Blood.
  const bed = new Float64Array(4201).fill(NaN)
  function floor(x: number) {
    const i = x * 2
    if (!Number.isInteger(i) || i < 0 || i >= bed.length) return world.floor(x)
    if (Number.isNaN(bed[i])) bed[i] = world.floor(x)
    return bed[i]
  }
  const mask = document.createElement('canvas')
  let edge = ''
  const deepLight = document.createElement('canvas')
  deepLight.width = 0
  const art = mode === 'hybrid' || mode === 'paint'
  const ancient = document.createElement('canvas')
  const causticTile = makeCausticTile()
  const animal = mode === 'hybrid' || mode === 'mesh' ? meshOrca(causticTile, s) : null
  const orca: OrcaDraw = animal?.draw ?? painted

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
    const count = Math.min(85, Math.floor(power * (spray ? 6 : 5)))
    for (let i = 0; i < count; i++) {
      const rand = Math.random
      const life = (spray ? 0.55 : 0.7) + rand() * 0.9
      drops.push({
        x: x + (rand() - 0.5) * (spray ? 1.8 : 1.0),
        y,
        vx: (rand() - 0.5) * power * (spray ? 0.62 : 0.5),
        vy: spray ? -(0.45 + rand() * 0.9) * power * 0.66 : (rand() - 0.72) * power * 0.42,
        life,
        maxLife: life,
        size: spray ? 0.045 + rand() * 0.055 : 0.03 + rand() * 0.055,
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
      burst(s[0], 0.18, power)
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

  // Organic giant kelp with curved stipes, air bladders (pneumatocysts) & backlit translucent blades.
  function kelp(x: number, y: number, size: number, t: number, near: boolean, sunlit: number) {
    const seed = x * 13.7
    const segs = near ? 10 : 12
    const pts: [number, number][] = [[x, y]]
    for (let i = 1; i <= segs; i++) {
      const q = i / segs
      const sway = sin(seed + t * 0.72 + q * 3.8) * (0.42 + q * 0.58)
      const lean = 0.55 * sin(seed * 5.3) * q
      pts.push([x + sway * q + lean, y - size * q])
    }
    // Curved tapered stipe
    c.strokeStyle = near ? 'rgba(6,22,28,0.82)' : 'rgba(20,54,56,0.78)'
    c.lineWidth = near ? 0.055 : 0.044
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) * 0.5
      const my = (pts[i - 1][1] + pts[i][1]) * 0.5
      c.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my)
    }
    c.stroke()

    for (let i = 1; i < pts.length; i++) {
      const [u, v] = pts[i]
      const q = i / segs
      const side = noise(seed + i * 2.3) > 0.48 ? 1 : -1
      const bladeLen =
        (0.34 + noise(seed + i * 1.1) * 0.78) * (0.48 + size * 0.072) * (0.65 + q * 0.45)
      const flutter = sin(t * 1.2 + seed + i * 0.7) * 0.14
      // Buoyant golden-olive pneumatocyst bladder at blade root
      if (!near && i % 2 === 0) {
        dotKelp(u + side * 0.05, v - 0.02, 0.058, sunlit > 0.3 ? '#86783c' : '#26504e')
      }
      c.beginPath()
      c.moveTo(u, v)
      c.bezierCurveTo(
        u + side * bladeLen * 0.25,
        v - 0.34 + flutter,
        u + side * bladeLen * 0.72,
        v - 0.22 - flutter,
        u + side * bladeLen * 1.05,
        v - 0.68 * bladeLen + flutter,
      )
      c.bezierCurveTo(
        u + side * bladeLen * 0.66,
        v + 0.08 + flutter,
        u + side * bladeLen * 0.24,
        v + 0.04,
        u,
        v,
      )
      if (near) {
        c.fillStyle = i % 3 ? 'rgba(5,18,26,0.88)' : 'rgba(12,34,38,0.82)'
      } else if (i % 3 === 0) {
        c.fillStyle = sunlit > 0.3 ? 'rgba(154,132,62,0.58)' : 'rgba(56,92,82,0.54)'
      } else {
        c.fillStyle = sunlit > 0.3 ? 'rgba(42,98,84,0.62)' : 'rgba(24,62,64,0.62)'
      }
      c.fill()
    }
  }

  function dotKelp(x: number, y: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, PI * 2)
    c.fill()
  }

  // Smooth sculpted seabed aligned EXACTLY with the authoritative Blood floor(x) collision profile.
  function seabed(
    left: number,
    right: number,
    bottom: number,
    t: number,
    low: boolean,
    pool: number,
    coast: number,
    abyss: number,
    other: number,
  ) {
    const first = Math.floor(left) - 2
    const last = Math.ceil(right) + 2
    let visible = false
    for (let x = first; x <= last; x++) if (floor(x) < bottom + 1.5) visible = true
    if (!visible) return

    c.save()
    c.beginPath()
    c.moveTo(first, bottom + 3)
    c.lineTo(first, floor(first))
    for (let x = first + 1; x <= last; x += 1) {
      const m = x - 0.5
      c.quadraticCurveTo(m, floor(m), x, floor(x))
    }
    c.lineTo(last, bottom + 3)
    c.closePath()
    c.clip()

    // Base geological fill gradient tailored to each domain
    const slab = c.createLinearGradient(0, bottom - 14, 0, bottom + 1.5)
    if (pool > 0.5) {
      slab.addColorStop(0, '#385858')
      slab.addColorStop(0.35, '#1d363b')
      slab.addColorStop(1, '#09181f')
    } else if (other > 0.5) {
      slab.addColorStop(0, '#6e6462')
      slab.addColorStop(0.32, '#3a3440')
      slab.addColorStop(1, '#12121d')
    } else if (abyss > 0.5) {
      slab.addColorStop(0, '#1e3240')
      slab.addColorStop(0.35, '#0c1926')
      slab.addColorStop(1, '#040a14')
    } else {
      slab.addColorStop(0, '#3a5a52')
      slab.addColorStop(0.38, '#1b363a')
      slab.addColorStop(1, '#06151e')
    }
    c.fillStyle = slab
    c.fillRect(first, bottom - 45, last - first, 50)

    // Smooth layered geological strata ribbons (NO jagged 1m triangles!)
    for (let layer = 0; layer < 3; layer++) {
      c.beginPath()
      const off = layer * 1.45 + 0.35
      c.moveTo(first, floor(first) + off)
      for (let x = first + 1.5; x <= last + 1; x += 1.5) {
        c.lineTo(x, floor(x) + off + sin(x * 0.24 + layer * 1.8) * 0.45)
      }
      c.lineTo(last + 1, bottom + 3)
      c.lineTo(first, bottom + 3)
      c.closePath()
      c.fillStyle =
        pool > 0.5
          ? ['rgba(94,132,126,0.16)', 'rgba(18,38,44,0.24)', 'rgba(8,22,28,0.34)'][layer]
          : other > 0.5
            ? ['rgba(218,194,168,0.14)', 'rgba(66,56,66,0.24)', 'rgba(18,16,28,0.36)'][layer]
            : abyss > 0.5
              ? ['rgba(74,138,154,0.12)', 'rgba(16,34,48,0.28)', 'rgba(6,14,24,0.4)'][layer]
              : ['rgba(128,164,138,0.16)', 'rgba(26,56,56,0.26)', 'rgba(6,20,28,0.38)'][layer]
      c.fill()
    }

    // Animated dancing caustic light web across shallow floors (Pool & Living Coast)
    const cAlpha = low ? 0 : max(pool * 0.55, coast * 0.48)
    if (art && cAlpha > 0.04) {
      c.save()
      c.globalCompositeOperation = 'screen'
      c.globalAlpha = cAlpha
      const tileW = 7.5
      const ox = (t * 0.65) % tileW
      const oy = (t * 0.35) % tileW
      for (let tx = Math.floor(first / tileW) * tileW - tileW; tx < last + tileW; tx += tileW) {
        const sy = floor(tx + tileW * 0.5)
        if (sy > bottom + 1.5) continue
        c.drawImage(causticTile, tx + ox - tileW, sy - 0.5 + oy * 0.15, tileW, tileW * 0.55)
      }
      c.restore()
    }

    // Soft concrete pool tile seam lines
    if (pool > 0.5) {
      c.strokeStyle = 'rgba(130,178,176,0.12)'
      c.lineWidth = 0.05
      for (let x = Math.floor(first / 3) * 3; x <= last; x += 3) {
        const sy = floor(x)
        c.beginPath()
        c.moveTo(x, sy)
        c.lineTo(x, bottom + 2)
        c.stroke()
      }
    }
    c.restore()

    // Crisp soft sunlit / mineral rim highlight tracing the top walkable contour (subtle, not cartoon outline)
    c.strokeStyle =
      pool > 0.5
        ? 'rgba(154,216,210,0.22)'
        : other > 0.5
          ? 'rgba(232,202,172,0.20)'
          : abyss > 0.5
            ? 'rgba(98,184,202,0.14)'
            : 'rgba(176,228,196,0.22)'
    c.lineWidth = 0.08
    c.beginPath()
    c.moveTo(first, floor(first) + 0.04)
    for (let x = first + 1; x <= last; x += 1) {
      const m = x - 0.5
      c.quadraticCurveTo(m, floor(m) + 0.04, x, floor(x) + 0.04)
    }
    c.stroke()
  }

  // Translucent pulsing abyssal jellyfish replacing copy-pasted flat circles & rigid lines.
  function jellyfish(x: number, y: number, rad: number, t: number, seed: number) {
    const pulse = 0.88 + 0.14 * sin(t * 2.1 + seed)
    const rx = rad * pulse
    const ry = rad * (0.64 / pulse)
    // Fast layered bioluminescent aura (avoids expensive per-jellyfish createRadialGradient allocations)
    c.fillStyle = 'rgba(42,162,196,0.065)'
    c.beginPath()
    c.arc(x, y, rad * 2.8, 0, PI * 2)
    c.fill()
    c.fillStyle = 'rgba(96,238,246,0.10)'
    c.beginPath()
    c.arc(x, y, rad * 1.6, 0, PI * 2)
    c.fill()

    // Trailing gossamer tentacles
    c.lineCap = 'round'
    for (let j = -2; j <= 2; j++) {
      const tx = x + j * rx * 0.32
      const len = rad * (2.6 + (abs(j) === 0 ? 1.4 : noise(seed + j) * 1.1))
      const sway = sin(t * 1.6 + seed + j * 0.9) * rad * 0.72
      c.strokeStyle = j === 0 ? 'rgba(176,255,244,0.44)' : 'rgba(94,228,238,0.30)'
      c.lineWidth = j === 0 ? rad * 0.08 : rad * 0.045
      c.beginPath()
      c.moveTo(tx, y + ry * 0.15)
      c.bezierCurveTo(
        tx + sway * 0.45,
        y + len * 0.35,
        tx - sway * 0.55,
        y + len * 0.72,
        tx + sway * 0.7,
        y + len,
      )
      c.stroke()
    }

    // Translucent bell dome with glowing rim & internal radial canals
    const bell = c.createRadialGradient(x, y - ry * 0.25, rad * 0.08, x, y, rx * 1.1)
    bell.addColorStop(0, 'rgba(220,255,250,0.78)')
    bell.addColorStop(0.55, 'rgba(96,226,232,0.42)')
    bell.addColorStop(1, 'rgba(38,148,184,0.16)')
    c.fillStyle = bell
    c.beginPath()
    c.moveTo(x - rx, y + ry * 0.16)
    c.bezierCurveTo(
      x - rx * 1.05,
      y - ry * 1.15,
      x + rx * 1.05,
      y - ry * 1.15,
      x + rx,
      y + ry * 0.16,
    )
    c.quadraticCurveTo(x, y + ry * 0.44, x - rx, y + ry * 0.16)
    c.closePath()
    c.fill()
    c.strokeStyle = 'rgba(196,255,248,0.52)'
    c.lineWidth = rad * 0.055
    c.stroke()
  }

  // Soft contact shadow grounded on the seafloor directly beneath low-swimming creatures.
  function contactShadow(x: number, y: number, scale: number, bottom: number) {
    const fy = floor(x)
    if (fy > bottom + 1) return
    const dist = fy - y
    if (dist < 0 || dist > 6.5) return
    const k = clamp(1 - dist / 6.5)
    c.save()
    c.globalAlpha = k * k * 0.42
    ellipse(x, fy + 0.06, scale * (1.85 + dist * 0.22), 0.22 + dist * 0.04, '#030d16')
    c.restore()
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
    const flock = world.procession()
    const dusk = art ? flock[4] : 0
    const remote = art ? flock[6] : 0
    const grove = art ? flock[7] : 0
    const outside = clamp((px - 26) / 23),
      deep = clamp((py - 10) / 26) * max(clamp((710 - px) / 50), clamp((px - 940) / 70)),
      other = s[S.Crossing]
    const bay = clamp((px - 1360) / 50) * clamp((1540 - px) / 40)
    const storm = clamp((px - 105) / 23) * clamp((251 - px) / 25),
      fall = clamp((px - 229) / 25) * clamp((707 - px) / 45),
      ice = clamp((px - 651) / 47) * clamp((837 - px) / 40),
      dawn = max(clamp((px - 308) / 28) * clamp((707 - px) / 45), clamp((px - 1800) / 60))
    const poolArt = art ? 1 - clamp((px - 27) / 16) : 0
    const coastArt = px > 940 ? (art ? bay : 0) : art ? (1 - poolArt) * clamp((123 - px) / 22) : 0
    const abyssArt =
      px > 940
        ? art
          ? clamp((px - 940) / 90) * clamp((1290 - px) / 60)
          : 0
        : art
          ? clamp((px - 248) / 24) * clamp((386 - px) / 31) * clamp((py - 19) / 16)
          : 0
    const otherArt =
      px > 940
        ? art
          ? clamp((px - 1230) / 60) * clamp((1410 - px) / 50)
          : 0
        : art
          ? clamp((px - 386) / 39) * clamp((704 - px) / 36) * clamp((py - 17) / 19)
          : 0
    const authored = max(poolArt, coastArt, abyssArt, otherArt)

    animal?.light(
      { tide: flock, low, pool: poolArt, coast: coastArt, abyss: abyssArt, other: otherArt },
      t,
    )

    const wide = max(
      clamp((px - 462) / 36) * clamp((566 - px) / 17),
      clamp((px - 830) / 45) * clamp((1905 - px) / 65) * (1 + 1.7 * clamp((px - 1040) / 80)),
    )
    drift += dt * s[35]
    const voices = clamp((px - 1110) / 24) * clamp((1195 - px) / 24)
    const arena = clamp((px - 1675) / 42) * clamp((1815 - px) / 36)
    const aim = title
      ? 10.6
      : 13 +
        outside * 6 +
        (s[108] === 4 ? clamp((py - 36) / 33) * 13 : 0) +
        (s[108] === 8
          ? clamp((py - 70) / 30) * 22
          : s[108] === 3
            ? clamp((py - 60) / 28) * 12
            : 0) +
        wide * 11 +
        5 * dusk +
        10 * remote +
        (steady ? 0 : 4 * outside * s[7]) +
        arena * 11 +
        voices * 9 +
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
    cx = smooth(
      cx,
      title ? 13 : px + vx * (steady ? 0.04 : 0.21) + wide * (px > 830 ? 2 : -4) + arena * 10,
      5.8,
    )
    cy = smooth(
      cy,
      title
        ? 4.8
        : py +
            vy * 0.125 -
            remote * 8 * clamp(1 - py / 19) -
            dusk * 2.7 * clamp(1 - py / 18) +
            (py < 1 ? 1 : 0) +
            max(-11, min(11, (54 - py) * (voices * 0.6 + arena * 0.31))),
      6.5,
    )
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
    if (surf > 0 || authored < 1) {
      c.fillStyle = '#061f33'
      c.fillRect(0, 0, w, H)
    }

    // Above-water sky or Pool observation gallery ceiling
    if (surf > 0) {
      const a = max(surf + 4, w * 0.423, H * 0.67)
      c.drawImage(sky, (w - a * 2.5) * (0.46 + 0.35 * sin(cx * 0.013)), surf - a + 4, a * 2.5, a)
    }
    if (poolArt > 0 && surf > 0) {
      // Cohesive recessed industrial oceanarium gallery ceiling (NO misaligned floating gray bars!)
      c.save()
      c.globalAlpha = poolArt
      const chamber = c.createLinearGradient(0, 0, 0, surf)
      chamber.addColorStop(0, '#091418')
      chamber.addColorStop(0.55, '#192a2e')
      chamber.addColorStop(0.88, '#283d40')
      chamber.addColorStop(1, '#3a5454')
      c.fillStyle = chamber
      c.fillRect(0, 0, w, surf + 2)
      const bay = 7.5
      const first = Math.floor(left / bay) * bay
      for (let x = first; x < right + bay; x += bay) {
        const post = (x - left) * unit
        // Recessed skylight / observation window pane
        const pane = c.createLinearGradient(0, 0, 0, surf)
        pane.addColorStop(0, 'rgba(62,102,108,0.22)')
        pane.addColorStop(1, 'rgba(138,194,192,0.12)')
        c.fillStyle = pane
        c.fillRect(post + unit * 0.42, 0, unit * (bay - 0.84), surf * 0.9)
        // Dark steel structural pilaster
        c.fillStyle = '#0d191e'
        c.fillRect(post, 0, unit * 0.34, surf + 2)
        c.fillStyle = 'rgba(130,172,170,0.22)'
        c.fillRect(post + unit * 0.34, 0, unit * 0.05, surf)
        // Warm overhead halogen gallery lamp with soft glow cone
        const lx = post + unit * (bay * 0.5)
        const ly = surf * 0.46
        const lg = c.createRadialGradient(lx, ly, 0, lx, ly, unit * 1.15)
        lg.addColorStop(0, 'rgba(255,212,148,0.52)')
        lg.addColorStop(0.4, 'rgba(255,178,96,0.12)')
        lg.addColorStop(1, 'rgba(255,178,96,0)')
        c.fillStyle = lg
        c.beginPath()
        c.arc(lx, ly, unit * 1.15, 0, PI * 2)
        c.fill()
        c.fillStyle = '#ffd59a'
        c.fillRect(lx - unit * 0.14, ly - unit * 0.03, unit * 0.28, Math.max(2, unit * 0.05))
      }
      // Subtle waterline steel coping beam anchoring gallery to water surface
      const beam = c.createLinearGradient(0, surf - 6, 0, surf + 2)
      beam.addColorStop(0, '#0a191f')
      beam.addColorStop(1, '#4c6e6e')
      c.fillStyle = beam
      c.fillRect(0, surf - 5, w, 6)
      c.restore()
    }

    if (storm > 0 && surf > 0) {
      c.fillStyle = 'rgba(9,25,47,' + storm * 0.82 + ')'
      c.fillRect(0, 0, w, surf)
      c.strokeStyle = '#cce6ee66'
      c.lineWidth = 1
      c.beginPath()
      for (let j = 0; j < 170; j++) {
        const a = noise(j) * w
        const b = ((noise(j + 8) + t * 0.9) % 1) * surf
        c.moveTo(a, b)
        c.lineTo(a - 7, b + 16)
      }
      c.stroke()
    }

    if (dusk && surf > 0) {
      const img = plates[9]
      const height = max(surf * 1.115, (w * img.height) / img.width)
      c.globalAlpha = dusk
      c.drawImage(
        img,
        (w - (height * img.width) / img.height) * 0.5,
        surf - height * 0.895,
        (height * img.width) / img.height,
        height,
      )
      c.globalAlpha = 1
    }
    if (art) {
      skyline(c, cx, w, surf, t)
      weather(c, w, surf, cx, t, flock, s[108])
    }
    // The real air line moves against an impossible ceiling. Render the
    // same landscape across both media, then absorb the submerged half.
    const vw = max(w, H * 2.4)
    if (remote && surf > 0) {
      c.globalAlpha = remote
      c.drawImage(plates[10], (w - vw) * 0.6, 0, vw, vw / 2.4)
      c.globalAlpha = 1
      beyond(c, flock, w, H, surf, remote, t, low)
    }
    // Underwater clipped backdrop
    const ah = max(H * 1.08, w / 2.3, unit * (title ? 11.5 : 14)) + min(max(0, -surf), H * 0.36)
    const aw = ah * 2.4
    const shift = surf >= 0 ? surf : max(surf, H - ah * 0.985)
    c.save()
    c.beginPath()
    c.rect(0, max(0, surf), w, H)
    c.clip()
    // Only the layers above the last opaque plate can contribute.
    const weights = [storm, fall, dawn, ice]
    const opaque = weights.lastIndexOf(1)
    if (authored < 1 && opaque < 0 && remote < 1) {
      c.drawImage(
        reef,
        (w - aw) * (0.5 + 0.45 * sin((cx - 13) * 0.046)),
        shift - ah * 0.015,
        aw,
        ah,
      )
    }
    for (const [i, alpha] of weights.entries()) {
      if (alpha <= 0 || authored >= 1 || remote === 1 || i < opaque) continue
      c.globalAlpha = alpha
      c.drawImage(plates[i], (w - aw) * (0.5 + 0.36 * sin(cx * 0.034)), shift - ah * 0.015, aw, ah)
    }
    c.globalAlpha = 1

    // Wide painted environment plates with slow cinematic parallax
    // Prelight the opaque overscan once. Preserve subpixel parallax through
    // a fractional source rectangle, and use the live blend at transitions.
    const baked = otherArt === 1 && surf <= 0 && px < 705
    function matte(i: number, strength: number, anchor: number, slide: number) {
      if (strength <= 0) return
      const image = plates[i]
      const scale = max((w * 1.2) / image.width, (H * 1.09) / image.height)
      const width = image.width * scale
      const height = image.height * scale
      const offset = clamp(anchor + slide)
      if (i === 6 && baked) {
        const W = Math.ceil(width)
        if (ancient.width !== W || ancient.height !== H) {
          ancient.width = W
          ancient.height = H
          const p = ancient.getContext('2d', { alpha: false })!
          p.drawImage(image, 0, (H - height) * 0.56, W, height)
          const haze = p.createLinearGradient(0, 0, 0, H)
          haze.addColorStop(0, '#1a1c2a14')
          haze.addColorStop(1, '#0c122242')
          p.fillStyle = haze
          p.fillRect(0, 0, W, H)
          const sun = p.createRadialGradient(W * 0.52, H * 0.12, 0, W * 0.52, H * 0.28, w * 0.62)
          sun.addColorStop(0, '#ffd4a22e')
          sun.addColorStop(0.55, '#b68a8014')
          sun.addColorStop(1, '#281e3400')
          p.fillStyle = sun
          p.fillRect(0, 0, W, H)
        }
        c.drawImage(ancient, (W - w) * offset, 0, w, H, 0, 0, w, H)
        return
      }
      c.globalAlpha = strength
      c.drawImage(
        image,
        (w - width) * offset,
        max(0, surf) + (H - max(0, surf) - height) * 0.56,
        width,
        height,
      )
      c.globalAlpha = 1
    }
    matte(4, poolArt, 0.44, cx * 0.009 - 0.12)
    if (grove < 1) matte(5, coastArt, 0.42, (cx - 58) * 0.0032)
    matte(8, grove, 0.5, (cx - 69) * 0.005)
    matte(7, abyssArt, 0.38, (cx - 309) * 0.003)
    matte(6, otherArt, 0.37, (cx - 448) * 0.0018)

    // Domain-graded depth absorption haze
    if (!baked) {
      const fog = c.createLinearGradient(0, max(0, surf), 0, H)
      if (bay > 0.05) {
        fog.addColorStop(0, '#cffea524')
        fog.addColorStop(1, '#1e796c42')
      } else if (otherArt > 0.45) {
        fog.addColorStop(0, `rgba(26,28,42,${0.08 * otherArt})`)
        fog.addColorStop(1, `rgba(12,18,34,${0.26 * otherArt})`)
      } else if (abyssArt > 0.45) {
        fog.addColorStop(0, `rgba(2,18,34,${0.22 * abyssArt})`)
        fog.addColorStop(1, `rgba(1,8,20,${0.44 * abyssArt})`)
      } else {
        fog.addColorStop(
          0,
          `rgba(0,38,68,${0.07 + deep * (1 - max(abyssArt, otherArt) * 0.85) * (1 - storm * 0.48 - fall * 0.64 - dawn * 0.32) * 0.86})`,
        )
        fog.addColorStop(
          1,
          `rgba(1,16,36,${0.22 + deep * (1 - max(abyssArt, otherArt) * 0.85) * (1 - storm * 0.48 - fall * 0.62 - dawn * 0.36) * 0.68})`,
        )
      }
      c.fillStyle = fog
      c.fillRect(0, max(0, surf), w, H)

      // Selective ambient bloom pockets per domain
      if (coastArt > 0.1 && surf < H) {
        // Bright warm Snell's window glow centered near the sunlit coast surface
        const sx = w * 0.56
        const sy = max(0, surf)
        const sg = c.createRadialGradient(sx, sy, 0, sx, sy, w * 0.58)
        sg.addColorStop(0, `rgba(168,246,232,${coastArt * 0.28})`)
        sg.addColorStop(0.45, `rgba(74,186,188,${coastArt * 0.12})`)
        sg.addColorStop(1, 'rgba(20,90,110,0)')
        c.fillStyle = sg
        c.fillRect(0, sy, w, H - sy)
      }
      if (deep && !dawn && abyssArt < 0.8) {
        if (deepLight.width !== w || deepLight.height !== H) {
          deepLight.width = w
          deepLight.height = H
          const ctx = deepLight.getContext('2d')!
          const g = ctx.createRadialGradient(w * 0.53, H * 0.7, 0, w * 0.53, H * 0.7, w * 0.59)
          g.addColorStop(0, 'rgba(51,164,201,0.31)')
          g.addColorStop(1, '#0a204500')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, H)
        }
        c.globalAlpha = deep
        c.drawImage(deepLight, 0, 0)
        c.globalAlpha = 1
      }
      if (otherArt > 0.15) {
        // Subtle warm amber-rose radiance drifting from above in the Other Sea
        const og = c.createRadialGradient(w * 0.52, H * 0.12, 0, w * 0.52, H * 0.28, w * 0.62)
        og.addColorStop(0, `rgba(255,212,162,${otherArt * 0.18})`)
        og.addColorStop(0.55, `rgba(182,138,128,${otherArt * 0.08})`)
        og.addColorStop(1, 'rgba(40,30,52,0)')
        c.fillStyle = og
        c.fillRect(0, 0, w, H)
      }
    }
    if (dusk) {
      const tide = c.createLinearGradient(0, max(0, surf), 0, H)
      tide.addColorStop(0, '#ff995688')
      tide.addColorStop(0.29, '#64367277')
      tide.addColorStop(1, '#0a183dc7')
      c.fillStyle = tide
      c.globalAlpha = dusk
      c.fillRect(0, 0, w, H)
      c.globalAlpha = 1
    }
    if (remote) {
      c.globalAlpha = remote
      c.drawImage(plates[10], (w - vw) * 0.6, 0, vw, vw / 2.4)
      const haze = c.createLinearGradient(0, max(0, surf), 0, H)
      haze.addColorStop(0, '#397c9838')
      haze.addColorStop(0.56, '#28417777')
      haze.addColorStop(1, '#100e3fd9')
      c.fillStyle = haze
      c.fillRect(0, 0, w, H)
      c.globalAlpha = 1
    }
    if (art) depths(c, cx, cy, w, H, surf, t, s)
    if (art) currents(c, flock, s, cx, w, H, surf, low)
    const field = world.optics(left, span, t, 1.3 + storm * 1.7 - poolArt * 0.86)
    c.setTransform(unit, 0, 0, unit, -left * unit, surf)
    seaLight(
      c,
      field,
      left,
      span,
      top,
      bottom,
      t,
      poolArt,
      coastArt,
      abyssArt,
      otherArt,
      low,
      s,
      causticTile,
    )
    if (art) {
      migration(c, flock, px, py, left, span, top, bottom, low)
      shoal(c, flock, left, right, top, bottom, low)
    }
    // Distant ambient parallax silhouettes (fish & drifting marine snow)
    c.setTransform(unit, 0, 0, unit, -left * unit, surf)
    if (left < 34) {
      for (let i = 0; i < 10; i++) {
        const x = 0.2 + i * 3.4
        if (x < left - 4 || x > right + 4) continue
        const y = -0.16 + 0.09 * sin(x * 2 + t * 1.8)
        line([x, y, x + 1.7, y + 0.28, x + 3.4, y], 'rgba(16,48,64,0.48)', 0.044)
        if (i % 2 !== 0) {
          c.strokeStyle = 'rgba(18,52,66,0.16)'
          c.lineWidth = 0.025
          c.beginPath()
          c.moveTo(x, y)
          c.quadraticCurveTo(x + 0.14, 6.5, x + 0.05, 13.5)
          c.stroke()
        }
        ellipse(x, y, 0.3, 0.16, '#143542')
        ellipse(x, y - 0.05, 0.22, 0.09, '#df8a4c')
      }
    }

    // Distant fish schools in open ocean
    for (let i = 0; i < 95; i++) {
      const a = i % 3
      const centre = 9 + a * 11 + ((t * 0.57 + 45 - a * 4) % 48) - 19
      const x =
        centre + noise(i) * 6 + sin(t * 1.8 + i) * 0.1 + Math.floor((cx - centre + 21) / 48) * 48
      if (art && (x < 34 || otherArt > 0.5)) continue
      const y = 2.6 + a * 3.3 + noise(i + 3) * 1.6 + sin(t * 0.6 + x * 0.8) * 0.34
      if (x < left - 0.5 || x > right + 0.5 || y > floor(x) || (x > 700 && x < 800)) continue
      const l = 0.09 + noise(i + 4) * 0.14
      const glint = 0.45 + 0.4 * sin(t * 3.2 + i * 1.7)
      c.fillStyle =
        deep > 0.63 ? `rgba(138,214,228,${0.32 * glint})` : `rgba(16,66,82,${0.55 * glint})`
      c.beginPath()
      c.moveTo(x + l, y)
      c.quadraticCurveTo(x, y - l * 0.42, x - l, y)
      c.quadraticCurveTo(x, y + l * 0.42, x + l, y)
      c.fill()
    }

    // Floating marine snow / golden Other Sea rising mineral motes
    const moteCount = low ? 90 : 280
    for (let i = 0; i < moteCount; i++) {
      const f = noise(3 * i + 4)
      const u =
        noise(i + 2) + 0.008 * t + drift * 0.011 + sin(i + t) * 0.003 - (cx * (0.25 + f)) / span
      const v =
        noise(i * 4 + 1) - t * (0.009 + otherArt * 0.032) * (1 + f) - (cy * (0.35 + f)) / view
      const mx = left + (u - Math.floor(u)) * span + (grove + dusk) * 0.29 * flock[0] * f
      const my = top + (v - Math.floor(v)) * view
      const mr = 0.009 + 0.017 * f
      if (otherArt > 0.35) {
        ellipse(
          mx,
          my,
          mr * 1.3,
          mr * 1.3,
          i % 4 ? 'rgba(255,222,168,0.32)' : 'rgba(255,244,212,0.68)',
        )
      } else if (abyssArt > 0.35) {
        ellipse(
          mx,
          my,
          mr * 1.2,
          mr * 1.2,
          i % 5 ? 'rgba(132,232,240,0.30)' : 'rgba(218,255,250,0.62)',
        )
      } else {
        ellipse(mx, my, mr, mr * 1.15, i % 5 ? 'rgba(176,255,246,0.28)' : 'rgba(242,255,250,0.60)')
      }
    }
    c.restore()

    c.setTransform(unit, 0, 0, unit, -left * unit, surf)

    // Coastal kelp stands
    for (let i = Math.floor(left / 1.5); i < right / 1.5; i++) {
      const x = i * 1.5
      if (x > 34 && x < 137 && noise(i) > 0.42 && floor(x) - 10 < bottom) {
        kelp(x, floor(x), 2.2 + noise(i + 1) * 7.8, t, false, coastArt)
      }
    }

    // Layered shimmering fish schools in the Living Coast
    if (coastArt > 0 && grove < 0.05) {
      for (const [homeX, homeY, amplitude] of [
        [44, 7, 2.2],
        [69, 12, 3.8],
        [91, 4.6, 2.8],
        [109, 11.5, 3.2],
      ]) {
        if (homeX < left - 12 || homeX > right + 12) continue
        c.beginPath()
        for (let i = 0; i < (low ? 12 : 28); i++) {
          const k = homeX + i * 7,
            r = noise(k)
          const x = homeX + (r - 0.5) * amplitude * 2 + sin(t * 0.52 + r * 3) * amplitude
          const y = homeY + (noise(k + 1) - 0.5) * amplitude * 0.65 + sin(t * 0.88 + r * 4) * 0.34
          if (y > floor(x) - 0.45) continue
          const len = 0.055 + noise(k + 2) * 0.14
          c.moveTo(x - len, y)
          c.quadraticCurveTo(x, y - len * 0.42, x + len, y)
          c.quadraticCurveTo(x, y + len * 0.42, x - len, y)
          c.closePath()
        }
        c.fillStyle = `rgba(196,232,226,${coastArt * 0.44})`
        c.fill()
      }
    }

    // Smooth sculpted seabed aligned to Blood floor(x)
    if (art) seabed(left, right, bottom, t, low, poolArt, coastArt, abyssArt, otherArt)
    for (let j = Math.floor(left); !art && j <= right; j++) {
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

    // Sea pen walls & release gate
    for (const wall of title ? [] : [0, 33]) {
      if (wall < left - 1 || wall > right + 1) continue
      const gate = wall === 33
      const base = gate ? 13 * (1 - s[9]) : floor(wall)
      const x = wall
      if (wall === 0) {
        c.fillStyle = '#091b26'
        c.fillRect(x - span, -0.3, span, 24)
      }
      line([x, 0, x, base], '#0a202b', 0.34)
      c.strokeStyle = 'rgba(116,162,166,0.44)'
      c.lineWidth = 0.055
      c.beginPath()
      for (let y = base; y > 0; y -= 0.62) {
        c.moveTo(x - 0.18, y)
        c.lineTo(x + 0.18, y - 0.28)
        c.moveTo(x + 0.18, y)
        c.lineTo(x - 0.18, y - 0.28)
      }
      c.stroke()
      if (gate) {
        line([x, -0.7, x, 0.3], '#163147', 0.58)
        const beaconCol = s[9] > 0.9 ? '#9dffce' : '#ffad56'
        const bg = c.createRadialGradient(x, -0.75, 0, x, -0.75, 1.3)
        bg.addColorStop(0, beaconCol + 'aa')
        bg.addColorStop(1, beaconCol + '00')
        ellipse(x, -0.75, 1.3, 1.3, bg)
        ellipse(x, -0.75, 0.14, 0.14, beaconCol)
        line([x - 0.32, base, x + 0.32, base], '#f6b354', 0.16)
      }
    }

    // Grounded, wet-specular weathered training buoy in The Pool
    if (!title && left < 34) {
      const bx = s[10],
        by = s[11]
      // Gently curving slack tether rope anchored to tank floor
      c.strokeStyle = 'rgba(8,28,38,0.68)'
      c.lineWidth = 0.055
      c.beginPath()
      c.moveTo(21.5, 13)
      c.quadraticCurveTo((21.5 + bx) * 0.5 - 0.35, (13 + by) * 0.5 + 0.4, bx, by + 0.45)
      c.stroke()
      // Subtle floor contact shadow beneath buoy
      ellipse(bx, 12.95, 0.9, 0.16, 'rgba(3,12,18,0.28)')
      // Soft warm ambient bounce halo
      const bGlow = c.createRadialGradient(bx, by, 0.1, bx, by, 1.9)
      bGlow.addColorStop(0, 'rgba(238,146,72,0.22)')
      bGlow.addColorStop(1, 'rgba(238,146,72,0)')
      ellipse(bx, by, 1.9, 1.9, bGlow)
      // Shaded weathered spherical float with wet top specular glint
      const bg = c.createRadialGradient(bx - 0.19, by - 0.24, 0.04, bx, by, 0.55)
      bg.addColorStop(0, '#ffe8b4')
      bg.addColorStop(0.32, '#e48540')
      bg.addColorStop(0.76, '#9c3e24')
      bg.addColorStop(1, '#321b18')
      ellipse(bx, by, 0.53, 0.53, bg)
      c.save()
      c.translate(bx, by)
      c.rotate((21.5 - bx) * 0.28)
      line([-0.5, -0.04, 0, 0.06, 0.5, -0.04], 'rgba(255,228,176,0.78)', 0.085)
      ellipse(-0.18, -0.22, 0.15, 0.09, 'rgba(255,250,232,0.52)', -0.5)
      c.restore()
    }

    // Campaign landmarks, sculpted rock arches, ammonites, hunter, whale fall, ice shelves
    // Avoid a WebGL tile readback for each background whale in large pods.
    if (!title) landmarks(c, world, left, right, t, low ? painted : orca, !low && !!animal)

    // Interactive fish shoals (salmon / herring)
    for (let i = 48; i < 108; i += 6) {
      const fx = s[i],
        fy = s[i + 1],
        dx = s[i + 2],
        dy = s[i + 3]
      if (fx < left - 1.2 || fx > right + 1.2) continue
      c.save()
      c.translate(fx, fy)
      if (s[S.Stage] === 2) c.scale(1.65, 1.65)
      c.scale(dx < 0 ? -1 : 1, 1)
      c.rotate(Math.atan2(dy, abs(dx) + 0.4))
      const tail = -0.38 + 0.065 * sin(t * 17 + i)
      // Forked translucent caudal fin
      c.fillStyle = 'rgba(42,96,108,0.84)'
      c.beginPath()
      c.moveTo(-0.16, 0)
      c.lineTo(tail, -0.13)
      c.lineTo(tail + 0.07, 0)
      c.lineTo(tail, 0.13)
      c.closePath()
      c.fill()
      // Fusiform body with iridescent silver belly
      const fg = c.createLinearGradient(0, -0.09, 0, 0.09)
      fg.addColorStop(0, '#174858')
      fg.addColorStop(0.45, '#5da6a8')
      fg.addColorStop(1, '#e6f6ef')
      c.fillStyle = fg
      c.beginPath()
      c.moveTo(0.28, 0)
      c.bezierCurveTo(0.14, -0.1, -0.08, -0.08, -0.22, 0)
      c.bezierCurveTo(-0.08, 0.08, 0.14, 0.1, 0.28, 0)
      c.closePath()
      c.fill()
      // Subtle specular flash on echo hit or turn
      if (s[19] === 5 && s[16] > s[32] && s[16] - s[32] < 0.55) {
        ellipse(0, 0, 0.34, 0.13, 'rgba(182,255,248,0.72)')
      }
      ellipse(0.18, -0.01, 0.022, 0.022, '#072230')
      ellipse(0.188, -0.016, 0.008, 0.008, '#dffef9')
      c.restore()
    }

    // Translucent pulsing abyssal jellyfish replacing flat circles
    if (deep > 0.2 && px > 298) {
      c.save()
      c.globalAlpha = deep * (1 - abyssArt * 0.42) * (1 - otherArt * 0.65)
      for (let i = 0; i < (low ? 22 : 42); i++) {
        const jx = 313 + noise(i + 16) * 70
        const jy = 35 + noise(i + 2) * 14 + sin(i * 1.3 + t * 0.42) * 0.9
        if (jx < left - 2.5 || jx > right + 2.5) continue
        const rad = 0.18 + noise(i + 23) * 0.36
        jellyfish(jx, jy, rad, t, i * 2.1)
      }
      c.restore()
    }

    const age = s[16],
      delay = s[32]
    const echo = s[19] && age >= delay ? clamp(1 - (age - delay) * 1.7) : 0

    // Grounded seafloor contact shadows beneath swimming orcas
    if (art && !title) {
      contactShadow(px, py, 1, bottom)
      if (abs(s[21] - cx) < span / 2 + 5) contactShadow(s[21], s[22], 0.78, bottom)
    }

    // Companion orca (distinct falcate variant = 1)
    if (abs(s[21] - cx) < span / 2 + 5) {
      c.save()
      c.globalAlpha = 0.9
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
        1,
      )
      c.restore()
    }

    // Continuous fluke-tip vortex bubble ribbons when swimming/surging
    if (!title && !s[7] && speed > 2.2 && Math.random() < dt * speed * (low ? 2.5 : 5.5)) {
      const side = (Math.random() - 0.5) * 0.55
      const bx = px - 2.75 * s[4] * cos(s[5])
      const by = py - 2.75 * sin(s[5]) + sin(s[37]) * 0.32 + side * 0.45
      const life = 0.55 + Math.random() * 0.65
      drops.push({
        x: bx,
        y: by,
        vx: -vx * 0.14 + (Math.random() - 0.5) * 0.3,
        vy: -0.45 - Math.random() * 0.35,
        life,
        maxLife: life,
        size: 0.025 + Math.random() * 0.042,
        spray: false,
      })
    }

    // Render bubbles & sunlit breach spray droplets
    for (const d of drops) {
      d.life -= dt
      d.x += dt * d.vx
      d.y += dt * d.vy
      if (d.spray) {
        d.vy += dt * 14
      } else {
        d.vy -= dt * 1.9
        d.vx *= Math.exp(-dt * 2.1)
        d.x += sin(t * 6 + d.y * 5) * dt * 0.18
      }
      if (d.spray ? d.y > 0.1 : d.y < 0) d.life = 0
      if (d.life > 0) {
        const k = clamp(d.life / d.maxLife)
        const r = d.size * (0.45 + 0.55 * k)
        if (d.spray) {
          const spCol =
            coastArt > 0.3 ? `rgba(255,248,228,${0.82 * k})` : `rgba(220,252,250,${0.76 * k})`
          ellipse(d.x, d.y, r * 0.75, r * 1.85, spCol)
        } else {
          const rimCol =
            otherArt > 0.4 ? `rgba(255,232,188,${0.62 * k})` : `rgba(216,255,250,${0.66 * k})`
          ellipse(d.x, d.y, r, r, rimCol)
          ellipse(
            d.x - r * 0.18,
            d.y - r * 0.18,
            r * 0.55,
            r * 0.55,
            `rgba(28,118,142,${0.38 * k})`,
          )
        }
      }
    }
    drops = drops.filter((d) => d.life > 0).slice(low ? -180 : -460)

    if (s[509] > 0.02 && !s[7]) {
      c.save()
      for (let j = 0; j < (low ? 18 : 46); j++) {
        const a = (noise(j + 53) + t * 0.63) % 1
        const x = px - s[2] * a * 0.45 + noise(j) * 4 - 2
        c.globalAlpha = s[509] * (1 - a) * 0.64
        ellipse(x, floor(x) - a * (1 + noise(j + 10) * 3), 0.03 + a * 0.084, 0.035, '#e5daad')
      }
      c.restore()
    }
    // Principal hero orca (variant = 0)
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
      bank + 0.6 * sin(clamp(s[181] * 2) * PI),
      brake,
      other * 0.75 + (echo > 0.1 ? echo * 0.28 : 0),
      0,
    )

    // Volumetric layered acoustic echolocation wavefronts
    function ring(x: number, y: number, r: number, alpha: number, color: string, haloBand = false) {
      if (r < 0 || r > 90 || alpha <= 0) return
      c.save()
      c.globalAlpha = clamp(alpha)
      if (haloBand) {
        c.strokeStyle = color
        c.lineWidth = 0.42
        c.globalAlpha = clamp(alpha * 0.16)
        c.beginPath()
        c.arc(x, y, r, 0, PI * 2)
        c.stroke()
        c.globalAlpha = clamp(alpha * 0.9)
      }
      c.strokeStyle = color
      c.lineWidth = 0.045
      c.beginPath()
      c.arc(x, y, r, 0, PI * 2)
      c.stroke()
      c.restore()
    }
    ring(s[14], s[15], 33 * age, 0.86 - age * 0.84, '#a1fff4', true)
    if (echo) {
      ring(s[17], s[18], 33 * (age - delay), echo, '#fff4c7', true)
      if (s[19] === 1 || s[19] === 2) {
        for (let i = -20; i < 20; i++) {
          const ex = s[17] + i * 0.2
          const pts =
            s[19] === 1
              ? [ex, floor(ex), ex + 0.2, floor(ex + 0.2)]
              : [s[17], s[18] + i * 0.2, s[17], s[18] + i * 0.2 + 0.2]
          line(pts, `rgba(175,255,248,${echo * (1 - abs(i) / 20)})`, 0.11)
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      ring(s[33], s[34], (s[20] - i * 0.16) * 12, 0.85 - s[20] * 0.47, '#ffd9a2', i === 0)
      ring(s[40], s[41], (s[25] - i * 0.16) * 14, 0.92 - s[25] * 0.39, '#ffe1ae', i === 0)
    }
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

    // Air-breach glistening water ribbons dripping off the leaping hero
    if (s[7]) {
      for (let i = 0; i < 32; i++) {
        const k = (i * 0.071 + t * 1.32) % 1
        const rx = px + sin(3 * i) * (0.53 + k * 0.33) - vx * k * 0.12
        const ry = py + (0.6 + noise(i) * 2) * k + sin(i) * 0.6
        if (ry < 0) ellipse(rx, ry, 0.018, 0.028 + k * 0.032, '#eaffffc0')
      }
    }

    if (top < 1) crest(c, field, left, span, poolArt)
    // Soft foreground framing kelp silhouettes (depth parallax + gentle fade near protagonist)
    for (let i = Math.floor(left); i < right; i++) {
      if ((!art || i > 34) && i < 135 && noise(i + 2) > 0.72 && floor(i) - 5 < bottom) {
        c.globalAlpha = 0.16 + 0.84 * clamp((abs(px - i) - 1.5) / 2.2)
        kelp(i, floor(i) + 0.6, 1.4 + noise(i + 8) * 3.4, t, true, coastArt)
        c.globalAlpha = 1
      }
    }

    // Subtle filmic vignette & breath/danger warning
    c.setTransform(1, 0, 0, 1, 0, 0)
    const shade =
      s[6] < 0.2 || s[S.HitAge] < 0.65
        ? 'rgba(128,20,38,0.88)'
        : otherArt > 0.4
          ? 'rgba(10,12,24,0.46)'
          : art
            ? 'rgba(2,12,24,0.48)'
            : 'rgba(0,16,35,0.74)'
    if (mask.width !== w || mask.height !== H || edge !== shade) {
      mask.width = w
      mask.height = H
      edge = shade
      const ctx = mask.getContext('2d')!
      const g = ctx.createRadialGradient(
        w * 0.5,
        H * 0.46,
        H * 0.22,
        w * 0.5,
        H * 0.46,
        max(w, H) * 0.69,
      )
      g.addColorStop(0, '#00142800')
      g.addColorStop(1, shade)
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, H)
    }
    c.drawImage(mask, 0, 0)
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
