import { orca as painted } from './orca'

type Vec = [number, number, number]
type Ring = [x: number, y: number, z: number, height: number, width: number]

export type LightState = {
  tide?: Float64Array
  low: boolean
  pool: number
  coast: number
  abyss: number
  other: number
}

// Variant: 0 = adult hero (tall proud dorsal), 1 = companion (sleeker falcate), 2 = calf (compact warm), 3 = ancient/spectral singer
export type OrcaDraw = (
  c: CanvasRenderingContext2D,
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
  variant?: number,
) => void

// Metres from the swimming pivot. Positive y is down, positive z faces the camera.
// Anatomically grounded proportions: fuller melon, gentle rostrum taper, muscular thorax,
// sleek deep-keeled caudal peduncle transitioning into wide swept flukes.
const trunk: Ring[] = [
  [-2.82, 0.015, 0, 0.115, 0.095],
  [-2.52, 0.032, 0, 0.185, 0.15],
  [-2.08, 0.042, 0, 0.285, 0.22],
  [-1.56, 0.042, 0, 0.44, 0.34],
  [-0.98, 0.022, 0, 0.62, 0.5],
  [-0.3, 0.0, 0, 0.755, 0.665],
  [0.42, -0.008, 0, 0.79, 0.715],
  [1.08, -0.012, 0, 0.735, 0.655],
  [1.62, -0.032, 0, 0.62, 0.56],
  [2.02, -0.055, 0, 0.53, 0.48],
  [2.29, -0.058, 0, 0.425, 0.39],
  [2.48, -0.038, 0, 0.3, 0.29],
  [2.59, -0.012, 0, 0.18, 0.17],
  [2.64, 0.004, 0, 0.035, 0.048],
  [2.655, 0.008, 0, 0.002, 0.002],
]

// Swept dorsal fin: muscular thick root, gentle convex leading edge, subtle falcate curve.
const dorsalRings: Ring[] = [
  [0.08, -0.58, 0, 0.76, 0.195],
  [0.0, -0.8, 0, 0.64, 0.135],
  [-0.14, -1.1, 0, 0.47, 0.095],
  [-0.31, -1.42, 0, 0.31, 0.068],
  [-0.48, -1.7, 0, 0.175, 0.042],
  [-0.63, -1.9, 0, 0.08, 0.022],
  [-0.73, -1.98, 0, 0.012, 0.006],
]

function interpolate(a: number, b: number, c: number, d: number, t: number) {
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
}

