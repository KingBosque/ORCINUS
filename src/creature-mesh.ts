type Vec = [number, number, number]
type Ring = [x: number, y: number, z: number, h: number, w: number]

export type HunterDraw = (
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  yaw: number,
  pitch: number,
  phase: number,
  effort: number,
  jawOpen: number,
  ember: number,
  flash: number,
) => void

export type SpiralDraw = (
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  yaw: number,
  pitch: number,
  roll: number,
  phase: number,
  glow: number,
) => void

function catmull(a: number, b: number, c: number, d: number, t: number) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}

function makeLofter() {
  const vertices: number[] = []
  const indices: number[] = []

  function loft(
    rings: Ring[],
    axes: [number, number],
    id: number,
    sides: number,
    steps: number,
    shape?: (rA: number, rB: number, angle: number, t: number) => [number, number],
  ) {
    const offset = vertices.length / 7
    const end = (rings.length - 1) * steps
    const rowAt = (j: number) => rings[Math.max(0, Math.min(j, rings.length - 1))]

    function point(row: number, angle: number): Vec {
      const at = Math.max(0, Math.min(end, row)) / steps
      const i = Math.min(rings.length - 2, Math.floor(at))
      const t = at - i
      const r0 = rowAt(i - 1)
      const r1 = rowAt(i)
      const r2 = rowAt(i + 1)
      const r3 = rowAt(i + 2)
      const p: Vec = [
        catmull(r0[0], r1[0], r2[0], r3[0], t),
        catmull(r0[1], r1[1], r2[1], r3[1], t),
        catmull(r0[2], r1[2], r2[2], r3[2], t),
      ]
      const h = Math.max(0.002, catmull(r0[3], r1[3], r2[3], r3[3], t))
      const w = Math.max(0.002, catmull(r0[4], r1[4], r2[4], r3[4], t))
      let rA = h * Math.cos(angle)
      let rB = w * Math.sin(angle)
      if (shape) [rA, rB] = shape(rA, rB, angle, at / (rings.length - 1))
      p[axes[0]] += rA
      p[axes[1]] += rB
      return p
    }

    for (let i = 0; i <= end; i++) {
      for (let j = 0; j < sides; j++) {
        const angle = (j * 2 * Math.PI) / sides
        const p = point(i, angle)
        const a = point(i - 0.12, angle)
        const b = point(i + 0.12, angle)
        const c = point(i, angle - 0.015)
        const d = point(i, angle + 0.015)
        const ux = b[0] - a[0],
          uy = b[1] - a[1],
          uz = b[2] - a[2]
        const vx = d[0] - c[0],
          vy = d[1] - c[1],
          vz = d[2] - c[2]
        let nx = vy * uz - vz * uy
        let ny = vz * ux - vx * uz
        let nz = vx * uy - vy * ux
        const axis =
          Math.cos(angle) * (axes[0] === 0 ? nx : axes[0] === 1 ? ny : nz) +
          Math.sin(angle) * (axes[1] === 0 ? nx : axes[1] === 1 ? ny : nz)
        const len = Math.hypot(nx, ny, nz) || 1
        const flip = axis < 0 ? -1 : 1
        vertices.push(p[0], p[1], p[2], (nx * flip) / len, (ny * flip) / len, (nz * flip) / len, id)
        if (i < end) {
          const k = offset + i * sides + j
          const next = offset + i * sides + ((j + 1) % sides)
          indices.push(k, next, k + sides, next, next + sides, k + sides)
        }
      }
    }
  }

  return {
    loft,
    pushVert(p: Vec, n: Vec, id: number) {
      const idx = vertices.length / 7
      vertices.push(p[0], p[1], p[2], n[0], n[1], n[2], id)
      return idx
    },
    pushTri(a: number, b: number, c: number) {
      indices.push(a, b, c)
    },
    finish() {
      return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
    },
  }
}

