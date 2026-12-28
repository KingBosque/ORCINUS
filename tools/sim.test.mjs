import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
const bundle = await build({
  entryPoints: ['src/sim.ts'],
  bundle: true,
  write: false,
  format: 'esm',
})
const { simulation, stick } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const bytes = readFileSync('build/sea.wasm')
function game() {
  const g = simulation(bytes)
  const go = (
    n,
    x = 0,
    y = 0,
    boost = 0,
    brake = 0,
    events = () => {},
    ping = false,
    call = false,
  ) => {
    const i = { x, y, boost, brake, ping, call }
    for (let j = 0; j < n; j++) g.advance(1 / 120, i, events)
  }
  return { ...g, go }
}
test('Blood ABI, analog dead zone and frame independence', () => {
  assert.deepEqual(stick(0.1, 0), [0, 0])
  assert.ok(Math.abs(Math.hypot(...stick(1, 1)) - 1) < 1e-6)
  const run = (f) => {
    const g = game()
    for (let j = 0; j < 4 * f; j++) g.advance(1 / f, { x: 1, y: 0, boost: 1, brake: 0 }, () => {})
    return g.s
  }
  assert.deepEqual(run(30), run(144))
  assert.ok(run(60)[0] > 40)
})
test('coast retains speed, brake cuts it, reverse changes heading', () => {
  const a = game(),
    b = game()
  for (const g of [a, b]) g.go(60, 1, 0, 1)
  a.go(45)
  b.go(45, 0, 0, 0, 1)
  assert.ok(a.s[2] > 8 && b.s[2] < 2)
  a.go(100, -1)
  assert.equal(a.s[4], -1)
})
test('gentle surfacing, breach, air commitment and impact', () => {
  const a = game()
  a.go(240, 0, -1)
  assert.equal(a.s[7], 0)
  assert.equal(a.s[6], 1)
  const b = game()
  b.go(110, 0, -1, 1)
  assert.equal(b.s[7], 1)
  b.go(90, 1)
  assert.equal(b.s[2], 0)
  assert.ok(b.s[1] < -5)
  let entry = 0
  b.go(220, 0, 0, 0, 0, () => (entry += b.s[28]))
  assert.ok(entry > 10)
})
test('ball impulse and wall collision', () => {
  const a = game()
  a.s[1] = 3.4
  let hit = 0
  a.go(95, 1, 0, 1, 0, () => (hit += a.s[30]))
  assert.ok(hit > 8 && a.s[10] > 23)
  a.go(300, -1, 0, 1)
  assert.ok(a.s[0] > 2.5 && a.s[0] < 3)
})
test('breath depletes, recovers and exhaustion returns to surface', () => {
  const a = game()
  a.go(9000)
  assert.ok(a.s[6] < 0.26)
  a.go(200, 0, -1)
  assert.equal(a.s[6], 1)
  const b = game()
  let resets = 0
  b.go(12500, 0, 0, 0, 0, () => {
    if (b.s[31] === 2) resets++
  })
  assert.equal(resets, 1)
  b.s[0] = 150
  b.s[1] = 41
  b.s[6] = 0.2
  b.go(600)
  assert.ok(b.s[6] > 0.9)
})
test('echo timing, release, delayed answer and companion', () => {
  const a = game()
  a.go(1, 0, 0, 0, 0, () => {}, true)
  assert.equal(a.s[19], 2)
  assert.equal(a.s[32], 20 / 33)
  a.go(480, 1, 0, 1)
  assert.equal(a.s[9], 1)
  a.go(1, 0, 0, 0, 0, () => {}, false, true)
  assert.ok(a.s[25] < 0)
  a.go(280)
  assert.ok(a.s[25] > 0 && a.s[40] > 33)
})
test('60,000 ticks of changing input stay finite and inside the basin', () => {
  const a = game(),
    s = a.s
  for (let j = 0; j < 1000; j++) {
    a.go(60, Math.cos(j * 0.11), Math.sin(j * 0.29), j % 2, j % 7 === 0 ? 1 : 0, () => {
      assert.ok(s[0] >= 0 && s[0] <= 200 && s[1] < a.floor(s[0]) + 0.2)
    })
    assert.ok(s.every(Number.isFinite))
  }
})
test('a head-on strike drives a fish away with retained velocity', () => {
  const a = game(),
    s = a.s
  s[0] = 73.9
  s[1] = 8
  s[2] = 13
  s[9] = 1
  a.go(1, 1, 0, 1)
  assert.ok(s[42] > 10 && s[50] > 13)
  a.go(10)
  assert.ok(s[48] > 78)
})
