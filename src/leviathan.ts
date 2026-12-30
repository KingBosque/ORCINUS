// Local axes in metres. Positive x toward rostrum, y down, z toward viewer.
// Cross sections are deliberately asymmetric at the throat and flukes.
type Ring = [number, number, number, number, number]
function anatomy() {
  const data: number[] = [],
    indices: number[] = []
  function loft(stations: Ring[], part: number, axis: 0 | 1 | 2, segments = 24) {
    const base = data.length / 7
    const points: number[][] = []
    for (const [x, y, z, a, b] of stations)
      for (let j = 0; j < segments; j++) {
        const theta = (j * 2 * Math.PI) / segments,
          u = Math.cos(theta) * a,
          w = Math.sin(theta) * b
        points.push(
          axis === 0 ? [x, y + u, z + w] : axis === 1 ? [x + u, y, z + w] : [x + u, y + w, z],
        )
      }
    for (let i = 0; i < points.length; i++) {
      const row = i - (i % segments)
      const next = row + ((i + 1) % segments),
        prev = row + ((i + segments - 1) % segments)
      const across = points[next].map((v, j) => v - points[prev][j])
      const along = points[i + segments] ?? points[i],
        back = points[i - segments] ?? points[i]
      const [a, b, c] = along.map((v, j) => v - back[j])
      const [d, e, f] = across
      const normal = [e * c - f * b, f * a - d * c, d * b - e * a]
      const norm = Math.hypot(...normal) || 1
      data.push(...points[i], ...normal.map((v) => (axis === 1 ? -v : v) / norm), part)
      if (i >= segments)
        indices.push(
          base + i,
          base + next,
          base + i - segments,
          base + next,
          base + next - segments,
          base + i - segments,
        )
    }
  }
  loft(
    [
      [-10.9, 0, 0, 0.04, 0.1],
      [-10.4, 0, 0, 0.21, 0.33],
      [-9.5, 0, 0, 0.36, 0.36],
      [-8, 0, 0, 0.56, 0.46],
      [-6, 0, 0, 0.97, 0.82],
      [-4.8, 0, 0, 1.21, 1.05],
      [-3, 0.08, 0, 1.53, 1.43],
      [-1, 0.13, 0, 1.89, 1.69],
      [0.7, 0.17, 0, 2.06, 1.9],
      [2, 0.16, 0, 2.12, 1.96],
      [3.3, 0.16, 0, 2.07, 1.92],
      [4.4, 0.15, 0, 1.89, 1.86],
      [5.6, 0.12, 0, 1.73, 1.82],
      [7, 0.06, 0, 1.53, 1.63],
      [8.3, -0.08, 0, 1.26, 1.34],
      [9.15, -0.27, 0, 0.92, 1.02],
      [9.64, -0.43, 0, 0.52, 0.71],
      [9.89, -0.52, 0, 0.26, 0.41],
      [9.94, -0.52, 0, 0.04, 0.03],
    ],
    0,
    0,
    44,
  )
  loft(
    [
      [-6, -1.99, 0, 0.015, 0.015],
      [-5.73, -1.89, 0, 0.21, 0.076],
      [-5.55, -1.58, 0, 0.26, 0.12],
      [-5.28, -1.24, 0, 0.53, 0.18],
      [-5.36, -0.79, 0, 1.41, 0.35],
    ],
    1,
    1,
  )
  for (const sign of [-1, 1]) {
    const arm: Ring[] = [
      [2.42, 0.69, 1.44, 0.3, 0.25],
      [2.12, 0.96, 1.81, 0.7, 0.35],
      [1.57, 1.36, 2.39, 1.18, 0.31],
      [0.47, 2.09, 3.14, 1.32, 0.27],
      [-0.86, 2.86, 3.7, 1.15, 0.22],
      [-2.36, 3.66, 4.04, 0.8, 0.16],
      [-3.47, 4.12, 4.08, 0.39, 0.09],
      [-4.04, 4.36, 4.11, 0.02, 0.02],
    ]
    loft(
      arm.map(([x, y, z, r, h]) => [x, y, z * sign, r, h]),
      2,
      1,
    )
    const wing: Ring[] = [
      [-11.1, 0, 0, 1, 0.16],
      [-11.34, 0.02, 0.39, 1.24, 0.24],
      [-11.52, 0, 1.16, 1.16, 0.21],
      [-11.97, 0.02, 2.09, 0.86, 0.16],
      [-12.59, 0.24, 2.95, 0.54, 0.12],
      [-13.21, 0.45, 3.56, 0.22, 0.07],
      [-13.48, 0.56, 3.74, 0.03, 0.01],
    ]
    loft(
      wing.map(([x, y, z, r, h]) => [x, y, z * sign, r, h] as Ring).sort((a, b) => a[2] - b[2]),
      3,
      2,
    )
  }
  return { data: new Float32Array(data), indices: new Uint16Array(indices) }
}
const vert = `
attribute vec3 pos,normal;
attribute float part;
uniform vec4 pose;
varying vec3 local,n;
varying float region;
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 local=pos;region=part;vec3 p=pos;vec3 q=normal;
 float h=clamp((-p.x-1.)/9.3,0.,1.);
 p.y+=h*h*pose.y*2.75;
 q.x+=q.y*.59*h*pose.y;
 if(part>2.5){
  p.x+=10.3;p.y-=pose.y*2.75;
  mat2 hinge=spin(.56*(pose.y-pose.z));p.xy=hinge*p.xy;q.xy=hinge*q.xy;
  p.x-=10.3;p.y+=pose.y*2.75;
 }else if(part>1.5){
  mat2 sweep=spin(.17*sin(pose.x+sign(p.z))-.18*pose.w);
  p.xy=sweep*(p.xy-vec2(2.,.7))+vec2(2.,.7);q.xy=sweep*q.xy;
 }
 float bank=.22*sin(pose.x*.78)+.17*pose.w+.24*h;
 p.yz=spin(bank)*p.yz;q.yz=spin(bank)*q.yz;
 p.xz=spin(.13*cos(pose.x*.55))*p.xz;q.xz=spin(.13*cos(pose.x*.55))*q.xz;
 n=q;
 gl_Position=vec4((p.x+1.5)/13.,-p.y/7.,-p.z/12.,1.);
}`
const frag = `
precision highp float;
varying vec3 local,n;varying float region;
uniform vec4 pose;
uniform float memory;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec3 N=normalize(n);
 vec2 P=local.xy+vec2(.17,.24)*local.z;
 float x=local.x,y=local.y;
 float rim=pow(1.-max(0.,N.z),2.);
 float top=max(0.,-N.y);
 float grain=noise(P*53.);
 float cloud=noise(P*2.8)+.32*noise(P*11.)+.19*grain;
 float scar=smoothstep(.66,.87,noise(P*vec2(.48,6.)+.25*cloud));
 vec3 light=mix(vec3(1.,.62,.34),vec3(1.,.83,.6),memory);
 vec3 skin=mix(vec3(.048,.098,.17),vec3(.23,.32,.41),cloud*.64);
 skin+=vec3(.11,.1,.072)*scar*(.36+grain);
 float jaw=-.45+.112*(9.9-x)+.047*sin(x*1.35);
 float chin=smoothstep(jaw-.02,jaw+.05,y)*smoothstep(.6,5.,x);
 if(region<.5){
  float belly=smoothstep(.55,1.35,y-.25*cloud);
  float pleat=sin(47.*(y-jaw)/max(.55,1.+.16*(5.-x))+.25*cloud);
  skin=mix(skin,vec3(.64,.72,.69)*(.67+.16*cloud+.16*pleat),max(.87*chin,belly*.74));
  skin*=1.-.83*(1.-smoothstep(.012,.071,abs(y-jaw)))*smoothstep(4.,5.5,x);
  skin+=.38*smoothstep(.91,1.21,cloud)*smoothstep(3.8,7.,x);
 }else if(region>1.5&&region<2.5){
  skin+=vec3(.42,.5,.48)*smoothstep(.27,.65,N.x+.2*cloud);
 }
 vec3 col=skin*(.7+.44*top)+vec3(.025,.055,.09);
 col+=light*(.49*pow(top,3.)+.17*rim+.19*pow(max(dot(N,normalize(vec3(.22,-.94,.42))),0.),18.));
 col+=vec3(.14,.39,.51)*rim*max(0.,N.y);
 float wave=abs(sin(P.x*2.3+.87*pose.x+noise(P*2.)*2.)+cos(3.*P.y-.7*pose.x));
 col+=light*.17*top*top*(1.-smoothstep(.01,.23,wave));
 if(region<.5){
  float d=length((local.xy-vec2(4.05,.24))*vec2(.75,1.));
  col=mix(vec3(.01,.015,.035),col,smoothstep(.096,.154,d));
  col+=light*.96*(1.-smoothstep(.012,.046,length(local.xy-vec2(4.09,.208))));
 }
 col+=memory*(vec3(.16,.3,.34)+light*rim*(.23+.54*pose.w));
 gl_FragColor=vec4(col,1.);
}`
function renderer() {
  const canvas = document.createElement('canvas')
  canvas.width = 832
  canvas.height = 448
  // Keep the same shading and skeleton on software WebGL, but rasterize
  // this one translucent animal at a smaller size before compositing.
  const options = { antialias: true, alpha: true }
  let gl = canvas.getContext('webgl', { ...options, failIfMajorPerformanceCaveat: true })
  if (!gl) {
    canvas.width = 416
    canvas.height = 224
    gl = canvas.getContext('webgl', { ...options, failIfMajorPerformanceCaveat: false })
  }
  if (!gl) return null
  const program = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const sh = gl.createShader(type)!
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(sh) ?? 'whale')
    gl.attachShader(program, sh)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? 'whale link')
  gl.useProgram(program)
  const { data, indices } = anatomy()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW)
  for (const [key, k, offset] of [
    ['pos', 3, 0],
    ['normal', 3, 12],
    ['part', 1, 24],
  ] as const) {
    const a = gl.getAttribLocation(program, key)
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, k, gl.FLOAT, false, 28, offset)
  }
  const pose = gl.getUniformLocation(program, 'pose'),
    memory = gl.getUniformLocation(program, 'memory')
  gl.enable(gl.DEPTH_TEST)
  // Submit the first draw while the player is still at the menu. Some
  // drivers finish compiling only when the declared inputs are in use.
  gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
  return (c: CanvasRenderingContext2D, v: Float64Array, i: number, ghost: boolean) => {
    if (gl.isContextLost()) return false
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(pose, v[i + 3], v[i + 6], v[i + 7], v[i + 5])
    gl.uniform1f(memory, +ghost)
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
    c.drawImage(canvas, -14.5, -7, 26, 14)
    return true
  }
}
let whale: ReturnType<typeof renderer> | undefined
export function prepareWhale() {
  if (whale === undefined) {
    try {
      whale = renderer()
    } catch (err) {
      console.warn('Whale mesh unavailable', err)
      whale = null
    }
  }
}
export function spatialWhale(c: CanvasRenderingContext2D, v: Float64Array, ghost: boolean) {
  prepareWhale()
  return whale?.(c, v, 8, ghost)
}