// ============================================================================
// 1. ARMORED HUNTER (Dunkleosteus-inspired deep-time leviathan)
// Positive y is down, positive z faces camera, +x is snout direction.
// ============================================================================
function buildHunterMesh() {
  const m = makeLofter()

  // Muscular tapering body
  const body: Ring[] = [
    [-6.6, 0.05, 0, 0.28, 0.16],
    [-5.5, 0.05, 0, 0.62, 0.34],
    [-4.1, 0.0, 0, 1.08, 0.62],
    [-2.4, -0.04, 0, 1.62, 1.02],
    [-0.5, -0.08, 0, 1.98, 1.38],
    [1.3, -0.1, 0, 2.02, 1.46],
    [2.9, -0.16, 0, 1.8, 1.34],
    [4.2, -0.28, 0, 1.34, 1.02],
    [5.05, -0.35, 0, 0.78, 0.62],
    [5.48, -0.34, 0, 0.28, 0.28],
    [5.6, -0.32, 0, 0.02, 0.02],
  ]
  m.loft(body, [1, 2], 0, 32, 3, (rA, rB, angle) => {
    // Slightly squared dorsal ridge, flatter armored belly
    const ca = Math.cos(angle)
    if (ca < 0) return [rA * 1.06, rB * 0.92]
    return [rA * 0.88, rB * 1.02]
  })

  // Raised interlocking cranial & thoracic bony armor carapace (part = 1)
  const armor: Ring[] = [
    [-2.2, -0.36, 0, 1.42, 1.12],
    [-0.7, -0.42, 0, 1.84, 1.5],
    [1.2, -0.44, 0, 1.92, 1.58],
    [2.9, -0.48, 0, 1.72, 1.44],
    [4.3, -0.52, 0, 1.24, 1.06],
    [5.15, -0.48, 0, 0.68, 0.62],
    [5.52, -0.42, 0, 0.14, 0.14],
  ]
  m.loft(armor, [1, 2], 1, 24, 3, (rA, rB, angle, t) => {
    // Only cover the upper carapace; tuck bottom edge slightly inward
    const ca = Math.cos(angle)
    if (ca > 0.2) return [rA * 0.28, rB * 0.82]
    // Subtle raised median dorsal armor keel
    const keel = Math.pow(Math.max(0, -ca), 5.0) * 0.22 * (1 - Math.abs(t - 0.5))
    return [rA - keel, rB * 1.04]
  })

  // Hinged bony armored lower jaw (part = 2, rotates around pivot [1.2, 0.62, 0])
  const jaw: Ring[] = [
    [0.9, 0.72, 0, 0.52, 1.06],
    [2.3, 0.82, 0, 0.58, 1.04],
    [3.8, 0.84, 0, 0.46, 0.8],
    [4.88, 0.74, 0, 0.28, 0.48],
    [5.3, 0.66, 0, 0.08, 0.14],
  ]
  m.loft(jaw, [1, 2], 2, 20, 2, (rA, rB, angle) => {
    const ca = Math.cos(angle)
    // Sharp upper shear blade ridge along inner jaw rim
    return [ca < 0 ? rA * 0.65 : rA * 1.08, rB]
  })

  // Upper shear fangs (part = 5)
  for (const side of [-1, 1]) {
    for (const [fx, fy, fz, h] of [
      [4.75, 0.18, side * 0.42, 0.78],
      [3.85, 0.22, side * 0.68, 0.62],
    ]) {
      m.loft(
        [
          [fx, fy - 0.2, fz, 0.28, 0.16],
          [fx - 0.06, fy + h * 0.55, fz, 0.16, 0.09],
          [fx - 0.12, fy + h, fz, 0.015, 0.015],
        ],
        [0, 2],
        5,
        10,
        1,
      )
    }
  }

  // Swept dorsal armor fin (part = 3)
  m.loft(
    [
      [-2.1, -1.62, 0, 1.4, 0.24],
      [-2.9, -2.35, 0, 1.15, 0.16],
      [-3.9, -3.15, 0, 0.75, 0.11],
      [-4.9, -3.72, 0, 0.34, 0.06],
      [-5.6, -3.95, 0, 0.02, 0.02],
    ],
    [0, 2],
    3,
    16,
    2,
  )

  // Armored pectoral fins & powerful heterocercal caudal fin (part = 4)
  for (const side of [-1, 1]) {
    m.loft(
      [
        [0.45, 0.95, side * 1.15, 0.92, 0.22],
        [-0.35, 1.72, side * 1.95, 0.96, 0.16],
        [-1.35, 2.48, side * 2.75, 0.78, 0.11],
        [-2.35, 3.05, side * 3.35, 0.42, 0.06],
        [-2.9, 3.25, side * 3.6, 0.03, 0.02],
      ],
      [0, 1],
      4,
      16,
      2,
    )
  }
  // Upper lobe of heterocercal tail (larger, fierce shark-like sweep)
  m.loft(
    [
      [-6.3, -0.05, 0, 0.88, 0.22],
      [-7.4, -0.78, 0, 1.05, 0.16],
      [-8.8, -1.95, 0, 0.88, 0.11],
      [-10.1, -3.2, 0, 0.52, 0.065],
      [-10.95, -4.05, 0, 0.03, 0.02],
    ],
    [0, 2],
    4,
    16,
    2,
  )
  // Lower lobe of tail
  m.loft(
    [
      [-6.3, 0.15, 0, 0.78, 0.2],
      [-7.3, 0.82, 0, 0.86, 0.14],
      [-8.6, 1.82, 0, 0.62, 0.09],
      [-9.65, 2.68, 0, 0.28, 0.05],
      [-10.2, 3.12, 0, 0.03, 0.02],
    ],
    [0, 2],
    4,
    16,
    2,
  )

  return m.finish()
}

