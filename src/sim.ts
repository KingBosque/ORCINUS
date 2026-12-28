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
  floor_at(x: number): number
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
}
export function stick(x: number, y: number) {
  const r = Math.hypot(x, y),
    k = r <= 0.16 ? 0 : Math.min(1, (r - 0.16) / 0.84) / r
  return [x * k, y * k]
}
export function simulation(wasm: BufferSource) {
  const api = new WebAssembly.Instance(new WebAssembly.Module(wasm)).exports as unknown as Sea
  api.__wasm_call_ctors()
  const p = api.blood_alloc(108 * 8, 16)
  if (!p) throw Error('Unable to allocate the Blood simulation')
  const s = new Float64Array(api.memory.buffer, p, 108)
  let accumulator = 0
  function reset() {
    api.reset(p, 108)
    accumulator = 0
  }
  reset()
  function advance(seconds: number, input: Input, events: () => void) {
    accumulator += Math.min(0.25, seconds) * 120
    while (accumulator >= 1 - 1e-9) {
      api.step(p, 108, input.x, input.y, input.boost, input.brake, +input.ping, +input.call)
      input.ping = input.call = false
      events()
      accumulator--
    }
  }
  return { s, reset, advance, floor: api.floor_at }
}
export type World = ReturnType<typeof simulation>
