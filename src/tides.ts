// Parallax scenery on a 1200-wide stage. Only the two adjacent paintings
// survive a crossing. Keep sonar, collision silhouettes and the pod in front.
type C = CanvasRenderingContext2D
const { sin, cos, PI, abs, max, min, pow } = Math
const tau = 2 * PI
const sat = (n: number) => min(1, max(0, n))
const rnd = (i: number) => {
  const n = sin(i * 134.321 + 46.2) * 34231
  return n - Math.floor(n)
}
function path(c: C, d: string, ink: string | CanvasGradient, width = 0) {
  const p = new Path2D(d)
  if (width) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke(p)
  } else {
    c.fillStyle = ink
    c.fill(p)
  }
}
function aura(c: C, x: number, y: number, r: number, h: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, h)
  g.addColorStop(
    0.45,
    h.slice(0, 7) +
      Math.floor(parseInt(h.slice(7), 16) * 0.31)
        .toString(16)
        .padStart(2, '0'),
  )
  g.addColorStop(1, h.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function wash(c: C, a: string, b: string, h = 640) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  c.fillStyle = g
  c.fillRect(0, 0, 1440, h)
}
function disk(c: C, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
}
// Broken ridgelines and snow caught on one face. The crater is a separate
// exposed seam so the moving plume can start at the exact summit.
function ridge(c: C, volcano: boolean) {
  for (let k = 0; k < 3; k++) {
    const snow = volcano
      ? ['#b37c6877', '#94445477', '#ec693e80'][k]
      : ['#bbe8e994', '#a6cdddab', '#bde8f4d9'][k]
    c.beginPath()
    const heights: number[] = []
    for (let i = 0; i <= 1440; i++) {
      const u = i + k * 463
      const r =
        sin(u * 0.012) * 17 +
        sin(u * 0.031) * 8 +
        sin(u * 0.077) * 3 +
        sin(u * 0.23) * 1.3 +
        rnd(i) * 2
      const h =
        volcano && k === 2
          ? min(217, 68 + max(0, abs(i - 460) - 24) * 0.53 + r * 0.35)
          : 159 + 19 * k + r - 47 * max(0, 1 - abs(i - 1030 + k * 77) / 126)
      heights.push(h)
      c.lineTo(i, h)
    }
    c.lineTo(1440, 240)
    c.lineTo(0, 240)
    c.fillStyle = (volcano ? ['#744254', '#492c48', '#221931'] : ['#6088ac', '#345587', '#172f5b'])[
      k
    ]
    c.fill()
    for (let i = 0; i < 1440; i += 1 + Math.floor(rnd(i + 3) * 7)) {
      const a = heights[i],
        l = rnd(i + 8) * 0.77 + 0.23
      path(
        c,
        `M${i} ${a}l${-(15 + 34 * rnd(i * 7)) * l} ${(230 - a) * l}L${i + 3} ${heights[i + 3] ?? a}`,
        snow,
      )
    }
  }
}
function iris(c: C) {
  aura(c, 0, 0, 360, '#92dbc674')
  const g = c.createRadialGradient(0, 0, 27, 0, 0, 169)
  ;['#1d1926', '#e9843b', '#e2b467', '#377d80', '#091323'].forEach((q, i) =>
    g.addColorStop(i / 4, q),
  )
  disk(c, 0, 0, 176, g)
  for (let j = 0; j < 990; j++) {
    const a = j * 2.4,
      r = 45 + rnd(j) * 104
    c.rotate(a)
    path(c, `M${r} 0q-22 3 -38 -1T9 2`, j % 3 ? '#071f392e' : '#ffeda65a', rnd(j + 8) * 2.2)
    c.rotate(-a)
  }
  disk(c, 0, 0, 53, '#0d1120')
  disk(c, 0, 0, 45, '#040819')
  for (let j = 0; j < 34; j++) {
    c.rotate(tau / 34)
    path(c, 'M146 0Q193 6 282 86Q201 22 146 17', '#1231439a')
    path(c, 'M160 0Q196 10 249 60', '#a7cbad61', 1)
  }
}
function vault(c: C, cell: boolean) {
  wash(c, cell ? '#3517479c' : '#17637254', cell ? '#120720aa' : '#361f478a')
  const gold = cell ? '#ffac72' : '#ffe4aa'
  const x = cell ? 976 : 465
  aura(c, x, 204, 514, gold + '69')
  c.save()
  c.translate(x, 204)
  for (let n = 0; n < 6; n++) {
    const r = 32 + n * n * 14
    c.rotate(n * 0.23)
    for (let i = 0; i < 24; i++) {
      c.rotate(tau / 24)
      path(
        c,
        `M0 ${r}q${r * 0.21} ${r * 0.18} 0 ${r * 0.53}q${-r * 0.21} ${-r * 0.35} 0 ${-r * 0.53}`,
        gold + '66',
        1.25,
      )
      disk(c, 0, r * 1.4, 1 + n * 0.5, gold + 'a9')
    }
  }
  c.restore()
  for (let i = 0; i < 17; i++) {
    const u = (i - 8) / 8,
      X = 720 + u * 650,
      H = 93 + u * u * 375
    c.save()
    c.translate(X, 680)
    c.scale(0.25 + u * u, 0.3 + u * u)
    path(
      c,
      `M-62 0V-${H}Q0 -${H + 194} 62 -${H}V0H45V-${H}Q0 -${H + 135} -45 -${H}V0Z`,
      '#100e2c95',
    )
    path(c, `M-50 0V-${H}Q0 -${H + 155} 50 -${H}V0`, gold + 'ba', 1.6)
    c.restore()
  }
}
function cached(key: string) {
  const tile = document.createElement('canvas')
  tile.width = 1440
  tile.height = key === 'eye' ? 720 : key.endsWith('Sky') ? 240 : 640
  const c = tile.getContext('2d')!
  if (key === 'eye') {
    c.translate(720, 360)
    iris(c)
  } else if (key === 'polarSky' || key === 'ashSky') ridge(c, key === 'ashSky')
  else if (key === 'glass' || key === 'bay') vault(c, key === 'glass')
  else if (key === 'stormSky') {
    wash(c, '#211c37d4', '#61829842', 240)
    for (let i = 0; i < 120; i++)
      aura(c, rnd(i) * 1440, rnd(i + 77) * 128 - 28, 46 + 74 * rnd(i + 3), '#0e142f72')
    path(c, 'M238 240L285 218 345 170 370 182 398 178 448 221 600 240', '#141c2f')
    path(c, 'M351 178L360 101H370L383 180Z', '#f0dcc87a')
    path(c, 'M365 102L366 181H383L370 102M354 104H377L377 99H354M354 86L365 74 377 86', '#19172c')
    aura(c, 365, 94, 34, '#ffe7b3f8')
  } else if (key === 'polar') {
    wash(c, '#0aaacc18', '#001d5378')
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 130; i++) {
        const x = 13 * i + 14 * rnd(i * 11),
          y = 336 + 102 * j + 74 * sin(i * 0.18 + j) + rnd(i + j) * 72
        path(c, `M${x} ${y}l26 -17 85 485h-160`, ['#3167a35e', '#13407e6c', '#081d47ad'][j])
        path(c, `M${x} ${y}l26 -17 -35 174`, '#93f6ff38')
      }
  } else if (key === 'vents') {
    for (let k = 0; k < 17; k++) {
      const x = k * 97,
        y = 330 + rnd(k + 27) * 214
      aura(c, x, y, 136, '#ff511d87')
      for (let j = 0; j < 24; j++) {
        c.save()
        c.translate(x + 72 * rnd(j + k) - 36, y + 94 * rnd(j * k))
        const h = 44 * rnd(j)
        path(c, `M-28 410L-14 ${h + 15} -7 ${h} 9 ${h + 2} 32 392`, '#180e23')
        path(c, `M-13 285L-7 ${h} 9 ${h + 2} 0 ${h + 8}`, '#ff7a42a6')
        c.restore()
      }
    }
  } else if (key === 'fall') {
    wash(c, '#0b3f5533', '#050d27ab')
    aura(c, 870, 157, 420, '#70edf979')
    for (let i = 0; i < 66; i++) {
      const x = 1490 - i * 24,
        y = 561 + 105 * sin(i * 0.09),
        r = 12 + 49 * sin((i / 66) * PI)
      c.save()
      c.translate(x, y)
      c.rotate(-0.13 * cos(i * 0.09))
      c.scale(r, r)
      disk(c, 0, 0, 0.64, '#152940')
      disk(c, -0.1, -0.18, 0.51, '#84b6ba80')
      if (i < 36) path(c, 'M0 0C-1 -3 -1 -4 1 -6Q-1 -4 .28 0', '#b6e6dc59')
      c.restore()
    }
  } else if (key === 'hollow' || key === 'gate' || key === 'tide') {
    const gold = key === 'gate',
      color = gold ? '#ffe1a4' : key === 'tide' ? '#ff95c4' : '#80f5ff'
    aura(c, 920, 320, 490, color + '52')
    for (let j = 0; j < 62; j++) {
      const r = 85 + j * 7
      c.save()
      c.translate(920, 307)
      c.rotate(j * 0.029)
      c.beginPath()
      c.ellipse(0, 0, r, r * 0.55, 0, -0.3, 3.85)
      c.strokeStyle = color + (j % 5 ? '30' : '86')
      c.lineWidth = j % 5 ? 0.9 : 2.4
      c.stroke()
      disk(c, r * cos(-0.3), r * 0.55 * sin(-0.3), 2 + j * 0.041, color + 'b3')
      c.restore()
    }
  }
  return tile
}
const tiles = new Map<string, HTMLCanvasElement>()
function painting(key: string) {
  if (!tiles.has(key)) {
    if (tiles.size >= 4) tiles.delete(tiles.keys().next().value!)
    tiles.set(key, cached(key))
  }
  return tiles.get(key)!
}
const band = (x: number, a: number, b: number, d = 16) => sat((x - a) / d) * sat((b - x) / d)
export function weather(
  c: C,
  w: number,
  h: number,
  x: number,
  t: number,
  v: Float64Array,
  stage: number,
) {
  if (h < 2) return
  const storm = band(x, 107, 250),
    ice = band(x, 677, 815),
    ash = band(x, 935, 1110)
  if (!(storm + ice + ash)) return
  c.save()
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  c.translate(0, h)
  // Keep the moon and cliffs rigid when the camera follows a breach.
  c.scale(w / 1200, w / 1200)
  c.translate(0, -240)
  c.globalAlpha = storm + ice + ash
  const slide = -110 - 80 * sin(x * 0.026)
  if (ice) {
    const X = 1030 + slide
    aura(c, X, 99, 165, '#bfffff8a')
    disk(c, X, 99, 47, '#ecfffedb')
    for (let j = 0; j < 110; j++)
      disk(c, 1200 * rnd(j), 155 * rnd(j + 6), 1.2 * rnd(j + 32), '#f4ffffbc')
    for (let j = 0; j < 130; j++) {
      const X = j * 10,
        y = 79 + 43 * sin(j * 0.056 + t * 0.24) + 15 * sin(j * 0.17 + t * 0.4)
      const g = c.createLinearGradient(X, y - 127, X, y + 16)
      g.addColorStop(0, '#7e57ff00')
      g.addColorStop(0.68, stage === 11 ? '#dd85ff50' : '#28fbb450')
      g.addColorStop(1, '#8fffed00')
      c.fillStyle = g
      c.fillRect(X, y - 127, 11, 146)
    }
  }
  c.drawImage(painting(storm ? 'stormSky' : ash ? 'ashSky' : 'polarSky'), slide, 0)
  if (storm) {
    c.translate(slide + 365, 94)
    const a = 0.5 + 0.49 * sin(t * 0.92)
    c.save()
    c.rotate(0.08 + 0.1 * sin(t * 0.74))
    c.scale(0.24 + a, 0.65)
    const g = c.createLinearGradient(0, 0, 900, 0)
    g.addColorStop(0, '#fff6c9ca')
    g.addColorStop(1, '#ffe2ae00')
    path(c, 'M0 0L910 -46V115Z', g)
    c.restore()
    aura(c, 0, 0, 75, '#ffe6a493')
    disk(c, 0, 0, 6, '#fff5cf')
    c.globalAlpha *= v[1480]
    aura(c, 525, -30, 385, '#adcaffbf')
    path(
      c,
      'M507 -164L456 -62 488 -70 437 5 466 -5 371 142 489 -19 457 -12 505 -84 478 -80Z',
      '#e4fbff',
    )
  } else if (ash) {
    c.translate(460 + slide, 68)
    aura(c, 0, 0, 115, '#ff511dce')
    for (let j = 0; j < 55; j++) {
      const u = (rnd(j) + t * 0.21) % 1
      disk(c, (rnd(j + 8) - 0.5) * 220 * u, 217 * u * u - 239 * u, 1.5 * (1 - u), '#ffe499')
    }
  }
  c.restore()
}
function wing(c: C, v: Float64Array, i: number, dead: boolean) {
  const beat = v[i + 2],
    tip = v[i + 3],
    shine = v[i + 4]
  const skin = c.createLinearGradient(0, -55, 0, 69)
  skin.addColorStop(0, dead ? '#ffe5ac' : '#93edff')
  skin.addColorStop(0.52, dead ? '#9b6381' : '#103850')
  skin.addColorStop(1, dead ? '#ffe3ac' : '#589aaa')
  path(c, `M-31 2Q-98 ${beat * 19} -164 ${tip * 27}`, dead ? '#ffdfad' : '#113444', 1.6)
  for (const side of [-1, 1]) {
    const h = side * 23 + beat * 36,
      f = side * 24 + tip * 62
    const d = `M42 0 Q28 ${h} -57 ${f} Q-22 ${h * 0.39} -36 2 Q5 13 42 0Z`
    path(c, d, skin)
    path(c, d, dead ? '#ffefc3b2' : '#bffeff9c', 1.4)
    if (side < 0) path(c, 'M-44 2Q-11 -12 28 -6L39 -11 37 -4Q53 -1 37 4L43 9 29 6Q8 12 -44 2', skin)
  }
  disk(c, 30, -3, 2, '#ffefa2')
  if (shine) {
    c.globalAlpha *= shine
    aura(c, 2, 0, 84, '#fff3c6ee')
  }
}
export function currents(
  c: C,
  v: Float64Array,
  s: Float64Array,
  x: number,
  w: number,
  H: number,
  surf: number,
  low: boolean,
) {
  const t = s[8],
    Y = max(0, surf),
    h = H - Y
  if (h <= 0) return
  c.save()
  c.translate(0, Y)
  c.scale(w / 1200, h / 640)
  const storm = band(x, 105, 250),
    fall = band(x, 228, 330),
    hollow = band(x, 318, 465),
    ancient = band(x, 428, 570),
    shoal = band(x, 511, 676),
    gate = band(x, 590, 690),
    polar = band(x, 670, 826),
    vents = band(x, 942, 1105),
    mountain = band(x, 1228, 1407),
    bay = band(x, 1388, 1521),
    tide = band(x, 1496, 1688),
    glass = band(x, 1654, 1826),
    passage = band(x, 1800, 1910)
  const slide = -120 - 100 * sin(x * 0.021)
  for (const [key, a] of Object.entries({ fall, hollow, gate, polar, vents, bay, tide, glass })) {
    if (!a) continue
    c.globalAlpha = a * (key === 'glass' ? 0.76 : key === 'fall' ? 0.46 : 0.85)
    c.drawImage(painting(key), slide, 0)
  }
  if (storm) {
    c.globalAlpha = storm * (0.19 + 0.46 * v[1480])
    aura(c, 610, 0, 706, '#beeafeae')
    for (let j = 0; j < 9; j++) {
      const u = 320 + j * 33 + 54 * sin(t * 0.65 + j)
      path(c, `M${u} 0l-230 690h42L${u + 15} 0`, '#b9edff37')
    }
  }
  if (mountain) {
    // The eye opens to a ping. Both lids clip the entire iris and glints.
    const breath = v[1482],
      response = v[1481]
    c.save()
    c.translate(872 + slide * 0.65 + 75 * sin(x * 0.035), 248 + 26 * breath)
    c.rotate(-0.19)
    c.globalAlpha = mountain * 0.9
    aura(c, 0, 0, 565, '#146975ac')
    const spread = 99 + 52 * breath + 184 * response
    for (const side of [-1, 1]) {
      c.save()
      c.scale(1, side)
      for (let j = 16; j >= 0; j--) {
        const r = spread + j * 17
        path(
          c,
          `M-575 46Q-395 -2 -255 -25Q-35 ${-r} 268 0Q410 22 694 -98`,
          j % 2 ? '#12233f91' : '#61c6bd42',
          j % 2 ? 11 : 2,
        )
      }
      c.restore()
    }
    const lid = new Path2D(`M-270 0 Q-21 ${-spread} 274 0 Q10 ${spread} -270 0`)
    c.fillStyle = '#081528'
    c.fill(lid)
    c.clip(lid)
    c.drawImage(painting('eye'), -720 + sin(x * 0.06) * 56, -360 + v[1485] * 26)
    c.globalAlpha *= 0.55 + 0.42 * response
    aura(c, -44, -64, 102, '#a2ffefa8')
    disk(c, -49, -49, 13, '#fff8da')
    disk(c, -72, -32, 5, '#fff8da')
    c.restore()
  }
  if (ancient + shoal + gate + bay + tide + passage) {
    const dead = x > 1300
    for (let j = low ? 7 : 15; j >= 0; j--) {
      const i = 1486 + 6 * j
      if (v[i] < -0.09 || v[i] > 1.18) continue
      c.save()
      c.translate(v[i] * 1200, v[i + 1] * 640)
      c.rotate(v[i + 5] - (dead ? 0.32 : 0.05))
      const z = (dead ? 1.45 : 2.1) / (1 + j * 0.34)
      c.scale(z, z)
      c.globalAlpha =
        max(ancient * 0.53, shoal, gate, bay, tide, passage) *
        (0.24 + 0.48 / (1 + j * 0.4) + 0.2 * v[i + 4])
      wing(c, v, i, dead)
      c.restore()
    }
  }
  if (polar || fall || vents || hollow || glass || bay || x < 37 || band(x, 791, 861)) {
    const warm = vents + glass + bay + band(x, 791, 861)
    const pool = sat((37 - x) / 15)
    c.globalAlpha = max(warm, polar, fall, hollow, pool) * (0.17 + 0.16 * v[1482] + 0.23 * v[1481])
    const key = warm ? '#ffae55' : pool ? '#b5fafd' : '#9effff'
    const center = pool ? 300 : polar ? 646 : glass ? 820 : 720 + slide
    aura(c, center, 0, 561, key + 'ad')
    for (let j = 0; j < (low ? 6 : 14); j++) {
      const u = center + 124 * sin(j * 6.92 + t * 0.19)
      path(c, `M${u} 0l${(u - center) * 2 - 194} 670h${32 + rnd(j) * 57}L${u + 13} 0`, key + '35')
    }
    if (vents || polar || fall || hollow) {
      for (let j = 0; j < (low ? 52 : 126); j++) {
        const u = (rnd(j) + t * (0.033 + 0.09 * rnd(j + 7))) % 1
        const X = vents
          ? 93 + 196 * (j % 6) + 49 * sin(j + u * 4)
          : 1200 * rnd(j * 8) + 31 * sin(u * 4 + j)
        c.globalAlpha = max(vents, polar, fall, hollow) * sin(PI * u) * (0.23 + 0.68 * rnd(j + 8))
        disk(c, X, 640 * (fall ? u : 1 - u), 0.7 + rnd(3 * j) * 2.8, key)
      }
    }
  }
  // The paired wake rises out of the ice and crosses the family's path.
  const home = band(x, 794, 858)
  if (home) {
    c.save()
    c.globalAlpha = home * 0.62
    for (let i = 0; i < 3; i++) {
      const X = 860 - 236 * i + sin(t * 0.42 + i) * 84
      const y = 375 + 94 * sin(t * 0.68 + i)
      c.save()
      c.translate(X, y)
      c.rotate(-0.25 + 0.32 * cos(t * 0.68 + i))
      c.scale(1 - i * 0.16, 1 - i * 0.16)
      path(
        c,
        'M-206 16L-181 7Q-122 12 -52 -16Q-23 -29 -39 -62Q-15 -64 6 -27Q72 -44 108 3Q96 33 22 28Q-32 35 -83 15L-175 14 -202 34Z',
        '#0d3342',
      )
      path(c, 'M-76 15Q-12 19 27 11Q69 29 108 4Q67 39 8 30L-38 68 -21 26Z', '#87c9c4')
      path(c, 'M31 -8Q60 -22 75 -13Q58 2 31 -8', '#a9e4cf')
      c.restore()
    }
    c.restore()
  }
  if (glass) {
    c.globalAlpha = glass * v[1484] * 0.57
    aura(c, 976 + slide, 204, 530, '#ff534caf')
  }
  c.restore()
}