const hunterVert = `
attribute vec3 point, normal;
attribute float part;
uniform vec4 pose;     // x: phase, y: effort, z: jawOpen, w: ember
uniform vec3 turn;     // x: yaw (radians), y: pitch (radians), z: flash
varying vec3 localPos, n, worldPos;
varying float pid;

void main() {
  localPos = point;
  pid = part;
  vec3 p = point;
  vec3 q = normal;

  // Hinged jaw rotation around cranial pivot (1.2, 0.62, 0)
  if (part > 1.5 && part < 2.5) {
    vec2 pivot = vec2(1.2, 0.62);
    float ang = pose.z * 0.44;
    float cj = cos(ang), sj = sin(ang);
    vec2 d = p.xy - pivot;
    p.xy = pivot + mat2(cj, sj, -sj, cj) * d;
    q.xy = mat2(cj, sj, -sj, cj) * q.xy;
  }

  // Heavy undulating tail stroke
  float tail = clamp((1.0 - p.x) / 10.5, 0.0, 1.0);
  float phase = pose.x - tail * 2.5;
  float amp = 0.28 + 0.82 * pose.y;
  float waveZ = sin(phase) * amp * tail * tail;
  p.z += waveZ;
  float slopeZ = cos(phase) * amp * 2.5 * tail * tail / 10.5;
  q.x -= q.z * slopeZ;

  // Slight predatory roll sway
  float roll = sin(pose.x) * 0.08;
  float cr = cos(roll), sr = sin(roll);
  mat2 rMat = mat2(cr, sr, -sr, cr);
  p.yz = rMat * p.yz;
  q.yz = rMat * q.yz;

  // Full 3D yaw turn (exposes armored brow, jaws, plates & tail in perspective!)
  float cy = cos(turn.x), sy = sin(turn.x);
  mat2 yMat = mat2(cy, sy, -sy, cy);
  p.xz = yMat * p.xz;
  q.xz = yMat * q.xz;

  // Pitch tilt
  float cp = cos(turn.y), sp = sin(turn.y);
  mat2 pMat = mat2(cp, sp, -sp, cp);
  p.xy = pMat * p.xy;
  q.xy = pMat * q.xy;

  worldPos = p;
  n = q;
  gl_Position = vec4(p.x / 11.8, -p.y / 11.8, -p.z / 20.0, 1.0);
}
`

