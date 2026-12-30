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
  b.resume(5)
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
      assert.ok(s[0] >= 0 && s[0] <= 862 && s[1] < a.floor(s[0]) + 0.2)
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
import { route } from './route.mjs'
test('ordinary inputs can reach the Far Shore from the pool', () => {
  const path = route(game())
  console.log('Journey seconds', path.length / 10)
})
test('slow ascent stops under thin ice, an upward strike opens it', () => {
  const { s, go, resume } = game()
  resume(9)
  s[0] = 755
  s[1] = 18
  go(400, 0, -1)
  assert.equal(s[108], 9)
  assert.ok(s[1] >= 3)
  go(155, 0, 1, 1)
  go(270, 0, -1, 1) // deeper run-up now that the basin floor drops away
  assert.equal(s[108], 10)
  assert.ok(s[130] < 7)
})
test('a call alone cannot open the whale fall and a pulse has travel time', () => {
  const { s, go, resume } = game()
  resume(4)
  s[205] = 1
  s[0] = 285
  s[1] = 53
  go(300, 0, 0, 0, 1, () => {}, false, true)
  assert.equal(s[111], 0)
  go(3, 0, 0, 0, 1, () => {}, true)
  assert.equal(s[110], 0)
  go(90)
  assert.equal(s[110], 1)
  go(1, 0, 0, 0, 0, () => {}, false, true)
  assert.equal(s[111], 1)
})
test('a hunter hit knocks the player back and leaves amber intact', () => {
  const { s, go, resume } = game()
  resume(6)
  s[0] = 535
  s[1] = 43
  go(120, 0, 0, 0, 1)
  go(1, 0, 0, 0, 1, () => {}, false, true)
  let hit = false
  go(320, 0, 0, 0, 0, () => {
    if (s[124] === 0 && s[2] < -15) hit = true
  })
  assert.ok(hit)
  assert.equal(s[108], 6)
})
test('all chapter resumes are navigable and retain unlocked passages', () => {
  const { s, go, resume, floor } = game()
  for (let stage = 1; stage <= 21; stage++) {
    resume(stage)
    go(90)
    assert.equal(s[108], stage)
    assert.ok(s.every(Number.isFinite) && s[1] < floor(s[0]))
    assert.equal(s[9], 1)
    if (stage >= 6) assert.equal(s[114] + s[115], 2)
  }
})
test('breathing resumes on the living side of the ice passage', () => {
  const { s, go, resume } = game()
  resume(8)
  s[6] = 0.25
  go(610)
  assert.equal(s[6], 1)
  s[260] = 4 // migration mouth freed
  s[0] = 711
  s[1] = 14
  go(600)
  assert.ok(s[6] < 0.96)
})
test('upper storm path skips the snare', () => {
  const g = game()
  route(g, true)
  assert.equal(g.s[43], 0)
  assert.ok(g.s[0] >= 234)
})
test('countercharge, spiral drive and seal-assisted ascent reach Homecoming', () => {
  const g = game()
  route(g, false, true)
  assert.equal(g.s[108], 21)
  assert.equal(g.s[148], 1)
})
test('a wrong-side ping drives the spiral west and can be corrected', () => {
  const { s, resume, go } = game()
  resume(6)
  s[118] = 4
  s[144] = 500
  s[0] = 510
  s[1] = 43
  go(250, 0, 0, 0, 1, undefined, true)
  assert.equal(s[144], 483)
  s[0] = 474
  go(10, 0, 0, 0, 1, undefined, true)
  assert.ok(s[145] > 0)
  assert.equal(s[108], 6)
})
test('the reef resists a ping from below the spiral', () => {
  const { s, resume, go } = game()
  resume(7)
  s[144] = 582
  s[0] = 582
  s[1] = 49
  go(200, 0, 1, 1, 0, undefined, true)
  assert.equal(s[149], 0)
  assert.ok(s[1] < 58)
})
test('deep hunt and returning bluefin open a route to Homecoming', () => {
  const g = game()
  route(g, false, true, true)
  assert.equal(g.s[108], 21)
})
test('unsupported pursuit sends the bluefin below the ambush lane', () => {
  const { s, go, resume } = game()
  resume(2)
  s[0] = 80
  s[1] = 36
  go(120, 0, 0, 0, 1)
  assert.ok(s[153] < 0)
  assert.equal(s[150], 0)
  assert.equal(s[108], 2)
})
test('an upward charge alone cannot break the nursery shelf', () => {
  const { s, go, resume } = game()
  resume(5)
  s[0] = 380
  s[1] = 102
  s[150] = 1
  go(280, 0, -1, 1)
  assert.equal(s[154], 0)
  assert.ok(s[1] >= 84)
})
test('the second threshold changes breathing and the passage back restores it', () => {
  const { s, resume, go } = game()
  resume(14)
  s[1] = 15
  s[6] = 0.6
  go(360)
  assert.ok(s[6] < 0.58)
  resume(15)
  s[6] = 0.6
  go(400)
  assert.ok(s[6] > 0.99)
  resume(20)
  s[0] = 1915
  s[1] = 10
  go(360)
  assert.ok(s[6] < 0.98)
  assert.equal(s[108], 20)
})
test('the upper voice strikes back and only the lower one opens the way', () => {
  const { s, resume, go } = game()
  resume(15)
  s[0] = 1149
  s[1] = 36
  go(1, 0, 0, 0, 0, undefined, false, true)
  assert.equal(s[112], 20)
  assert.equal(s[162], 0)
  assert.ok(s[2] < -20)
  go(310, 0, 0, 0, 1)
  s[0] = 1159
  s[1] = 72
  go(1, 0, 0, 0, 0, undefined, false, true)
  assert.equal(s[162], 1)
  go(420, 0, 0, 0, 1)
  assert.equal(s[164], 0)
  go(1860, 0, 1) // slip under the teeth at cruising speed
  go(1800, 1)
  assert.equal(s[108], 16)
})
test('the bay resists an eastbound attack and opens on the return run', () => {
  const { s, resume, go } = game()
  resume(17)
  s[1] = 56
  go(900, 1, 0, 1)
  assert.equal(s[165], 0)
  assert.ok(s[0] < 1508 && s[167])
  go(680, -1, 0, 1)
  assert.equal(s[165], 1)
})
test('the migration can fail locally and a rescued whale doubles the reprieve', () => {
  const { s, resume, go } = game()
  for (const giant of [0, 1]) {
    resume(18)
    s[178] = giant
    s[0] = 1542
    go(1)
    go(480, 0, 0, 0, 1, undefined, false, true)
    assert.equal(s[168] < 1498, !!giant)
    go(1200, 0, 0, 0, 1)
    assert.equal(s[108], 18)
    assert.equal(s[168], 0)
    assert.equal(s[0], 1528)
    assert.equal(s[178], giant)
  }
})
test('staying in the gaze keeps the cage closed, and blind ramming fails', () => {
  const { s, resume, go } = game()
  resume(19)
  s[0] = 1730
  s[1] = 67
  go(505, 0, 0, 0, 1)
  assert.equal(s[170], 0)
  assert.ok(s[2] < -20)
  s[170] = 1
  s[0] = 1773
  s[1] = s[173]
  s[2] = 13
  go(1, 1, 0, 1)
  assert.ok(s[2] < 0)
  assert.equal(s[170], 1)
})
test('a hard brake produces one fluke strike, cruising and holding do not repeat', () => {
  const { s, resume, go } = game()
  resume(13)
  go(90, 1, 0, 0)
  go(1, 0, 0, 0, 1)
  assert.ok(s[181] > 1)
  go(90, 1, 0, 1)
  go(1, 0, 0, 0, 1)
  assert.equal(s[181], 0)
  assert.ok(s[182] < s[0])
  go(150, 0, 0, 0, 1)
  assert.ok(s[181] > 1)
})
test('the depth fan stops at the lip, retains its origin and sees the shaft', () => {
  const { s, resume, go } = game()
  resume(4)
  s[0] = 270
  s[1] = 13
  go(1, 0, 0, 0, 0, undefined, true)
  assert.ok(s[212] >= 11 && s[212] < 12)
  go(240, -1, 0, 1)
  assert.equal(s[14], 270)
  s[0] = 245
  go(1, 0, 0, 0, 0, undefined, true)
  assert.ok(s[212] >= 36)
})
test('the shark takes the squid unprompted and a fluke hit interrupts commitment', () => {
  const { s, resume, go } = game()
  resume(4)
  let feed = false
  go(2400, 0, 0, 0, 1, () => {
    if (s[197] > 0) feed = true
  })
  assert.ok(feed)
  go(1)
  s[0] = 263
  s[1] = 80
  s[2] = 14
  s[186] = 254
  s[187] = 80
  s[200] = 0.3
  s[188] = 21
  go(1, 0, 0, 0, 1)
  assert.equal(s[200], 0)
  assert.ok(s[191] > 4)
})
test('a call from the bones cannot abandon the separated hunter', () => {
  const { s, resume, go } = game()
  resume(4)
  s[0] = 295
  s[1] = 54
  go(150, 0, 0, 0, 1, undefined, true)
  assert.equal(s[110], 1)
  go(1, 0, 0, 0, 1, undefined, false, true)
  assert.equal(s[111], 0)
})
test('only the preserved hunt rewinds to the same positions', () => {
  const { s, resume, go } = game()
  resume(17)
  go(1)
  const start = [s[186], s[192]]
  go(630)
  assert.notDeepEqual([s[186], s[192]], start)
  for (let i = 0; i < 400 && s[201] > 0; i++) go(1)
  assert.deepEqual([s[186], s[192]], start)
})
test('braking ahead of the Borrower and the closing tide buys space', () => {
  const { s, resume, go } = game()
  resume(15)
  s[162] = 1
  s[0] = 1200
  s[166] = 1191
  s[2] = 14
  go(1, 0, 0, 0, 1)
  assert.ok(s[166] < 1170)
  resume(18)
  s[0] = 1545
  s[168] = 1537
  s[2] = 14
  go(1, 0, 0, 0, 1)
  assert.ok(s[168] < 1522)
})
test('freeing the repeating hunt steadies the seam and prolongs its echo', () => {
  for (const freed of [0, 1]) {
    const { s, resume, go } = game()
    resume(19)
    s[0] = 1754
    s[1] = 39
    s[170] = 1
    s[207] = freed
    go(125, 0, 0, 0, 1, undefined, true)
    assert.equal(s[177] > 5, !!freed)
    assert.ok(Math.abs(s[173] - 39) < (freed ? 3.1 : 8.1))
  }
})
test('deep route through four hunts, undertow and reflected call', () => {
  const g = game()
  const actions = route(g, false, true, true, true)
  assert.deepEqual([...g.s.slice(235, 239)], [1, 1, 1, 1])
  console.log('Deep journey seconds', actions.length / 10)
})
test('the new ledges stop both returning pulses and the swimming body', () => {
  const g = game()
  assert.equal(g.ledges.length, 23)
  for (const [a, b, top, h] of g.ledges) {
    assert.ok(b > a && h > 0)
    assert.ok(g.floor((a + b) / 2) > top + h, 'floor clearance ' + a)
  }
  g.resume(19)
  g.s[0] = 1735
  g.s[1] = 68
  g.go(1, 0, 1, 1, 0, undefined, true)
  assert.ok(g.s[212] >= 9 && g.s[212] < 10)
  g.go(220, 0, 1, 1)
  assert.ok(g.s[1] < 77)
})
test('the same ping reverses the pale school but living fish flee', () => {
  for (const stage of [3, 8]) {
    const g = game()
    g.resume(stage)
    g.s[43] = 7
    g.s[0] = stage === 3 ? 171 : 654
    g.s[1] = 68
    g.go(18, 0, 0, 0, 1, undefined, true)
    assert.ok(stage === 3 ? g.s[227] > 0 : g.s[227] < 0)
  }
})
test('the colony commits to a disturbance, misses a dodge and recoils from flukes', () => {
  for (const response of ['wait', 'evade', 'strike']) {
    const { s, go, resume } = game()
    resume(5)
    s[0] = 367
    s[1] = 69
    go(1, 0, 0, 0, 1, undefined, false, true)
    assert.equal(s[112], 48)
    if (response === 'strike') {
      s[2] = 13
      go(1, 1)
      go(1, 0, 0, 0, 1)
      assert.equal(s[112], 49)
    }
    let hit = false
    go(184, response === 'evade' ? 1 : 0, 0, 1, 0, () => {
      if (s[112] === 50) hit = true
    })
    assert.equal(hit, response === 'wait')
  }
})
test('shelter alone cannot open the cage, a timed reflection can', () => {
  for (const call of [false, true]) {
    const { s, go, resume } = game()
    resume(19)
    s[0] = 1730
    s[1] = 95
    s[171] = 2
    go(1, 0, 0, 0, 1, undefined, false, call)
    go(280, 0, 0, 0, 1)
    assert.equal(s[170], +call)
  }
})
test('without the pale hunt a surge stalls in the undertow', () => {
  for (const tow of [0, 1]) {
    const { s, go, resume } = game()
    resume(16)
    s[0] = 1280
    s[1] = 94
    s[236] = tow
    go(180, 1, 0, 1, 0, undefined, true)
    assert.ok(tow ? s[0] > 1296 : s[0] < 1280)
  }
})
test('an armored charge into the submerged spine exposes the spiral', () => {
  const { s, go, resume } = game()
  resume(6)
  s[0] = 535
  s[1] = 73
  s[116] = 493
  s[117] = 51
  s[118] = 2
  s[122] = 28
  s[123] = 16
  go(30)
  assert.equal(s[118], 4)
  assert.equal(s[144], 499)
})
test('only a hard tangential blow carries the block into the catch', () => {
  for (const speed of [5, 16]) {
    const { resume, s, go } = game()
    resume(3)
    s[0] = 182.5
    s[1] = 108
    s[2] = speed
    go(1, 1, 0, 1)
    assert.equal(s[112], 53)
    go(220, -1, 0, 0, 1)
    assert.equal(s[249] > 0, speed === 16)
  }
})
test('the migration predator learns to lead, but a pale decoy holds its aim', () => {
  for (const decoy of [0, 1]) {
    const { resume, s, go } = game()
    resume(8)
    s[0] = 641
    s[1] = 119
    s[268] = 2
    s[236] = decoy
    s[265] = 3
    go(1, 0, 0, 0, 0, undefined, false, true)
    assert.equal(s[260], 1)
    go(66, 0, -1, 1)
    assert.ok(decoy ? s[267] === 119 : s[267] < s[1] - 4)
    go(140)
    assert.equal(s[260], 2)
  }
})
test('a missed flank window recovers and the next pass can knock the orca away', () => {
  const { resume, s, go } = game()
  resume(8)
  s[0] = 644
  s[1] = 120
  s[260] = 3
  s[261] = 670
  s[262] = 120
  s[265] = 5.2
  go(2)
  assert.equal(s[260], 0)
  assert.equal(s[268], 1)
  go(160, 0, 0, 0, 1)
  go(1, 0, 0, 0, 1, undefined, false, true)
  let hit = false
  go(390, 0, 0, 0, 1, () => {
    if (s[112] === 56) hit = true
  })
  assert.ok(hit)
  assert.equal(s[108], 8)
})
test('the giant opens a shortcut but the white crust still needs an upward surge', () => {
  for (const helped of [0, 1]) {
    const { resume, s, go } = game()
    resume(14)
    s[178] = helped
    s[0] = 1044
    s[1] = 120
    go(1, 0, 0, 0, 1, undefined, false, true)
    assert.equal(s[275], helped)
    s[0] = 1071
    s[1] = 115
    go(25, 0, 0, 0, 1)
    assert.equal(s[274], 0)
    s[1] = 154
    go(360, 0, -1, 1)
    assert.ok(s[274] > 0)
  }
})
test('the shell punishes waiting in the path of your own decoy', () => {
  const { resume, s, go } = game()
  resume(15)
  s[0] = 1204
  s[1] = 100
  s[162] = 1
  s[166] = 1164
  s[277] = 100
  go(1, 0, 0, 0, 1, undefined, false, true)
  assert.ok(s[278] > 0)
  let caught = false
  go(460, 0, 0, 0, 1, () => {
    if (s[112] === 20) caught = true
  })
  assert.ok(caught)
  assert.equal(s[276], 0)
  assert.equal(s[278], 0)
})
test('separation stops the calf, distant calling fails, nearby recall works', () => {
  const { resume, s, go } = game()
  resume(20)
  s[0] = 1827
  s[1] = 181
  go(1, 0, 0, 0, 1, undefined, false, true)
  assert.equal(s[280], 1)
  s[0] = 1879
  go(300, 0, 0, 0, 1)
  assert.equal(s[287], 1)
  const cx = s[281]
  go(1, 0, 0, 0, 1, undefined, false, true)
  assert.equal(s[287], 1)
  assert.equal(s[281], cx)
  go(300, 0, 0, 0, 1)
  s[0] = 1830
  go(1, 0, 0, 0, 1, undefined, false, true)
  assert.equal(s[287], 0)
})
test('quiet water conceals the orca from the ribbon, a ping betrays it', () => {
  const { resume, s, go } = game()
  resume(20)
  s[0] = 1850
  s[1] = 130
  go(180, 0, 0, 0, 1)
  assert.ok(s[292] <= 0)
  go(1, 0, 0, 0, 1, undefined, true)
  assert.equal(s[112], 60)
  let hit = false
  go(240, 0, 0, 0, 1, () => {
    if (s[112] === 61) hit = true
  })
  assert.ok(hit)
})

