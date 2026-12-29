// Drive using only directional buttons and actions. No writes to engine state.
import assert from 'node:assert/strict'
export function route(g, upper = false, counter = false, kelp = false, deep = false) {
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
          ...s.slice(249, 253),
          ...s.slice(260, 266),
          ...s.slice(280, 288),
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
  if (kelp) {
    go(64, 26)
    drive('QB')
    go(64, 36)
    hold(55)
    drive('R+', 'kelp')
    until(() => s[150], 'R+', 36)
    go(93, 7)
  } else {
    east(66, 8, 'shoal')
    for (let j = 0; !s[127] && j < 6; j++) {
      if (j % 2 === 0) east(95, 8)
      else
        until(
          () => s[0] < 59,
          () => 'L+' + (s[1] > 9 ? 'U' : s[1] < 7 ? 'D' : ''),
        )
    }
    hold(26)
    drive('QB', 'salmon')
    hold(22)
    until(
      () => s[108] === 3,
      () =>
        (s[0] < s[133] ? 'R+' : 'L+') + (s[1] > s[134] + 1 ? 'U' : s[1] < s[134] - 1 ? 'D' : ''),
    )
  }
  assert.equal(s[108], 3, 'hunt')
  east(111, 6)
  until(() => s[109] === 1, 'B')
  east(129, 14, 'storm')
  drive('RE+')
  function go(x, y) {
    until(
      () => Math.hypot(x - s[0], y - s[1]) < 2.1,
      () => {
        const dx = x - s[0] - 0.2 * s[2],
          dy = y - s[1] - 0.2 * s[3]
        return (
          (Math.abs(dx) > 1 ? (dx > 0 ? 'R' : 'L') : '') +
          (Math.abs(dy) > 1 ? (dy > 0 ? 'D' : 'U') : '') +
          (Math.hypot(dx, dy) > 5 ? '+' : '')
        )
      },
    )
    hold(6)
  }
  function feed(mark, shot) {
    drive(mark === 236 ? 'EB' : 'QB', shot)
    for (let j = 0; j < 5 && !s[mark]; j++) {
      until(
        () =>
          s[mark] ||
          Math.hypot(s[225] - s[0], s[226] - s[1]) < 6 ||
          s[0] >= s[224] + 28 ||
          s[0] <= s[224] - 9,
        () =>
          (s[225] > s[0] ? 'R+' : 'L+') +
          (s[226] > s[1] + 1 ? 'D' : s[226] < s[1] - 1 ? 'U' : '') +
          (mark === 236 ? 'E' : ''),
        55,
      )
      drive('B')
      go(s[225], s[226])
      if (!s[mark]) drive('QB')
    }
    assert.ok(s[mark], 'feed ' + mark + ' ' + [s[0], s[1], s[225], s[226], s[229], s[130], s[247]])
  }
  if (upper) {
    east(162, 22)
    until(() => s[1] < 5, 'RU+')
    east(190, 4)
    east(206, 18)
    go(203, 44)
    go(202, 76)
    go(165, 75)
  } else {
    east(153, 23)
    until(
      () => s[43] > 0,
      () => (s[0] < 155 ? 'RD+' : 'D+'),
    )
    drive('B', 'seal')
    go(161, 68)
    if (deep) {
      feed(235, 'holdfast')
      go(163, 68)
    }
  }
  go(164, 108)
  drive('EB', 'load')
  east(183, 108)
  hold(17)
  drive('B', 'swing')
  assert.ok(s[249], 'pendulum ' + [s[0], s[1], s[250], s[251]])
  go(166, 108)
  go(166, 75)
  go(203, 75)
  go(202, 44)
  east(222, 44)
  east(235, 29)
  if (upper) return actions
  east(256, 3)
  until(() => s[1] < 0.6, 'U')
  hold(6)
  go(245, 12)
  go(245, 81)
  drive('EB', 'den')
  until(() => s[0] > 256, 'R+')
  drive('B', 'fluke')
  go(259, 86)
  drive('QB')
  for (let i = 0; i < 4 && !s[205]; i++) {
    go(273, 82)
    go(258, 85)
    hold(9)
    drive('QB')
  }
  assert.ok(s[205], 'reunion')
  drive('B', 'kin')
  go(281, 80)
  go(282, 51)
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
  go(342, 72)
  hold(24)
  drive('B', 'nursery')
  go(350, 97)
  go(374, 101)
  drive('QB')
  if (kelp) {
    go(380, 104)
    drive('EB', 'apparition')
    hold(11)
    until(() => s[154] > 0, 'U+', 30)
    drive('U+', 'chimney')
  } else {
    go(350, 95)
    go(350, 69)
  }
  go(384, 68)
  drive('B', 'coral')
  hold(20)
  drive('EB')
  hold(23)
  assert.equal(s[44] + s[45] + s[46], 3)
  go(390, 36)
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
    if (counter) {
      hold(10)
      until(() => s[118] === 4, 'L+')
      drive('B', 'counter')
      until(() => s[0] < 489, 'L+')
      hold(8)
      for (let i = 0; i < 4 && s[108] === 6; i++) {
        east(s[144] - 10, 43)
        drive('EB', i === 0 ? 'spiral' : '')
        hold(21)
      }
      break
    }
    hold(13, 'U+')
    hold(14)
    if (s[108] !== 7) {
      until(() => s[118] === 0 || s[108] === 7, 'B')
      east(534, 43)
    }
  }
  assert.equal(s[108], 7, 'shatter')
  if (counter) {
    go(582, 34)
    hold(12)
    drive('EB')
    hold(6)
    hold(14, 'D+')
    drive('D+', 'shaft')
    assert.ok(s[149])
    go(582, 89)
    drive('QB')
    hold(25)
    go(582, 65)
    drive('QB')
    hold(36)
    go(582, 45)
    drive('QB')
    hold(32)
    go(610, 45)
  } else {
    go(614, 46)
    go(614, 80)
    go(583, 89)
    drive('QB', 'singer')
    hold(25)
    go(607, 82)
    drive('QB')
    hold(40)
    go(613, 65)
    drive('QB')
    hold(32)
    go(613, 46)
    drive('QB')
    hold(30)
  }
  assert.equal(s[138], 1)
  drive('QB')
  hold(35)
  drive('B', 'migration')
  assert.equal(s[108], 8)
  east(641, 42)
  if (deep) {
    go(642, 68)
    feed(236, 'pale')
    go(683, 68)
    go(642, 68)
  }
  go(642, 118)
  drive('QB', 'lair')
  until(() => s[260] === 1, 'B')
  hold(11)
  hold(13, 'U+')
  drive('B', 'dodge')
  until(() => s[260] === 3, 'B')
  go(s[261] + 7, 101)
  drive('EB', 'gill')
  until(() => s[260] === 4, 'D+', 40)
  go(640, 120)
  go(640, 39)
  east(708, 16, 'ice')
  if (counter) {
    east(737, 15)
    drive('QB')
    east(746, 14)
    hold(27)
    drive('B', 'scout')
    assert.equal(s[148], 1)
  }
  east(750, 15)
  until(() => s[0] >= 754, 'R')
  hold(7)
  until(() => s[108] === 10, counter ? 'U' : 'U+')
  drive('B', 'fracture')
  hold(21)
  drive('QB')
  hold(5)
  assert.equal(s[108], 11)
  if (deep) {
    go(756, 44)
    hold(50)
    feed(237, 'lesson')
    go(799, 43)
    go(803, 17)
  } else east(781, 17, 'escort')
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
  until(() => !s[7], 'B')
  east(884, 10, 'crossing-pod')
  if (kelp) {
    if (deep) {
      go(882, 68)
      feed(238, 'netreef')
      go(885, 69)
      go(884, 18)
    }
    go(909, 18)
    drive('B', 'tether')
    if (deep) drive('QB')
    until(() => s[178], 'D+', 22)
    go(902, 12)
    until(() => s[7], 'RU+')
    drive('R+', 'leap')
    until(() => !s[7], 'R+')
    assert.ok(s[0] > 920, 'breach across the net')
  } else {
    go(907, 42)
    east(930, 42)
  }
  east(959, 12, 'taken')
  go(1009, 12)
  go(1021, 76)
  drive('B', 'vents')
  go(1021, 121)
  if (deep) {
    go(1045, 119)
    drive('QB', 'cinder')
    assert.ok(s[275])
    go(1045, 158)
  } else {
    go(994, 121)
    go(994, 158)
  }
  until(() => s[273] > 0.25, 'B')
  east(1068, 159, 'tideway')
  go(1071, 155)
  until(() => s[274], 'U+')
  drive('U+', 'geyser')
  go(1071, 39)
  east(1137, 45)
  drive('EB')
  hold(11)
  drive('B', 'voices')
  go(1160, 72)
  drive('QB')
  if (deep) {
    go(1187, 90)
    go(1204, 100)
    drive('QB', 'decoy')
    hold(17, 'D+')
    until(() => s[276], 'B')
    drive('B', 'shell')
    east(1235, 122)
  } else {
    go(1186, 170)
    east(1236, 170, 'refuge')
  }
  go(1235, 57)
  east(1252, 55)
  if (deep) {
    go(1265, 95)
    until(
      () => s[0] > 1370,
      () => 'R+' + (s[16] > 2 ? 'E' : '') + (s[1] < 93 ? 'D' : ''),
    )
    drive('EB', 'undertow')
    assert.ok(s[246])
    go(1375, 55)
  } else
    for (const at of [1292, 1344]) {
      go(at - 17, 53)
      drive('EB')
      const gap = () => (at === 1292 ? s[163] : 106 - s[163])
      until(
        () => s[0] > at + 5,
        () =>
          'R+' + (s[1] + s[3] * 0.21 > gap() + 1 ? 'U' : s[1] + s[3] * 0.21 < gap() - 1 ? 'D' : ''),
      )
      drive('R+', at === 1292 ? 'mountain' : '')
    }
  go(1477, 56)
  drive('B', 'paradise')
  until(() => s[167], 'R+')
  if (kelp) {
    go(1497, 55)
    go(1497, 81)
    drive('EB')
    east(1498, 81)
    hold(9, 'L+')
    drive('L+', 'loop')
    for (let j = 0; j < 6 && !s[165]; j++) {
      until(() => s[165] || (j % 2 ? s[0] > 1487 : s[0] < 1438), j % 2 ? 'R+' : 'L+')
      drive('B')
    }
    assert.equal(s[207], 1)
    go(1496, 81)
  } else until(() => s[165], 'L+')
  go(1501, 53)
  go(1535, 65)
  east(1578, 65)
  drive('RQ+', 'exodus')
  go(1586, 38)
  east(1628, 38)
  go(1637, 68)
  if (deep) {
    go(1705, 94)
    go(1730, 94)
    until(() => s[171] < 1, 'B')
    until(() => s[171] > 2, 'B')
    drive('QB')
    hold(6)
    drive('B', 'mirror')
    hold(19)
    assert.equal(s[170], 1)
    go(1706, 94)
    go(1706, 67)
  }
  east(1725, 67)
  go(1730, 67)
  until(() => s[171] < 1, 'B')
  until(() => s[171] > 2.85, 'B')
  drive('B', 'witness')
  hold(14, 'U+')
  hold(5)
  assert.equal(s[170], 1, 'cage')
  go(1754, 60)
  until(() => s[171] < 1, 'B')
  until(() => s[171] > 2.85, 'B')
  go(1754, 39)
  drive('EB')
  hold(9)
  drive('B', 'heart')
  until(
    () => s[170] === 2,
    () =>
      'R+' + (s[1] + s[3] * 0.21 > s[173] + 1 ? 'U' : s[1] + s[3] * 0.21 < s[173] - 1 ? 'D' : ''),
    35,
  )
  go(1740, 67)
  drive('QB')
  hold(10)
  drive('B', 'release-song')
  go(1815, 45)
  go(1815, 130)
  go(1880, 130)
  go(1880, 181)
  go(1827, 181)
  drive('QB', 'found')
  assert.equal(s[280], 1)
  function guide(a, b) {
    go(a, b)
    if (s[287]) throw Error('lost ' + [s[281], s[282], a, b])
    hold(9)
    drive('QB')
  }
  guide(1879, 181)
  drive('B', 'trail')
  guide(1879, 130)
  guide(1848, 130)
  drive('B', 'ribbon')
  guide(1828, 130)
  guide(1828, 88)
  guide(1881, 88)
  guide(1881, 32)
  until(() => s[280] === 2, 'B')
  drive('B', 'together')
  east(1887, 43)
  east(1920, 10)
  until(() => s[108] === 21, 'U+')
  hold(25)
  drive('B', 'shore')
  assert.equal(s[108], 21)
  return actions
}