const hunterFrag = `
precision highp float;
varying vec3 localPos, n, worldPos;
varying float pid;
uniform vec4 pose;     // w: ember
uniform vec3 turn;     // z: flash
uniform float time;

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
    mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

void main() {
  vec3 N = normalize(n);
  vec3 V = vec3(0.0, 0.0, 1.0);
  float isArmor = step(0.5, pid) * (1.0 - step(1.5, pid));
  float isJaw = step(1.5, pid) * (1.0 - step(2.5, pid));
  float isFang = step(4.5, pid);

  float plateWear = vnoise(localPos.xy * 1.4 + localPos.z * 0.8);
  float seam = 0.0;
  if (isArmor > 0.5) {
    // Interlocking armor plate groove seams
    float s1 = smoothstep(0.16, 0.04, abs(localPos.x - 1.2 + localPos.y * 0.25));
    float s2 = smoothstep(0.16, 0.04, abs(localPos.x - 3.05 - localPos.y * 0.18));
    float s3 = smoothstep(0.14, 0.03, abs(localPos.x + 0.65 + localPos.y * 0.3));
    seam = clamp(s1 + s2 + s3, 0.0, 1.0);
  }

  // Palette: deep obsidian-plum body, tarnished bronze-umber bony armor plates, bone-ivory fangs
  vec3 baseCol = vec3(0.085, 0.068, 0.125) + vec3(0.03, 0.02, 0.03) * plateWear;
  vec3 armorCol = mix(vec3(0.24, 0.145, 0.165), vec3(0.46, 0.29, 0.22), plateWear * 0.85);
  armorCol *= 1.0 - 0.65 * seam;
  vec3 jawCol = mix(vec3(0.20, 0.11, 0.15), vec3(0.42, 0.25, 0.20), smoothstep(2.0, 5.0, localPos.x));
  vec3 col = mix(baseCol, armorCol, isArmor);
  col = mix(col, jawCol, isJaw);
  col = mix(col, vec3(0.88, 0.78, 0.60), isFang);

  // Subtle bronze seam bevel highlight along armor edges
  float rimSeam = isArmor * smoothstep(0.24, 0.10, abs(localPos.x - 1.2 + localPos.y * 0.25)) * (1.0 - seam);
  col += vec3(0.62, 0.42, 0.24) * rimSeam * 0.38;

  // Searing ember eye nestled in cranial armor socket
  float eyeDist = length((localPos.xy - vec2(3.25, -0.82)) / vec2(0.32, 0.20));
  float eyeMask = (1.0 - smoothstep(0.6, 1.0, eyeDist)) * smoothstep(0.55, 1.0, abs(localPos.z));
  float eyeCore = (1.0 - smoothstep(0.0, 0.45, eyeDist)) * smoothstep(0.55, 1.0, abs(localPos.z));
  float flare = 1.0 + pose.w * 2.2;

  // Other Sea warm amber-rose key light & cool indigo bounce
  vec3 L = normalize(vec3(0.34, -0.82, 0.46));
  vec3 H = normalize(L + V);
  float wrap = max(0.0, (dot(N, L) + 0.35) / 1.35);
  float fresnel = pow(max(0.0, 1.0 - abs(dot(N, V))), 2.3);
  float spec = pow(max(0.0, dot(N, H)), mix(18.0, 42.0, isArmor)) * (0.28 + 0.36 * isArmor);
  vec3 lit = col * (vec3(0.36, 0.34, 0.52) + vec3(1.0, 0.80, 0.56) * wrap * 1.15);
  lit += vec3(1.0, 0.72, 0.44) * (spec + fresnel * smoothstep(-0.3, 0.8, -N.y) * 0.62);
  lit += vec3(0.24, 0.30, 0.48) * fresnel * smoothstep(-0.1, 0.9, N.y) * 0.38;

  // Glowing eye + faint internal armor heat during lunge windup
  lit = mix(lit, vec3(1.0, 0.38, 0.10) * flare, eyeMask);
  lit += vec3(1.0, 0.92, 0.62) * eyeCore * flare * 1.25;
  lit += vec3(1.0, 0.84, 0.52) * seam * pose.w * 0.36;

  // Counter-impact golden shockwave flash
  lit += vec3(1.0, 0.94, 0.76) * turn.z * (0.45 + 0.55 * fresnel);

  lit = lit / (lit + vec3(0.86)) * 1.42;
  gl_FragColor = vec4(lit, 1.0);
}
`

