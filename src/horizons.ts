// Scenic depth beyond the playable plane. A single strip travels more slowly
// than the collision geometry. Keep the centre open for pursuit and sonar.
type C = CanvasRenderingContext2D
const { sin, cos, PI, min, max, abs } = Math
const sat = (x: number) => min(1, max(0, x))
const rand = (i: number) => {
  const f = sin(i * 31.91) * 43549
  return f - Math.floor(f)
}
function glow(c: C, x: number, y: number, r: number, h: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, h)
  g.addColorStop(1, h.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function shape(c: C, d: string, fill: string, stroke?: string, width = 1) {
  const p = new Path2D(d)
  c.fillStyle = fill
  c.fill(p)
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
}
function wash(c: C, a: string, b: string) {
  const g = c.createLinearGradient(0, 0, 0, 600)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  c.fillStyle = g
  c.fillRect(0, 0, 1440, 600)
}
function ribs(c: C, x: number, y: number, n: number, hue: string) {
  c.save()
  c.translate(x, y)
  for (let j = 0; j < n; j++) {
    const u = j / n
    c.save()
    c.translate(j * 48, 30 * sin(u * 6))
    c.rotate(0.12 * cos(j * 0.37))
    c.scale(0.45 + sin(PI * u), 0.42 + sin(PI * u))
    shape(c, 'M-20 100 Q-105 -110 38 -233 Q-77 -104 10 100Z', hue, '#dbfcc440', 1.6)
    c.restore()
  }
  c.restore()
}
function column(c: C, x: number, y: number, i: number, ink: string, edge: string) {
  c.save()
  c.translate(x, y)
  c.scale(0.5 + rand(i) * 1.2, 1)
  shape(c, 'M-55 600 L-32 133 -19 121 -12 16 -3 0 11 7 21 132 38 167 60 600Z', ink)
  shape(c, 'M-12 16 L-3 0 1 238 -9 110Z', edge)
  c.restore()
}
function horizon(kind: string) {
  const tile = document.createElement('canvas')
  tile.width = 1440
  tile.height = 600
  const c = tile.getContext('2d')!
  if (kind === 'iron') {
    wash(c, '#39445333', '#081523ce')
    // The list of the hull continues in the rigging beyond the hold.
    c.translate(0, 119)
    c.rotate(-0.16)
    for (let i = 0; i < 4; i++) {
      const x = 186 + i * 365
      shape(c, `M${x} 530v-416h6l10 416Z`, '#09203191')
      shape(c, `M${x - 160} 231h298l-128 7Z`, '#09203188')
      shape(
        c,
        `M${x} 117q190 291 365 0M${x} 119l-190 364M${x} 119l211 360`,
        'transparent',
        '#0a2635aa',
        2,
      )
      glow(c, x, 116, 42, '#ff9f4f9a')
      c.fillStyle = '#ffce88'
      c.fillRect(x - 2, 112, 5, 7)
    }
  } else if (kind === 'bone' || kind === 'voices') {
    const dark = kind === 'voices'
    wash(c, dark ? '#25225275' : '#0459851c', dark ? '#060822b0' : '#011329c9')
    glow(c, 560, 418, 490, dark ? '#236fb077' : '#39949475')
    ribs(c, 15, 548, 13, dark ? '#659cba56' : '#afb99642')
    ribs(c, 970, 608, 11, '#aad9d942')
    if (dark)
      for (let i = 0; i < 93; i++) {
        const x = rand(i) * 1440,
          y = rand(i + 70) * 400
        glow(c, x, y, 2 + rand(i + 11) * 11, '#9ceeffa1')
      }
  } else if (kind === 'shoal' || kind === 'gate') {
    wash(
      c,
      kind === 'gate' ? '#5a2e650d' : '#47143808',
      kind === 'gate' ? '#2d184b7f' : '#50305160',
    )
    for (let j = 0; j < 3; j++) {
      c.save()
      c.translate(156 + j * 570, 531 - j * 34)
      c.rotate(-1.96)
      for (let i = 0; i < 13; i++) {
        c.rotate(0.23)
        shape(c, 'M0 0 Q108 -49 368 -6 Q176 -32 0 6Z', '#ffda8b29', '#fff1c644')
      }
      glow(c, 0, 0, 198, '#ffd77b68')
      c.restore()
    }
  } else if (kind === 'ice') {
    wash(c, '#c5ffff30', '#022c6966')
    for (let j = 0; j < 42; j++) {
      c.save()
      c.translate(j * 37, -5)
      c.scale(0.7 + rand(j), 0.36 + rand(j + 6))
      shape(c, 'M-71 0L-21 123 17 163 29 74 57 0Z', '#97ecff29', '#c2ffff32')
      shape(c, 'M-24 0L17 163 29 74Z', '#18488634')
      c.restore()
    }
  } else if (kind === 'ash') {
    wash(c, '#26344188', '#190e26da')
    for (let j = 0; j < 22; j++) {
      const x = j * 69,
        y = 297 + rand(j) * 251
      column(c, x, y, j, '#100e20a6', '#eb805649')
      glow(c, x, y, 84, '#ff672184')
      for (let i = 0; i < 20; i++)
        glow(c, x + i * 3 + 20 * sin(i * 0.4 + j), y - 12 * i, 20 + i * 4, '#2012254d')
    }
  } else if (kind === 'mountain') {
    wash(c, '#13405140', '#17133583')
    for (let j = 0; j < 5; j++) {
      c.save()
      c.translate(0, j * 36)
      shape(c, 'M0 295Q323 400 772 240T1440 182V600H0Z', '#151c3260', '#ffc88455', 3)
      c.restore()
    }
    for (let i = 0; i < 56; i++)
      column(
        c,
        i * 27 + rand(i + 33) * 15,
        318 + 75 * sin(i * 0.13) - rand(i) * 135,
        i,
        '#1029358c',
        '#e6c28040',
      )
  } else if (kind === 'mirror' || kind === 'glass') {
    const cell = kind === 'glass'
    wash(c, cell ? '#5c1e6791' : '#ffe39715', cell ? '#180935cc' : '#241f3c6b')
    // The gallery of the pen reappears in impossible perspective.
    for (let i = -5; i <= 5; i++) {
      const x = 720 + 10 * i * i * i + 43 * i
      c.save()
      c.translate(x, 0)
      c.scale(0.28 + 0.18 * abs(i), 1)
      shape(c, 'M-8 600V0H218V600H205V325C205 67 8 67 8 325V600Z', '#15183255', '#ffd3a858', 2)
      glow(c, 5, 99, 78, '#ffc58574')
      c.restore()
    }
  } else if (kind === 'tide' || kind === 'passage') {
    wash(c, kind === 'tide' ? '#28183c6b' : '#3e2c657a', '#090d2e90')
    for (let i = 0; i < 52; i++) {
      c.save()
      c.translate(0, i * 4)
      shape(
        c,
        'M-10 67C316 10 630 371 997 133T1520 194',
        'transparent',
        i % 5 ? '#9cdeff16' : '#ffe4ad39',
        1.6,
      )
      c.restore()
    }
    glow(c, 1034, 120, 384, kind === 'tide' ? '#f36c6163' : '#ffcd8375')
  } else {
    wash(c, '#fff5bb16', '#11395257')
    // A far wall of giant kelp with light breaking through the channel.
    for (let i = 0; i < 62; i++) {
      const x = rand(i) * 1440
      const h = rand(i + 42) * 315 + abs(x - 720) * 0.33
      shape(c, `M${x} 607q-51 -73 4 ${-h}q-39 ${h * 0.78} 13 ${h}`, '#13363645')
    }
  }
  return tile
}
const regions: [number, number, string][] = [
  [107, 244, 'iron'],
  [244, 317, 'bone'],
  [528, 612, 'shoal'],
  [612, 691, 'gate'],
  [691, 803, 'ice'],
  [803, 960, 'pod'],
  [960, 1090, 'ash'],
  [1090, 1234, 'voices'],
  [1234, 1392, 'mountain'],
  [1392, 1510, 'mirror'],
  [1510, 1670, 'tide'],
  [1670, 1810, 'glass'],
  [1810, 1915, 'passage'],
  [1915, 2100, 'shore'],
]
const cache = new Map<string, HTMLCanvasElement>()
export function depths(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  surf: number,
  t: number,
  s: Float64Array,
) {
  for (const [a, b, k] of regions) {
    const alpha = sat((x - a + 12) / 24) * sat((b + 12 - x) / 24)
    if (!alpha) continue
    if (!cache.has(k)) {
      if (cache.size >= 3) cache.delete(cache.keys().next().value!)
      cache.set(k, horizon(k))
    }
    c.save()
    c.globalAlpha = alpha
    const Y = max(surf, 0),
      H = h - Y
    c.translate(-w * (0.06 + 0.28 * sat((x - a) / (b - a))), Y - H * 0.14 * sat(y / 95))
    c.scale((w * 1.4) / 1440, (H * 1.16) / 600)
    c.drawImage(cache.get(k)!, 0, 0)
    if (k === 'voices' || k === 'passage' || k === 'tide' || k === 'pod') {
      // A distant procession. Calls bring out the pale seams for one breath.
      const ghost = k !== 'pod'
      for (let i = 0; i < 9; i++) {
        const u = (rand(i + 5) + t * 0.009 * (1 + i * 0.05)) % 1
        c.save()
        c.translate(u * 1820 - 175, 65 + rand(i + 14) * 302 + 22 * sin(i + t * 0.53))
        c.rotate(0.09 * sin(i + t * 0.6) - (k === 'passage' ? 0.4 : 0.04))
        const size = 0.28 + rand(i + 90) * 0.84
        c.scale(size, size)
        c.globalAlpha = alpha * (0.15 + 0.23 * size + (ghost ? 0.26 * sat(1 - s[20]) : 0))
        const skin = ghost ? '#85e7f6' : '#042138'
        shape(
          c,
          'M-100 1Q-62 -2 -24 -14L-30 -23Q-17 -22 -12 -15C29 -27 87 -14 89 -3Q89 13 54 16Q9 23 -48 8Z',
          skin,
        )
        shape(c, 'M16 5Q-10 36 -52 39Q-16 28 -7 8Z', skin)
        c.globalAlpha *= 0.56
        shape(c, 'M17 13Q65 9 88 -4Q86 16 17 13', '#c9f3ec')
        for (let j = 0; j < 4; j++)
          shape(c, `M${20 + j * 5} 14q42 -1 58 -14`, 'transparent', '#386279', 1)
        c.translate(-90, 1)
        c.rotate(0.27 * sin(i + t * 1.3))
        c.scale(1, sin(i + t * 1.3))
        shape(c, 'M4 0Q4 -16 -23 -32L-16 0 -24 32Q0 21 4 0', skin)
        c.restore()
      }
    }
    if (k === 'ash' || k === 'mountain' || k === 'bone') {
      for (let i = 0; i < 80; i++) {
        const f = (rand(i) + t * 0.061) % 1
        c.globalAlpha = alpha * sin(PI * f) * 0.74
        c.fillStyle = k === 'bone' ? '#b8fff2' : '#ffba67'
        c.fillRect(rand(i + 120) * 1440 + 15 * sin(i + f * 9), 570 - f * 420, 2, 2 + rand(i) * 4)
      }
    }
    c.restore()
  }
}

export function skyline(c: C, x: number, w: number, h: number, t: number) {
  if (h < 1) return
  const ice = sat((x - 673) / 30) * sat((821 - x) / 29),
    ash = sat((x - 923) / 55) * sat((1111 - x) / 38),
    dawn = sat((x - 1889) / 40)
  const birds = sat((x - 799) / 34) * sat((977 - x) / 45)
  if (!ice && !ash && !dawn && !birds) return
  c.save()
  c.scale(w / 1000, h / 220)
  c.globalAlpha = max(ice, ash, dawn)
  if (ice) {
    washSky('#05142fdc', '#6dbfd4cb')
    for (let i = 0; i < 162; i++) {
      const X = i * 6.4,
        y = 80 + 26 * sin(i * 0.062 + t * 0.24) + 9 * sin(i * 0.17 + t * 0.33)
      const g = c.createLinearGradient(0, y - 132, 0, y + 12)
      g.addColorStop(0, '#656aff00')
      g.addColorStop(0.84, '#50faba41')
      g.addColorStop(1, '#61ffd000')
      c.fillStyle = g
      c.fillRect(X, y - 132, 7, 145)
    }
    for (let i = 0; i < 54; i++) {
      const X = i * 20,
        Y = 158 + rand(i) * 54
      shape(c, `M${X - 67} 220L${X} ${Y}l19 5 55 68Z`, '#b4dbeadb')
      shape(c, `M${X} ${Y}l19 5 55 68h-57Z`, '#4175a397')
    }
  } else if (ash) {
    washSky('#19182feb', '#ea754382')
    shape(c, 'M0 220L182 170 232 153 314 68 349 67 433 155 662 220Z', '#291e30')
    shape(c, 'M314 68L340 72 364 111 338 83 345 139 323 87 272 116Z', '#f87d45a6')
    glow(c, 332, 68, 105, '#ff743cce')
    for (let i = 0; i < 24; i++)
      glow(c, 332 + i * 11 + 8 * sin(t + i * 0.4), 60 - i * 6, 28 + i * 4, '#21192be3')
  } else if (dawn) {
    washSky('#d17ab555', '#fff6a35a')
    glow(c, 683, 158, 185, '#fffddbce')
  }
  if (birds || dawn) {
    c.globalAlpha = max(birds, dawn) * 0.7
    for (let j = 0; j < 18; j++) {
      const X = ((t * 18 + rand(j) * 1200) % 1200) - 100,
        Y = 61 + rand(44 + j) * 86
      const f = sin(t * 3 + j) * 5
      shape(c, `M${X - 8} ${Y + f}q5 -2 8 ${-f}q3 ${f - 2} 8 ${f}`, 'transparent', '#1b2439', 1.5)
    }
  }
  c.restore()
  function washSky(a: string, b: string) {
    const g = c.createLinearGradient(0, 0, 0, 220)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    c.fillStyle = g
    c.fillRect(0, 0, 1000, 220)
  }
}
