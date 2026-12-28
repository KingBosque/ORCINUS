// Drive using only directional buttons and actions. No writes to engine state.
import assert from 'node:assert/strict'
export function route(g) {
  const { s } = g
  const actions = []
  function drive(k, shot = '') {
    const input = {
      x: +k.includes('R') - k.includes('L'),
      y: +k.includes('D') - k.includes('U'),
      boost: +k.includes('+'),
      brake: +k.includes('B'),
      ping: k.includes('E'),
      call: k.includes('Q'),
    }
    actions.push([k, shot])
    g.advance(0.1, input, () => {
      assert.ok(s.every(Number.isFinite))
      assert.notEqual(s[31], 2)
    })
  }
  function until(ok, k, limit = 130) {
    for (let i = 0; i < limit; i++) {
      if (ok()) return
      drive(typeof k === 'function' ? k() : k)
    }
    throw Error(
      'Stuck at ' +
        [
          s[0],
          s[1],
          s[2],
          s[3],
          s[108],
          s[109],
          s[110],
          s[111],
          s[118],
          s[119],
          actions.length,
          k,
        ].join(' '),
    )
  }
  function east(x, y, shot = '') {
    until(
      () => s[0] >= x,
      () => 'R+' + (s[1] + 0.22 * s[3] > y + 1 ? 'U' : s[1] + 0.22 * s[3] < y - 1 ? 'D' : ''),
    )
    if (shot) drive('R+', shot)
  }
  function hold(n, k = 'B') {
    for (let j = 0; j < n; j++) drive(k)
  }
  drive('E', 'pen')
  east(48, 6, 'release')
  drive('RQ+')
  east(66, 8, 'shoal')
  for (let j = 0; s[108] < 3 && j < 6; j++) {
    if (j % 2 === 0) east(95, 8)
    else
      until(
        () => s[0] < 59,
        () => 'L+' + (s[1] > 9 ? 'U' : s[1] < 7 ? 'D' : ''),
      )
  }
  assert.equal(s[108], 3, 'hunt')
  east(111, 6)
  until(() => s[109] === 1, 'B')
  east(129, 14, 'storm')
  drive('RE+')
  east(160, 22, 'wreck')
  east(186, 4)
  east(201, 14)
  east(233, 25)
  east(256, 3)
  until(() => s[1] < 0.6, 'U')
  hold(6)
  east(287, 52)
  until(() => s[1] > 48, 'D+')
  hold(6)
  drive('EB')
  hold(9)
  drive('B', 'bones')
  assert.equal(s[110], 1)
  drive('QB')
  hold(7)
  east(332, 51, 'crossing')
  east(392, 36, 'ocean')
  drive('EB')
  hold(9)
  east(408, 36)
  east(426, 52)
  drive('EB')
  hold(9)
  east(448, 52)
  east(474, 43, 'ancient')
  east(534, 43)
  hold(5)
  for (let j = 0; j < 4 && s[108] === 6; j++) {
    if (s[118] === 0) drive('QB')
    until(() => s[118] === 1 || s[108] === 7, 'B')
    if (s[108] === 7) break
    drive('B', 'hunter')
    hold(13, 'U+')
    hold(14)
    if (s[108] !== 7) {
      until(() => s[118] === 0 || s[108] === 7, 'B')
      east(534, 43)
    }
  }
  assert.equal(s[108], 7, 'shatter')
  east(605, 44)
  drive('QB')
  hold(35)
  drive('B', 'migration')
  assert.equal(s[108], 8)
  east(641, 42)
  east(708, 16, 'ice')
  east(750, 15)
  until(() => s[0] >= 754, 'R')
  hold(7)
  until(() => s[108] === 10, 'U+')
  drive('B', 'fracture')
  hold(21)
  drive('QB')
  hold(5)
  assert.equal(s[108], 11)
  east(781, 17, 'escort')
  east(816, 17)
  until(() => s[1] < 0.6, 'U')
  until(() => s[108] === 12, 'B')
  hold(12)
  drive('B', 'home')
  hold(10, 'D+')
  until(() => s[7] === 1, 'U+')
  hold(10)
  drive('', 'pair')
  assert.equal(s[108], 12)
  return actions
}