// ============================================================================
// 2. GIANT SPIRAL AMMONITE (Nautilus / Sacred Spiral)
// True 3D ribbed logarithmic coiled shell + 8 undulating 3D tentacles.
// ============================================================================
function buildSpiralMesh() {
  const m = makeLofter()
  const turns = 2.65
  const segs = 72
  const sides = 22
  const baseR = 0.042
  const growth = 0.255 // per radian: exp(growth * theta)

  const rings: Ring[] = []
  const points: Vec[] = []
  for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * turns * Math.PI * 2
    const r = baseR * Math.exp(growth * th)
    // Tube radius expands proportionately and slightly flattens laterally like a real ammonite
    const tube = r * 0.44
    points.push([Math.cos(th) * r * 0.78, Math.sin(th) * r * 0.78, 0])
    rings.push([points[i][0], points[i][1], 0, tube * 1.04, tube * 0.68])
  }

  // Custom coiled tube loft with raised radial shell ribs baked into vertex geometry & normals
  const offset = 0
  const localVerts: number[] = []
  const localIdx: number[] = []
  function spiralPt(fi: number, angle: number): Vec {
    const clamped = Math.max(0, Math.min(segs, fi))
    const th = (clamped / segs) * turns * Math.PI * 2
    const r = baseR * Math.exp(growth * th)
    const cx = Math.cos(th) * r * 0.76
    const cy = Math.sin(th) * r * 0.76
    const tx = Math.cos(th)
    const ty = Math.sin(th)
    // Raised organic transverse ribs (chamber ridges)
    const rib = 1.0 + 0.09 * Math.sin(th * 9.5)
    const tubeR = r * 0.45 * rib
    const tubeZ = r * 0.34 * rib
    const ca = Math.cos(angle)
    const sa = Math.sin(angle)
    return [cx + tx * tubeR * ca, cy + ty * tubeR * ca, tubeZ * sa]
  }
  for (let i = 0; i <= segs; i++) {
    const th = (i / segs) * turns * Math.PI * 2
    for (let j = 0; j < sides; j++) {
      const angle = (j * 2 * Math.PI) / sides
      const p = spiralPt(i, angle)
      const a = spiralPt(i - 0.12, angle)
      const b = spiralPt(i + 0.12, angle)
      const c = spiralPt(i, angle - 0.02)
      const d = spiralPt(i, angle + 0.02)
      const ux = b[0] - a[0],
        uy = b[1] - a[1],
        uz = b[2] - a[2]
      const vx = d[0] - c[0],
        vy = d[1] - c[1],
        vz = d[2] - c[2]
      let nx = vy * uz - vz * uy
      let ny = vz * ux - vx * uz
      let nz = vx * uy - vy * ux
      const radDir: Vec = [
        p[0] - Math.cos(th) * baseR * Math.exp(growth * th) * 0.76,
        p[1] - Math.sin(th) * baseR * Math.exp(growth * th) * 0.76,
        p[2],
      ]
      const sign = nx * radDir[0] + ny * radDir[1] + nz * radDir[2] < 0 ? -1 : 1
      const len = Math.hypot(nx, ny, nz) || 1
      // Store id = th / 20 so shader knows exact spiral chamber position (0..0.95)
      localVerts.push(
        p[0],
        p[1],
        p[2],
        (nx * sign) / len,
        (ny * sign) / len,
        (nz * sign) / len,
        th / (turns * Math.PI * 2),
      )
      if (i < segs) {
        const k = offset + i * sides + j
        const next = offset + i * sides + ((j + 1) % sides)
        localIdx.push(k, next, k + sides, next, next + sides, k + sides)
      }
    }
  }
  const vertsArr = [...localVerts]
  const idxArr = [...localIdx]

  // Compute aperture origin at end of spiral
  const endTh = turns * Math.PI * 2
  const endR = baseR * Math.exp(growth * endTh)
  const apX = Math.cos(endTh) * endR * 0.76
  const apY = Math.sin(endTh) * endR * 0.76
  const apDirX = -Math.sin(endTh)
  const apDirY = Math.cos(endTh)

  // Add 8 undulating 3D tentacles lofted out of the aperture (id >= 2.0)
  const tm = makeLofter()
  for (let tIdx = 0; tIdx < 8; tIdx++) {
    const spread = (tIdx - 3.5) * 0.24
    const zOff = Math.sin(tIdx * 1.9) * endR * 0.16
    const len = endR * (1.25 + (tIdx % 3) * 0.24)
    const arm: Ring[] = []
    for (let k = 0; k <= 5; k++) {
      const f = k / 5
      const sx = apX + apDirX * len * f + Math.cos(endTh) * spread * endR * 0.6 * f
      const sy = apY + apDirY * len * f + Math.sin(endTh) * spread * endR * 0.6 * f
      const rad = endR * 0.055 * (1 - f * 0.85)
      arm.push([sx, sy, zOff * (1 + f * 0.5), Math.max(0.008, rad), Math.max(0.008, rad)])
    }
    tm.loft(arm, [0, 2], 2.0 + tIdx * 0.1, 8, 2)
  }
  const tData = tm.finish()
  const baseIdx = vertsArr.length / 7
  for (let i = 0; i < tData.vertices.length; i++) vertsArr.push(tData.vertices[i])
  for (let i = 0; i < tData.indices.length; i++) idxArr.push(tData.indices[i] + baseIdx)

  // Dark aperture cap disc inside hood so shell looks hollow rather than open-backed
  const hoodIdx = vertsArr.length / 7
  vertsArr.push(apX, apY, 0, apDirX, apDirY, 0.2, 1.5)
  for (let j = 0; j < sides; j++) {
    const a = (j * 2 * Math.PI) / sides
    const r = endR * 0.42
    vertsArr.push(
      apX + Math.cos(endTh) * r * Math.cos(a),
      apY + Math.sin(endTh) * r * Math.cos(a),
      endR * 0.3 * Math.sin(a),
      apDirX,
      apDirY,
      0.2,
      1.5,
    )
    const curr = hoodIdx + 1 + j
    const next = hoodIdx + 1 + ((j + 1) % sides)
    idxArr.push(hoodIdx, curr, next)
  }

  // Normalize scale so outer radius fits comfortably inside [-1, 1] tile
  let maxExtent = 0.001
  for (let i = 0; i < vertsArr.length; i += 7) {
    maxExtent = Math.max(maxExtent, Math.hypot(vertsArr[i], vertsArr[i + 1], vertsArr[i + 2]))
  }
  const inv = 0.9 / maxExtent
  for (let i = 0; i < vertsArr.length; i += 7) {
    vertsArr[i] *= inv
    vertsArr[i + 1] *= inv
    vertsArr[i + 2] *= inv
  }

  return { vertices: new Float32Array(vertsArr), indices: new Uint16Array(idxArr) }
}