function buildOrcaMesh() {
  const vertices: number[] = []
  const indices: number[] = []

  function loft(rings: Ring[], axes: [number, number], id: number, sides: number, steps: number) {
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
      const x = interpolate(r0[0], r1[0], r2[0], r3[0], t)
      const y = interpolate(r0[1], r1[1], r2[1], r3[1], t)
      const z = interpolate(r0[2], r1[2], r2[2], r3[2], t)
      const h = Math.max(0.001, interpolate(r0[3], r1[3], r2[3], r3[3], t))
      const w = Math.max(0.001, interpolate(r0[4], r1[4], r2[4], r3[4], t))
      const p: Vec = [x, y, z]
      const ca = Math.cos(angle)
      const sa = Math.sin(angle)
      // Give the trunk a subtly arched dorsal back and slightly fuller ventral chin/thorax,
      // and tighten the trailing edge of hydrofoils for a sleek real-animal profile.
      let rA = h * ca
      let rB = w * sa
      if (id === 0) {
        const melon = Math.max(0, Math.min(1, (x - 1.35) / 1.1))
        if (ca < 0) {
          // Dorsal contour slightly fuller over the melon/head, gently keeled at peduncle
          const keel = Math.max(0, Math.min(1, (-1.1 - x) / 1.6))
          rB *= 1.0 - 0.16 * keel * Math.abs(ca)
          rA *= 1.0 + 0.08 * melon
        } else {
          // Ventral contour slightly flatter near chest, gently tucked at chin
          rA *= 1.0 - 0.06 * melon
        }
      } else if (id === 1) {
        // Asymmetric teardrop airfoil: fuller leading edge (+x), sleeker trailing edge (-x)
        if (ca < 0) rB *= 0.72
      } else if (id === 2) {
        // Broad paddle-like obovate pectoral flipper with rounded leading edge
        if (ca < 0) rB *= 0.8
      } else if (id === 3) {
        // Sleek swept fluke hydrofoil
        if (ca < 0) rB *= 0.7
      }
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

  loft(trunk, [1, 2], 0, 44, 4)
  loft(dorsalRings, [0, 2], 1, 24, 4)

  for (const side of [-1, 1]) {
    // Broad, muscular, rounded obovate pectoral flippers
    loft(
      [
        [0.92, 0.24, side * 0.44, 0.34, 0.14],
        [0.78, 0.48, side * 0.64, 0.43, 0.115],
        [0.52, 0.78, side * 0.9, 0.49, 0.09],
        [0.24, 1.05, side * 1.12, 0.46, 0.068],
        [-0.02, 1.24, side * 1.26, 0.34, 0.046],
        [-0.2, 1.32, side * 1.32, 0.17, 0.025],
        [-0.28, 1.34, side * 1.34, 0.014, 0.006],
      ],
      [0, 1],
      2,
      24,
      3,
    )
    // Wide, powerful swept tail flukes with distinct median notch
    loft(
      [
        [-2.8, 0.018, side * 0.03, 0.24, 0.09],
        [-2.92, 0.018, side * 0.24, 0.37, 0.078],
        [-3.02, 0.014, side * 0.62, 0.36, 0.066],
        [-3.18, 0.008, side * 1.04, 0.28, 0.048],
        [-3.42, 0.002, side * 1.38, 0.16, 0.028],
        [-3.64, -0.005, side * 1.59, 0.048, 0.012],
        [-3.72, -0.008, side * 1.65, 0.008, 0.004],
      ],
      [0, 1],
      3,
      24,
      3,
    )
  }

  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }
}