test('the light field shares world coordinates across camera moves without advancing gameplay', () => {
  const a = game()
  a.go(78, 1, 0.3, 1)
  assert.ok(a.s[505] > 0.2 && Math.abs(a.s[500] - a.s[501]) > 0.01)
  const before = a.s.slice()
  const one = a.optics(-12, 24, 2, 1).slice()
  const two = a.optics(0, 24, 2, 1)
  assert.ok(one.every(Number.isFinite))
  assert.equal(one.length, 771)
  for (let j = 0; j <= 96; j++) assert.equal(one[288 + j * 3], two[j * 3])
  assert.deepEqual(a.s, before)
  a.go(45, 0, 0, 0, 1)
  assert.ok(a.s[504] > 0.96 && a.s[505] < before[505])
})
test('breach and reentry disturb a still surface locally, then settle', () => {
  const g = game()
  g.go(110, 0, -1, 1)
  assert.ok(g.s[508] > 0.1)
  let entry = false
  g.go(310, 0, 0, 0, 0, () => {
    if (!g.s[28]) return
    const f = g.optics(g.s[0] - 12, 24, 0, 0)
    assert.ok(f[288] > 0.23 && Math.abs(f[0]) < 0.02)
    entry = true
  })
  assert.ok(entry)
  g.go(450)
  assert.ok(
    g
      .optics(0, 24, 0, 0)
      .slice(0, 579)
      .every((n, i) => i % 3 === 2 || n === 0),
  )
})
test('The migration answers in sequence, without advancing gameplay on draw', () => {
  const g = game()
  g.resume(13)
  g.go(120, 0, 0, 0, 0, () => {}, false, true)
  const state = g.s.slice()
  const v = g.procession().slice()
  assert.equal(v.length, 1582)
  assert.ok(v.every(Number.isFinite))
  assert.ok(v[4] > 0 && v[13] > 0.7 && v[13] > v[21] && v[21] > v[37])
  assert.deepEqual(g.procession(), v)
  assert.deepEqual(g.s, state)
  g.s[20] = 10
  const silent = g.procession()
  assert.ok(silent[9] > v[9] + 5 && silent[13] === 0)
  g.s[0] = 64
  g.s[1] = 10
  const calm = g.procession().slice()
  g.s[505] = 1
  const surge = g.procession()
  assert.ok(calm[7] > 0.99 && surge[4] === 0)
  assert.ok(surge.slice(136, 1480).some((n, i) => i % 8 === 1 && Math.abs(n - calm[i + 136]) > 1))
})
test('Blood voices have independent PCM buffers and a clean release', () => {
  const g = game(),
    a = g.cantus(0),
    b = g.cantus(1)
  assert.equal(a.length, 72000)
  assert.notDeepEqual(a, b)
  assert.deepEqual(a, g.cantus(0))
  for (const pcm of [a, b]) {
    assert.ok(pcm.every((n) => Math.abs(n) < 0.99) && pcm.some((n) => Math.abs(n) > 0.4))
    assert.ok(Math.abs(pcm[0]) + Math.abs(pcm.at(-1)) < 1e-6)
  }
})

test('Sonar travels across the rays and opens the mountain eye without touching saves', () => {
  const g = game()
  for (let chapter = 0; chapter < 22; chapter++) {
    g.resume(chapter)
    const state = g.s.slice()
    const f = g.procession().slice(1480)
    assert.ok(f.every(Number.isFinite))
    assert.deepEqual(g.s, state)
  }
  g.resume(16)
  g.s[16] = 10
  const resting = g.procession().slice()
  assert.equal(resting[1481], 0)
  g.s[16] = 0.62
  const ping = g.procession()
  assert.ok(ping[1481] > 0.98)
  const flashes = Array.from({ length: 16 }, (_, j) => ping[1490 + j * 6])
  assert.ok(flashes.some((n) => n > 0.4) && flashes.some((n) => n === 0))
  g.s[171] = 3.3
  assert.equal(g.procession()[1484], 1)
  g.s[171] = 0
  assert.equal(g.procession()[1484], 0)
})