const spiralVert = `
attribute vec3 point, normal;
attribute float part;
uniform vec4 turn;   // x: yaw, y: pitch, z: roll, w: phase
varying vec3 n, localPos;
varying float cid;

void main() {
  cid = part;
  localPos = point;
  vec3 p = point;
  vec3 q = normal;

  // Undulating living tentacles
  if (part > 1.8) {
    float reach = clamp(length(p.xy) - 0.38, 0.0, 1.0);
    float tid = (part - 2.0) * 10.0;
    float sway = sin(turn.w * 2.2 + tid * 1.15 - reach * 4.2) * reach * 0.14;
    p.z += cos(turn.w * 1.7 + tid * 1.7 - reach * 3.5) * reach * 0.10;
    p.x += sway * 0.7;
    p.y += sway;
  }

  // 3D roll
  float cr = cos(turn.z), sr = sin(turn.z);
  mat2 rMat = mat2(cr, sr, -sr, cr);
  p.xy = rMat * p.xy;
  q.xy = rMat * q.xy;

  // 3D yaw turn (exposes wide coiled profile & deep ribbed spiral thickness!)
  float cy = cos(turn.x), sy = sin(turn.x);
  mat2 yMat = mat2(cy, sy, -sy, cy);
  p.xz = yMat * p.xz;
  q.xz = yMat * q.xz;

  // Pitch tilt
  float cp = cos(turn.y), sp = sin(turn.y);
  mat2 pMat = mat2(cp, sp, -sp, cp);
  p.yz = pMat * p.yz;
  q.yz = pMat * q.yz;

  n = q;
  gl_Position = vec4(p.x, -p.y, -p.z * 0.6, 1.0);
}
`