const vertex = `
attribute vec3 point, normal;
attribute float part;
uniform vec4 pose;     // x: phase, y: effort, z: brake, w: light
uniform vec4 rig; // peduncle, fluke, feather, influence
uniform vec4 turn;     // x: face, y: pitch, z: bank, w: variant
varying vec3 skin, n, worldPos;
varying float fin;

void main() {
  skin = point;
  fin = part;
  vec3 p = point;
  vec3 q = normal;
  float variant = turn.w;

  // Individual dorsal fin & head silhouette variation
  if (part > 0.5 && part < 1.5) {
    float up = clamp((-p.y - 0.58) / 1.4, 0.0, 1.0);
    if (variant > 0.5 && variant < 1.5) {
      // Companion: slightly shorter, more falcate (curved back) dorsal
      p.y += up * 0.36;
      p.x -= up * up * 0.22;
    } else if (variant > 1.5 && variant < 2.5) {
      // Calf: petite rounded dorsal
      p.y += up * 0.68;
      p.x -= up * up * 0.3;
    } else if (variant > 2.5) {
      // Ancient / singer: noble slightly taller dorsal
      p.y -= up * 0.14;
    }
  }
  // Slightly fuller rounded head on calf
  if (variant > 1.5 && variant < 2.5 && part < 0.5) {
    float head = smoothstep(0.6, 2.3, p.x);
    p.yz *= 1.0 + head * 0.11;
    p.x *= 0.94;
  }

  // Traveling thunniform swimming wave: steady authoritative head,
  // powerful mid-peduncle sweep, lag-pitched flukes.
  float tail = clamp((0.52 - p.x) / 3.35, 0.0, 1.0);
  float waveShape = tail * tail * (0.68 + 0.32 * tail);
  float phase = pose.x - tail * 2.05;
  float amp = 0.085 + 0.50 * clamp(pose.y, 0.0, 1.35);
  float hinge = smoothstep(0.55, 1.0, tail);
  float waveY = mix(sin(phase)*amp, mix(rig.x,rig.y,hinge),rig.w);
  p.y += waveShape * (waveY + 0.22 * turn.z);
  p.z += tail * tail * turn.z * 0.58;

  // Subtle vertical counter-bob of the head/body opposing the tail stroke
  p.y -= (1.0 - tail) * sin(pose.x) * amp * 0.065;

  // Approximate derivative of the traveling wave for accurate bent normals
  float dWave = (2.15 * tail * (waveY + 0.22 * turn.z) - 2.05 * waveShape * cos(phase) * amp) / 3.35;
  q.x -= q.y * (-dWave) - q.z * tail * turn.z * 0.36;

  // Fluke hydrofoil feathering (pitch lag follows wave velocity)
  if (part > 2.5) {
    float flukeReach = max(0.0, -p.x - 2.75);
    float feather = mix(cos(phase)*amp*0.68,rig.z,rig.w);
    p.y += flukeReach * feather;
    q.y -= q.x * feather * 0.65;
  }

  // Pectoral flipper hydrodynamic articulation (sweep/flare on brake, glide & turn)
  if (part > 1.5 && part < 2.5) {
    float reach = max(0.0, abs(p.z) - 0.44);
    float side = sign(p.z);
    // Flare wide and pitch forward during braking
    p.x += reach * (pose.z * 0.62 - 0.04);
    p.y += reach * (pose.z * 0.28 + sin(pose.x - 0.8) * 0.11 + side * turn.z * 0.26);
    p.z += side * reach * pose.z * 0.18;
    // Slight feather twist during banking
    float fTwist = -side * turn.z * 0.22 + pose.z * 0.45;
    q.x += q.y * fTwist * 0.55;
  }

  // Subtle body roll & graceful banking into turns
  float roll = 0.20 + turn.z * 0.56 + sin(pose.x) * 0.038;
  float cr = cos(roll), sr = sin(roll);
  mat2 rMat = mat2(cr, sr, -sr, cr);
  p.yz = rMat * p.yz;
  q.yz = rMat * q.yz;

  // Continuous 3D yaw turn (no flat squash!)
  float yaw = acos(clamp(turn.x, -1.0, 1.0)) + 0.11;
  float ch = cos(yaw), sh = sin(yaw);
  mat2 hMat = mat2(ch, sh, -sh, ch);
  p.xz = hMat * p.xz;
  q.xz = hMat * q.xz;

  // Pitch tilt
  float ct = cos(turn.y), st = sin(turn.y);
  mat2 tMat = mat2(ct, st, -st, ct);
  p.xy = tMat * p.xy;
  q.xy = tMat * q.xy;

  worldPos = p;
  n = q;
  gl_Position = vec4(p.x / 4.15, -p.y / 4.15, -p.z / 7.5, 1.0);
}
`

