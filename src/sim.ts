export type Input = {
  x: number
  y: number
  boost: number
  brake: number
  ping: boolean
  call: boolean
}
type Sea = {
  memory: WebAssembly.Memory
  __wasm_call_ctors(): void
  optics(
    p: number,
    n: number,
    left: number,
    span: number,
    t: number,
    energy: number,
    age: number,
    source: number,
    power: number,
  ): void
  procession(out: number, n: number, s: number, len: number): void
  cantus(out: number, n: number, colour: number): void
  blood_alloc(size: number, alignment: number): number
  step(
    ptr: number,
    len: number,
    x: number,
    y: number,
    power: number,
    brake: number,
    ping: number,
    call: number,
  ): void
  reset(ptr: number, len: number): void
  ledge(i: number, field: number): number
  floor_at(x: number): number
  roof_at(x: number): number
  resume(p: number, len: number, stage: number): void
}
// ABI in metres, seconds, radians. Every value is written by Blood.
export const enum S {
  X,
  Y,
  VX,
  VY,
  Face,
  Pitch,
  Air,
  Flying,
  Time,
  Gate,
  BallX,
  BallY,
  BallVX,
  BallVY,
  PingX,
  PingY,
  PingAge,
  HitX,
  HitY,
  Material,
  CallAge,
  FriendX,
  FriendY,
  Met,
  Following,
  ReplyAge,
  Crossing,
  Launch,
  Entry,
  Impact,
  Bump,
  Breath,
  Delay,
  CallX,
  CallY,
  Current,
  Effort,
  Phase,
  FriendVX,
  FriendVY,
  ReplyX,
  ReplyY,
  FishHit,
  Stage = 108,
  Net,
  Bones,
  Open,
  Cue,
  Haunt,
  First,
  Second,
  HunterX,
  HunterY,
  Hunt,
  HuntTime,
  AimX,
  AimY,
  ChargeX,
  ChargeY,
  HitAge,
  Shatter,
  Finale,
  CalfX = 129,
  CalfY,
  CalfSpeed,
  CalfCall,
  Fracture = 135,
  Home,
  Leap,
  SpiralX = 144,
  SpiralSpeed,
  SealX,
  SealY,
  SealTap,
  Shaft,
  PassageTime = 160,
  PartnerLeap,
  SingerFree,
  RibGap,
  Alert,
  GlassOpen,
  Pursuer,
  Rebound,
  Tide,
  Chorus,
  Witness,
  GazeTime,
  GazeY,
  SeamY,
  FalseEcho,
  TrueEcho,
  SeamDelay,
  Exposed,
  Giant,
  CaptureTime,
  CaptureDepth,
}
export function stick(x: number, y: number) {
  const r = Math.hypot(x, y),
    k = r <= 0.16 ? 0 : Math.min(1, (r - 0.16) / 0.84) / r
  return [x * k, y * k]
}
export function simulation(wasm: BufferSource) {
  const api = new WebAssembly.Instance(new WebAssembly.Module(wasm)).exports as unknown as Sea
  api.__wasm_call_ctors()
  const slots = 512
  const p = api.blood_alloc(slots * 8, 16)
  const field = api.blood_alloc(771 * 8, 16)
  const flock = api.blood_alloc(1582 * 8, 16)
  const samples = api.blood_alloc(72000 * 4, 16)
  if (!p || !field || !flock || !samples) throw Error('Unable to allocate the Blood simulation')
  const s = new Float64Array(api.memory.buffer, p, slots)
  const v = new Float64Array(api.memory.buffer, field, 771)
  function optics(left: number, span: number, t: number, energy: number) {
    api.optics(field, v.length, left, span, t, energy, s[506], s[507], s[508])
    return v
  }
  const choir = new Float64Array(api.memory.buffer, flock, 1582)
  function procession() {
    api.procession(flock, choir.length, p, slots)
    return choir
  }
  function cantus(colour: number) {
    api.cantus(samples, 72000, colour)
    return new Float32Array(api.memory.buffer, samples, 72000).slice()
  }
  let accumulator = 0
  function reset() {
    api.reset(p, slots)
    accumulator = 0
  }
  reset()
  function advance(seconds: number, input: Input, events: () => void) {
    accumulator += Math.min(0.25, seconds) * 120
    while (accumulator >= 1 - 1e-9) {
      api.step(p, slots, input.x, input.y, input.boost, input.brake, +input.ping, +input.call)
      input.ping = input.call = false
      events()
      accumulator--
    }
  }
  function resume(stage: number) {
    api.resume(p, slots, stage)
    accumulator = 0
  }
  const ledges: number[][] = []
  for (let i = 0; api.ledge(i, 0) >= 0; i++) {
    const [a, b, y, h] = [0, 1, 2, 3].map((j) => api.ledge(i, j))
    ledges.push([a, b, y, h - y])
  }
  return {
    procession,
    cantus,
    optics,
    ledges,
    s,
    reset,
    advance,
    resume,
    floor: api.floor_at,
    roof: api.roof_at,
  }
}
export type World = ReturnType<typeof simulation>