const spiralFrag = `
precision highp float;
varying vec3 n, localPos;
varying float cid;
uniform float glow;

void main() {
  vec3 N = normalize(n);
  vec3 V = vec3(0.0, 0.0, 1.0);
  float isCap = step(1.2, cid) * (1.0 - step(1.8, cid));
  float isArm = step(1.8, cid);

  // Pearlescent nacreous banding across shell growth
  float stripe = 0.5 + 0.5 * sin(cid * 44.0);
  vec3 shellWarm = mix(vec3(0.56, 0.28, 0.36), vec3(0.96, 0.79, 0.58), stripe * 0.85);
  vec3 col = mix(shellWarm, vec3(0.18, 0.09, 0.16), isCap);
  col = mix(col, vec3(0.86, 0.64, 0.56), isArm);

  vec3 L = normalize(vec3(-0.36, -0.78, 0.52));
  vec3 H = normalize(L + V);
  float wrap = max(0.0, (dot(N, L) + 0.42) / 1.42);
  float fresnel = pow(max(0.0, 1.0 - abs(dot(N, V))), 2.2);
  float spec = pow(max(0.0, dot(N, H)), 38.0) * (1.0 - isArm * 0.7) * (1.0 - isCap);

  // Iridescent mother-of-pearl rim shift
  vec3 nacre = mix(vec3(1.0, 0.84, 0.58), vec3(0.88, 0.74, 0.96), fresnel);
  vec3 lit = col * (vec3(0.28, 0.22, 0.34) + vec3(1.0, 0.88, 0.72) * wrap * 1.12);
  lit += nacre * (fresnel * 0.58 + spec * 0.78);

  // Sacred golden resonance when struck by echolocation or driven in combat
  lit += vec3(1.0, 0.86, 0.50) * glow * (0.35 + 0.65 * fresnel);

  lit = lit / (lit + vec3(0.88)) * 1.46;
  gl_FragColor = vec4(lit, 1.0);
}
`