const fragment = `
precision highp float;
varying vec3 skin, n, worldPos;
varying float fin;
uniform vec4 pose;     // x: phase, y: effort, z: brake, w: light
uniform vec4 water;    // x: depth 0..1, y: pool, z: other, w: causticStrength
uniform vec4 env;      // x: coast, y: abyss, z: time, w: variant

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
    mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

uniform sampler2D lace;
uniform vec2 origin;
uniform vec3 reflected;
uniform vec4 sunbeam;
float ellipseSoft(vec2 p, vec2 center, vec2 radius, float inner, float outer) {
  return 1.0 - smoothstep(inner, outer, length((p - center) / radius));
}

void main() {
  vec3 N = normalize(n);
  vec3 V = vec3(0.0, 0.0, 1.0);
  float x = skin.x;
  float y = skin.y;
  float z = abs(skin.z);
  float isBody = 1.0 - step(0.5, fin);
  float isDorsal = step(0.5, fin) * (1.0 - step(1.5, fin));
  float isPec = step(1.5, fin) * (1.0 - step(2.5, fin));
  float isFluke = step(2.5, fin);
  float variant = env.w;

  // --- Authentic Orcinus orca pigmentation ---
  // Organic teardrop eye patch curving slightly up behind the eye
  float sideMask = smoothstep(0.11, 0.38, z);
  vec2 ep = vec2(x - 1.42, y + 0.19 + 0.08 * (x - 1.42));
  ep.x += 0.22 * ep.y * ep.y;
  float patchShape = 1.0 - smoothstep(0.76, 1.04, length(ep / vec2(0.46, 0.165)));
  // Slightly taper the anterior tip of the eye patch
  float tipPinch = 0.72 + 0.32 * smoothstep(-0.2, 0.35, -ep.x);
  float eyePatch = clamp(patchShape * tipPinch * 1.15, 0.0, 1.0) * sideMask * isBody;

  // Iconic sweeping flank blaze rising cleanly toward the rear flank
  vec2 bp = vec2(x + 0.92, y - 0.39);
  bp.y -= 0.24 * bp.x + 0.12 * bp.x * bp.x * smoothstep(0.0, -0.8, bp.x);
  float flankBlaze = ellipseSoft(bp, vec2(0.0, 0.0), vec2(0.76, 0.23), 0.74, 1.06) * isBody;

  // Ventral belly, chest & smooth chin sweep (strictly on trunk body — flippers stay solid black!)
  float throat = smoothstep(0.08, 0.22, y) * smoothstep(1.22, 2.38, x) * smoothstep(2.63, 2.48, x) * isBody;
  float chest = smoothstep(0.36, 0.56, y) * smoothstep(-1.75, -0.6, x) * smoothstep(1.55, 0.9, x) * isBody;
  // Real orca flukes are black dorsally, mostly pale ivory ventrally with crisp black margins
  float flukeUnder = isFluke * smoothstep(0.01, 0.09, N.y) * smoothstep(0.12, 0.55, z) * smoothstep(1.48, 0.85, z) * 0.68;
  float whiteMask = clamp(max(max(eyePatch, flankBlaze), max(throat, chest)), 0.0, 1.0);
  whiteMask = max(whiteMask, flukeUnder);

  // Subtle organic swept saddle patch just posterior to the dorsal fin
  vec2 sp = vec2(x + 0.88, y + 0.55);
  sp.y += 0.24 * sp.x;
  float saddleNoise = 0.85 + 0.3 * vnoise(skin.xy * 3.8);
  float saddle = ellipseSoft(sp, vec2(0.0, 0.0), vec2(0.72, 0.19), 0.55, 1.08) * isBody * saddleNoise;
  // Soften saddle edge toward flank
  saddle *= smoothstep(-0.05, 0.22, z);

  // Micro skin variation, subtle natural flank rake marks on adults
  float grain = (vnoise(vec2(x * 7.5 + z * 4.0, y * 11.0)) - 0.5) * 0.035;
  float micro = (vnoise(skin.xz * 26.0 + skin.y * 19.0) - 0.5) * 0.018;
  float scar = 0.0;
  if (variant < 1.5 && isBody > 0.5 && z > 0.25) {
    float s1 = smoothstep(0.012, 0.002, abs(y + 0.08 - (x + 0.35) * 0.55)) * smoothstep(-0.7, -0.25, x) * smoothstep(0.05, -0.25, x);
    float s2 = smoothstep(0.011, 0.002, abs(y + 0.14 - (x + 0.30) * 0.55)) * smoothstep(-0.66, -0.22, x) * smoothstep(0.08, -0.22, x);
    scar = (s1 + s2) * 0.24;
  }

  // Deep obsidian-indigo-slate skin (rich dark wet black, never washed out or crushed!)
  vec3 blackTone = vec3(0.014, 0.029, 0.048) + vec3(0.010, 0.017, 0.025) * (grain + micro);
  // Warm cream-ivory markings on calf, cool pearl-ivory on adults
  vec3 whiteBase = mix(vec3(0.84, 0.89, 0.88), vec3(0.92, 0.88, 0.78), step(1.5, variant) * (1.0 - step(2.5, variant)));
  vec3 skinColor = mix(blackTone, whiteBase + grain * 0.22, whiteMask);
  // Subtle pewter-blue saddle patch
  skinColor = mix(skinColor, vec3(0.24, 0.34, 0.38), saddle * 0.62);
  // Gentle adult scars
  skinColor += vec3(0.12, 0.16, 0.18) * scar;

  // Glossy dark eye & subtle wet mouth crease
  float eyePos = ellipseSoft(skin.xy, vec2(1.94, -0.025), vec2(0.048, 0.030), 0.55, 1.0) * smoothstep(0.24, 0.42, z) * isBody;
  float eyeGlint = ellipseSoft(skin.xy, vec2(1.955, -0.038), vec2(0.015, 0.011), 0.2, 1.0) * smoothstep(0.24, 0.42, z) * isBody;
  float mouthLine = (1.0 - smoothstep(0.008, 0.038, abs(y - (0.095 - 0.072 * (x - 1.92)))))
    * smoothstep(1.86, 2.04, x) * smoothstep(2.62, 2.48, x) * isBody;
  // Subtle blowhole ridge on dorsal melon
  float blowhole = ellipseSoft(skin.xz, vec2(1.52, 0.0), vec2(0.09, 0.055), 0.3, 1.0) * smoothstep(-0.35, -0.58, y) * isBody;

  skinColor *= 1.0 - 0.84 * max(eyePos, mouthLine * 0.78);
  skinColor *= 1.0 - 0.55 * blowhole;

  // --- Environment-driven physically convincing wet lighting ---
  float depth = water.x;
  float pool = water.y;
  float other = water.z;
  float coast = env.x;
  float abyss = env.y;
  float t = env.z;

  // Primary light direction shifts subtly per domain
  vec3 sunDir = normalize(mix(vec3(-0.38, -0.88, 0.44), vec3(0.45, -0.80, 0.38), coast * 0.65));
  sunDir = normalize(mix(sunDir, vec3(-0.18, -0.92, 0.34), pool));
  sunDir = normalize(mix(sunDir, vec3(0.22, -0.86, 0.45), other));

  vec3 H = normalize(sunDir + V);
  float ndl = max(0.0, dot(N, sunDir));
  float wrapSun = max(0.0, (dot(N, sunDir) + 0.35) / 1.35);
  float fresnel = pow(max(0.0, 1.0 - abs(dot(N, V))), 2.6);
  float rimTop = fresnel * smoothstep(-0.35, 0.95, -N.y);
  float rimSide = fresnel * (0.45 + 0.55 * smoothstep(-0.5, 0.7, N.z * 0.4 + 0.3));
  float rimBottom = fresnel * smoothstep(-0.15, 0.9, N.y);

  // Dual-lobe wet cetacean specular
  float specBroad = pow(max(0.0, dot(N, H)), 14.0);
  float specCrisp = pow(max(0.0, dot(N, H)), 72.0);
  float eyeSpec = eyeGlint * 1.15;

  // Subtle world-space caustic projection strictly onto upper-facing wet surfaces
  float topFacing = smoothstep(-0.15, 0.85, -N.y);
  vec2 uv = (origin + worldPos.xy + vec2(0.4*worldPos.z,worldPos.z)) / 6.0;
  float cVal = texture2D(lace,uv + vec2(t*0.049,-t*0.033)).a
             + 0.55*texture2D(lace,uv.yx*1.37 - t*0.024).a;
  float caustic = cVal * topFacing * water.w;

  // Domain-matched color palette for key light, rim, bounce & shadow tint
  vec3 ambientTint = vec3(0.11, 0.22, 0.29);
  vec3 keyColor = vec3(0.82, 0.95, 0.96);
  vec3 rimColor = vec3(0.32, 0.78, 0.86);
  vec3 bounceColor = vec3(0.10, 0.26, 0.30);

  // The Pool: sterile cool cyan water + warm amber halogen gallery top rim
  ambientTint = mix(ambientTint, vec3(0.12, 0.22, 0.25), pool);
  keyColor = mix(keyColor, vec3(0.76, 0.92, 0.90), pool);
  rimColor = mix(rimColor, vec3(0.88, 0.76, 0.56), pool * 0.48);
  bounceColor = mix(bounceColor, vec3(0.16, 0.32, 0.33), pool);

  // The Living Coast: golden-sun surface warmth + bright emerald-teal bounce
  ambientTint = mix(ambientTint, vec3(0.10, 0.26, 0.31), coast);
  keyColor = mix(keyColor, vec3(1.0, 0.94, 0.78), coast * 0.75);
  rimColor = mix(rimColor, vec3(0.45, 0.92, 0.88), coast * 0.7);
  bounceColor = mix(bounceColor, vec3(0.14, 0.36, 0.34), coast);

  // The Abyss: deep midnight indigo + selective cold bioluminescent cyan edge
  ambientTint = mix(ambientTint, vec3(0.055, 0.115, 0.17), abyss);
  keyColor = mix(keyColor, vec3(0.36, 0.70, 0.84), abyss);
  rimColor = mix(rimColor, vec3(0.28, 0.88, 0.96), abyss);
  bounceColor = mix(bounceColor, vec3(0.04, 0.16, 0.24), abyss);

  // The Other Sea: breathtaking warm rose-gold & amber key against sapphire mist
  ambientTint = mix(ambientTint, vec3(0.12, 0.15, 0.24), other);
  keyColor = mix(keyColor, vec3(1.0, 0.82, 0.58), other * 0.92);
  rimColor = mix(rimColor, vec3(1.0, 0.74, 0.46), other * 0.95);
  bounceColor = mix(bounceColor, vec3(0.16, 0.22, 0.34), other);

  // Depth red-channel absorption (Beer-Lambert inspired)
  vec3 waterAbsorb = vec3(
    mix(1.0, 0.42, depth * (1.0 - other * 0.65)),
    mix(1.0, 0.84, depth * (1.0 - other * 0.3)),
    mix(1.0, 0.96, depth * 0.5)
  );
  float atten = 1.0 - depth * 0.34 * (1.0 - other * 0.55 - abyss * 0.25);

  // Base diffuse + hemisphere bounce so the animal always has sculpted 3D mass
  vec3 col = skinColor * (ambientTint * 2.2 + keyColor * wrapSun * 0.72 * waterAbsorb);
  // Upward seafloor/water bounce lifting the dark belly & lower flanks
  col += skinColor * bounceColor * (0.45 + 0.55 * smoothstep(-0.2, 0.9, N.y)) * 1.35;
  col += bounceColor * rimBottom * 0.42;

  // Wet dual-lobe specular + subtle flowing caustic ribbons (softened on dorsal & pectoral fins)
  float skinGloss = mix(1.0, 0.56, whiteMask);
  float finSpecFade = 1.0 - isPec * 0.45;
  col += keyColor * (specBroad * 0.15 + specCrisp * 0.48) * skinGloss * finSpecFade * atten;
  col += keyColor * caustic * (0.14 + 0.22 * (1.0 - whiteMask)) * (1.0 - isDorsal * 0.58 - isPec * 0.68) * waterAbsorb;
  col += vec3(0.95, 0.98, 1.0) * eyeSpec;

  // Expressive Fresnel rim light separating the dark predator from every backdrop
  col += rimColor * (rimTop * 0.58 + rimSide * 0.20) * (0.72 + 0.28 * atten);

  // Subtle subsurface translucency along thin trailing edges of dorsal, pectorals & flukes
  float finThin = (isDorsal + isPec * 0.55 + isFluke * 0.85) * smoothstep(-0.08, 0.95, -N.y * 0.4 + 0.4);
  float backEdge = pow(max(0.0, 1.0 - abs(dot(N, V))), 2.3);
  col += mix(rimColor, keyColor, 0.5) * finThin * backEdge * 0.20 * atten;

  // Echolocation & supernatural bioluminescent resonance (pose.w)
  float echoRim = pow(max(0.0, 1.0 - abs(dot(N, V))), 1.8);
  vec3 echoColor = mix(vec3(0.32, 0.94, 0.98), vec3(1.0, 0.86, 0.56), other);
  col += echoColor * echoRim * pose.w * 0.85;
  col += echoColor * wrapSun * pose.w * 0.14;

  // Spectral golden-aqua subtle glow for the ancient/lost singer variant
  if (variant > 2.5) {
    col += vec3(0.98, 0.82, 0.46) * (rimTop * 0.5 + backEdge * 0.35);
  }

  // Gentle soft aerial/water perspective glaze so the orca sits physically in the water column
  vec3 mist = mix(vec3(0.04, 0.16, 0.22), vec3(0.02, 0.08, 0.14), abyss);
  mist = mix(mist, vec3(0.09, 0.20, 0.22), pool);
  mist = mix(mist, vec3(0.14, 0.16, 0.20), other * 0.65);
  float hazeAmt = clamp(depth * 0.14 + abyss * 0.10, 0.0, 0.24);
  col = mix(col, mist + col * 0.55, hazeAmt);

  col += vec3(0.24,0.76,0.95)*abyss*(0.37*fresnel+0.24*whiteMask);
  col += vec3(1.0,0.56,0.25)*other*rimBottom*0.68;
  col += reflected * (0.52*rimBottom + 0.21*fresnel + 0.17*whiteMask);
  // Tide-driven dapple, a moving cast shadow and reflected sky.
  float beam = smoothstep(-0.65,0.9,sin((origin.x+worldPos.x)*0.83 - env.z*1.71 + worldPos.y*.41));
  col += topFacing*vec3(.97,.78,.37)*sunbeam.x*(.12+.36*beam)*(.32+cVal);
  col += vec3(1.,.41,.29)*sunbeam.y*(.4*rimTop+.17*topFacing);
  col *= 1.-.35*sunbeam.z;
  col += vec3(1.,.71,.38)*sunbeam.w*(.45*rimTop+.22*specBroad);
  // Subtle filmic shoulder rolloff to avoid harsh specular clipping
  col = col / (col + vec3(0.88)) * 1.48;

  // Soft edge anti-alias feathering keeps silhouettes crisp against bright water
  gl_FragColor = vec4(col, 1.0);
}
`

