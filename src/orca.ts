// Anatomy in centimetres, with the shoulder just forward of the pivot.
// A longitudinal bend moves the caudal peduncle. Flukes pitch independently.
type C = CanvasRenderingContext2D
export function orca(
  c: C,
  x: number,
  y: number,
  scale: number,
  face: number,
  pitch: number,
  phase: number,
  effort: number,
  bank: number,
  brake: number,
  light: number,
) {
  c.save()
  c.translate(x, y)
  c.rotate(pitch * Math.sign(face || 1))
  const broad = Math.abs(face),
    side = Math.sign(face || 1)
  c.scale((side * scale) / 100, scale / 100)
  const grad = (a: number, b: number, d: number, e: number, ...colors: string[]) => {
    const g = c.createLinearGradient(a, b, d, e)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function fill(color: string | CanvasGradient, path: string) {
    c.fillStyle = color
    c.fill(new Path2D(path))
  }
  const sin = Math.sin
  const beat = 0.13 + 0.87 * effort
  const bend = sin(phase - 0.7) * 17 * beat + bank * 12
  const tail = sin(phase - 1.55) * 69 * beat + bank * 40
  const root = tail * 0.6 + bend
  const flank = bank * 9 + sin(phase) * 2.5
  const skin = grad(
    0,
    -85,
    0,
    83,
    '#80d9de',
    '#28556f',
    '#122e48',
    '#08182c',
    '#040f20',
    '#07172b',
    '#12334a',
    '#4c8797',
  )
  const ivory = grad(0, 3, 0, 90, '#fffef0', '#c2ece5', '#79b8c9', '#457e9a')
  const flipper = grad(0, 26, 0, 148, '#0c2237', '#020c1d', '#081e35', '#23526c')
  c.save()
  c.scale(0.29 + 0.71 * broad, 1)
  // Far pectoral
  c.save()
  c.translate(130, 33)
  c.rotate(-0.4 + brake * 0.7 - bank * 0.45)
  fill('#16344b', 'M0 0 Q41 23 20 89 Q6 112 -34 90 Q-60 63 -33 5Z')
  c.restore()
  // Flukes seen slightly from below.
  c.save()
  c.translate(-260, tail)
  c.rotate(-0.48 * beat * sin(phase - 0.45) - 0.13 * bank)
  fill(
    grad(-20, -48, 0, 20, '#7295a7', '#17344a', '#0a1e31'),
    'M24 -6 Q-5 -35 -93 -43 Q-104 -42 -93 -37 Q-61 -21 -47 3 L0 9 Z',
  )
  fill(
    grad(-20, -15, -32, 51, '#4a7e90', '#0c243b', '#020f21', '#326880'),
    'M21 -7 C-20 -16 -85 9 -117 37 Q-120 44 -106 41 Q-43 27 -24 30 Q-6 29 21 7 Z',
  )
  c.restore()
  // Dorsal fin with a swept, rounded tip and concave trailing edge.
  fill(
    grad(-61, -185, -3, -63, '#45758a', '#0a2035', '#061326', '#153650'),
    'M-104 -48 C-60 -63 -68 -132 -86 -174 Q-90 -186 -78 -181 C-34 -165 -8 -86 40 -74 L58 -46Z',
  )
  fill('#92d3d88a', 'M-84 -182 Q-36 -169 4 -99 Q-48 -168 -84 -177Z')
  const body = new Path2D(`M-274 ${tail - 8}
   C-211 ${root - 18} -160 ${bend - 33} -95 ${bend * 0.36 - 57}
   C-24 -84 68 -92 150 -74 C193 -65 226 -52 246 -25
   Q259 -12 259 -3 Q274 4 267 15 Q266 28 236 37
   C171 63 94 90 16 77 C-40 70 -84 ${bend * 0.4 + 48} -141 ${bend + 35}
   C-194 ${root + 18} -242 ${tail + 9} -274 ${tail + 8} Z`)
  c.fillStyle = skin
  c.fill(body)
  if (light > 0) {
    c.strokeStyle = 'rgba(162,255,243,' + light + ')'
    c.lineWidth = 3
    c.stroke(body)
  }
  c.save()
  c.clip(body)
  c.translate(0, flank)
  // Saddle, flank blaze, throat and eye patch.
  fill(
    grad(-128, -68, -103, -14, '#94bbc8', '#668b9c', '#274458'),
    `M-159 ${bend - 39} Q-121 -76 -25 -75 Q-114 -57 -116 ${bend - 18} Q-117 -39 -159 ${bend - 39}`,
  )
  fill(
    ivory,
    `M-222 ${root + 22} Q-148 ${bend + 33} -108 ${bend + 23}
    Q-74 9 -47 10 Q-29 12 -40 20 Q-82 42 -56 49
    Q-17 62 55 52 C120 39 155 50 190 22 Q205 12 219 15
    Q245 21 277 8 L279 104 L-195 101Z`,
  )
  fill(
    grad(138, -44, 153, 0, '#fcfff2', '#dcf9ee', '#96c9d4'),
    'M111 -31 C119 -52 163 -34 179 -19 Q191 -5 166 -7 C143 -9 106 -13 111 -31',
  )
  fill('#030f1d', 'M194 8 Q213 15 235 13 Q262 14 272 6 Q263 25 194 8')
  fill('#051120', 'M180 0 Q191 -7 201 0 Q191 9 180 0')
  fill('#7398a4', 'M185 0 Q190 -5 196 0 Q191 5 185 0')
  c.fillStyle = '#010919'
  c.beginPath()
  c.arc(191, 0, 3.7, 0, 7)
  c.fill()
  c.fillStyle = 'white'
  c.beginPath()
  c.arc(192, -1.5, 1.35, 0, 7)
  c.fill()
  c.restore()
  c.save()
  c.clip(body)
  fill(
    grad(0, -81, 0, -34, '#c7fff6ac', '#80c6e435', '#65a4b800'),
    'M-173 -85 L256 -97 L253 -8 Q176 -77 82 -59 Q-10 -72 -173 -24Z',
  )
  fill('#bffbf67d', 'M-13 -75 Q117 -97 223 -45 Q142 -81 74 -76Z')
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = '#94deed38'
    c.lineWidth = 1.3
    c.beginPath()
    c.moveTo(26 + i * 5, -22 + i * 4)
    c.quadraticCurveTo(47, -15 + i * 5, 63 + i * 2, -8 + i * 3)
    c.stroke()
  }
  c.restore()
  c.save()
  c.translate(105, 35 + flank)
  c.rotate(0.34 + 0.09 * sin(phase - 0.5) + bank * 0.5 - brake * 0.82)
  fill(flipper, 'M-36 1 Q-7 -10 18 4 C34 17 24 90 -9 105 C-34 116 -80 105 -79 75 Q-77 46 -36 1')
  fill('#24516d77', 'M-77 84 Q-85 63 -36 1 Q-72 56 -77 84')
  c.restore()
  c.restore()
  // In a reversing bank the melon and chest occlude the rear body.
  if (broad < 0.62) {
    c.globalAlpha *= Math.min(1, (0.62 - broad) * 2.8)
    c.translate(broad * 90, 0)
    c.fillStyle = skin
    c.beginPath()
    c.ellipse(0, 0, 80, 81, 0, 0, 7)
    c.fill()
    fill(ivory, 'M-76 22 Q0 56 76 22 Q54 80 0 81 Q-54 80 -76 22')
    for (const sign of [-1, 1]) {
      c.save()
      c.scale(sign, 1)
      fill(ivory, 'M55 -13 Q73 -46 76 -23 Q72 -8 55 -13')
      c.restore()
    }
  }

  c.restore()
}