export function meshCreatures() {
  const tile = document.createElement('canvas')
  const gl = tile.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  let lost = false
  tile.addEventListener('webglcontextlost', () => {
    lost = true
  })
  const gpu = gl

  function compile(vs: string, fs: string) {
    function s(type: number, src: string) {
      const sh = gpu.createShader(type)!
      gpu.shaderSource(sh, src)
      gpu.compileShader(sh)
      if (!gpu.getShaderParameter(sh, gpu.COMPILE_STATUS))
        throw Error(gpu.getShaderInfoLog(sh) ?? '')
      return sh
    }
    const p = gpu.createProgram()!
    gpu.attachShader(p, s(gpu.VERTEX_SHADER, vs))
    gpu.attachShader(p, s(gpu.FRAGMENT_SHADER, fs))
    gpu.linkProgram(p)
    if (!gpu.getProgramParameter(p, gpu.LINK_STATUS)) throw Error(gpu.getProgramInfoLog(p) ?? '')
    return p
  }

  let hProg: WebGLProgram
  let sProg: WebGLProgram
  try {
    hProg = compile(hunterVert, hunterFrag)
    sProg = compile(spiralVert, spiralFrag)
  } catch (err) {
    console.warn('Creature meshes unavailable', err)
    return null
  }

  function upload(data: { vertices: Float32Array; indices: Uint16Array }) {
    const vb = gpu.createBuffer()!
    gpu.bindBuffer(gpu.ARRAY_BUFFER, vb)
    gpu.bufferData(gpu.ARRAY_BUFFER, data.vertices, gpu.STATIC_DRAW)
    const ib = gpu.createBuffer()!
    gpu.bindBuffer(gpu.ELEMENT_ARRAY_BUFFER, ib)
    gpu.bufferData(gpu.ELEMENT_ARRAY_BUFFER, data.indices, gpu.STATIC_DRAW)
    return { vb, ib, count: data.indices.length }
  }

  const hMesh = upload(buildHunterMesh())
  const sMesh = upload(buildSpiralMesh())

  const hLoc = {
    pose: gl.getUniformLocation(hProg, 'pose'),
    turn: gl.getUniformLocation(hProg, 'turn'),
    time: gl.getUniformLocation(hProg, 'time'),
  }
  const sLoc = {
    turn: gl.getUniformLocation(sProg, 'turn'),
    glow: gl.getUniformLocation(sProg, 'glow'),
  }

  function bindAttrs(prog: WebGLProgram, m: { vb: WebGLBuffer; ib: WebGLBuffer }) {
    gl!.bindBuffer(gl!.ARRAY_BUFFER, m.vb)
    gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, m.ib)
    for (const [name, size, offset] of [
      ['point', 3, 0],
      ['normal', 3, 12],
      ['part', 1, 24],
    ] as const) {
      const at = gl!.getAttribLocation(prog, name)
      gl!.enableVertexAttribArray(at)
      gl!.vertexAttribPointer(at, size, gl!.FLOAT, false, 28, offset)
    }
  }

  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)

  let low = false
  let clock = 0

  const drawHunter: HunterDraw = (
    c,
    x,
    y,
    scale,
    yaw,
    pitch,
    phase,
    effort,
    jawOpen,
    ember,
    flash,
  ) => {
    if (lost || gl.isContextLost()) return
    const size = scale * 23.6
    const pxSize = Math.abs(c.getTransform().a) * size
    const res = low ? (pxSize > 180 ? 224 : 160) : pxSize > 280 ? 384 : 256
    if (tile.width !== res || tile.height !== res) tile.width = tile.height = res
    gl.viewport(0, 0, res, res)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(hProg)
    bindAttrs(hProg, hMesh)
    gl.uniform4f(hLoc.pose, phase, effort, jawOpen, ember)
    gl.uniform3f(hLoc.turn, yaw, pitch, flash)
    gl.uniform1f(hLoc.time, clock)
    gl.drawElements(gl.TRIANGLES, hMesh.count, gl.UNSIGNED_SHORT, 0)
    c.drawImage(tile, x - size / 2, y - size / 2, size, size)
  }

  const drawSpiral: SpiralDraw = (c, x, y, scale, yaw, pitch, roll, phase, glow) => {
    if (lost || gl.isContextLost()) return
    const size = scale * 2.55
    const pxSize = Math.abs(c.getTransform().a) * size
    const res = low ? (pxSize > 140 ? 192 : 128) : pxSize > 240 ? 320 : 224
    if (tile.width !== res || tile.height !== res) tile.width = tile.height = res
    gl.viewport(0, 0, res, res)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(sProg)
    bindAttrs(sProg, sMesh)
    gl.uniform4f(sLoc.turn, yaw, pitch, roll, phase)
    gl.uniform1f(sLoc.glow, glow)
    gl.drawElements(gl.TRIANGLES, sMesh.count, gl.UNSIGNED_SHORT, 0)
    c.drawImage(tile, x - size / 2, y - size / 2, size, size)
  }

  return {
    available: () => !lost && !gpu.isContextLost(),
    drawHunter,
    drawSpiral,
    update(detail: boolean, t: number) {
      low = detail
      clock = t
    },
  }
}