export function meshOrca(map: HTMLCanvasElement, s: Float64Array) {
  const tile = document.createElement('canvas')
  const gl = tile.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl) return null
  let lost = false
  tile.addEventListener('webglcontextlost', () => {
    lost = true
  })
  const gpu = gl

  function shader(type: number, source: string) {
    const result = gpu.createShader(type)!
    gpu.shaderSource(result, source)
    gpu.compileShader(result)
    if (!gpu.getShaderParameter(result, gpu.COMPILE_STATUS))
      throw Error(gpu.getShaderInfoLog(result) ?? '')
    return result
  }

  const program = gl.createProgram()!
  try {
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex))
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) ?? '')
  } catch (error) {
    console.warn('Orca mesh unavailable', error)
    return null
  }

  gl.useProgram(program)
  const { vertices, indices } = buildOrcaMesh()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  for (const [name, size, offset] of [
    ['point', 3, 0],
    ['normal', 3, 12],
    ['part', 1, 24],
  ] as const) {
    const at = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, size, gl.FLOAT, false, 28, offset)
  }

  const uRig = gl.getUniformLocation(program, 'rig')
  const uBeam = gl.getUniformLocation(program, 'sunbeam')
  const uReflected = gl.getUniformLocation(program, 'reflected')
  const uOrigin = gl.getUniformLocation(program, 'origin')
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map)
  gl.generateMipmap(gl.TEXTURE_2D)
  tile.width = tile.height = 320
  const uPose = gl.getUniformLocation(program, 'pose')
  const uTurn = gl.getUniformLocation(program, 'turn')
  const uWater = gl.getUniformLocation(program, 'water')
  const uEnv = gl.getUniformLocation(program, 'env')

  gl.enable(gl.DEPTH_TEST)
  gl.clearColor(0, 0, 0, 0)

  let state: LightState = { low: false, pool: 0, coast: 0, abyss: 0, other: 0 }
  let time = 0

  const draw: OrcaDraw = (
    c,
    x,
    y,
    scale,
    face,
    pitch,
    phase,
    effort,
    bank,
    brake,
    light,
    variant = 0,
  ) => {
    if (lost || gl.isContextLost()) {
      return painted(c, x, y, scale, face, pitch, phase, effort, bank, brake, light)
    }
    const size = scale * 8.3
    const m = c.getTransform()
    const pxSize = Math.abs(m.a) * size
    const X = m.a * x + m.e,
      Y = m.d * y + m.f
    if (
      !m.b &&
      !m.c &&
      (X < -pxSize / 2 ||
        X > c.canvas.width + pxSize / 2 ||
        Y < -pxSize / 2 ||
        Y > c.canvas.height + pxSize / 2)
    )
      return
    // At procession distance, a full offscreen GL pass costs more than the
    // few visible pixels can resolve. Always keep the player spatial.
    if (variant !== 0 && x > 820 && pxSize < 92)
      return painted(c, x, y, scale, face, pitch, phase, effort, bank, brake, light)
    const resolution = state.low
      ? pxSize > 160
        ? 192
        : 144
      : pxSize > 260
        ? 320
        : pxSize > 160
          ? 256
          : 192
    const active = variant === 0 && scale === 1
    gl.uniform4f(uRig, s[500], s[501], s[502], active ? 0.82 : 0)
    gl.uniform2f(uOrigin, x, y)
    const band = (a: number, b: number) => Math.min(1, Math.max(0, Math.min(x - a, b - x) / 16))
    const heat = band(951, 1100) + band(1230, 1394) + band(1650, 1834) + band(1890, 2040)
    const polar = band(673, 820) + band(1090, 1245) + band(1500, 1660) + band(1810, 1920)
    gl.uniform3f(
      uReflected,
      0.82 * heat + 0.08 * polar,
      0.34 * heat + 0.52 * polar,
      0.13 * heat + 0.83 * polar,
    )
    if (active) {
      brake = s[504]
      bank -= s[503] * 0.25
    }
    gl.viewport(0, 0, resolution, resolution)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const depth = Math.max(0, Math.min(1, y / 62))
    const causticStrength = state.low
      ? 0
      : Math.max(0, 1 - y / 22) *
        (1 - state.abyss * 0.9) *
        (0.65 + state.pool * 0.35 + state.coast * 0.35)
    const flow = state.tide
    gl.uniform4f(
      uBeam,
      (flow?.[7] ?? 0) * Math.max(0, 1 - depth * 2),
      flow?.[4] ?? 0,
      flow?.[3] ?? 0,
      flow?.[5] ? flow[6] + flow[2] * 0.55 : 0,
    )
    gl.uniform4f(uPose, phase, effort, brake, light)
    gl.uniform4f(uTurn, face, pitch * face, bank, variant)
    gl.uniform4f(uWater, depth, state.pool, state.other, causticStrength)
    gl.uniform4f(uEnv, state.coast, state.abyss, time, variant)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    c.drawImage(
      tile,
      0,
      320 - resolution,
      resolution,
      resolution,
      x - size / 2,
      y - size / 2,
      size,
      size,
    )
  }

  return {
    draw,
    light(next: LightState, clock: number) {
      state = next
      time = clock
    },
  }
}
