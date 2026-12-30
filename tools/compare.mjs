// Rebuild temporary variants against the same Blood simulation and input trace.
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
const src = fs.readFileSync('engine/sea.blood', 'utf8')
const tmp = fs.mkdtempSync('tools/trial-')
try {
  fs.copyFileSync('engine/procession.blood', tmp + '/procession.blood')
  fs.copyFileSync('engine/light.blood', tmp + '/light.blood')
  fs.copyFileSync('engine/strata.blood', tmp + '/strata.blood')
  fs.copyFileSync('engine/sounds.blood', tmp + '/sounds.blood')
  fs.copyFileSync('engine/reef.blood', tmp + '/reef.blood')
  fs.copyFileSync('engine/shore.blood', tmp + '/shore.blood')
  fs.copyFileSync('engine/journey.blood', tmp + '/journey.blood')
  fs.copyFileSync('engine/package.blood', tmp + '/package.blood')
  for (const [name, turn, drag, limit] of [
    ['nimble', '9.0', '2.8', '50.0'],
    ['heavy', '1.65', '0.14', '9.5'],
    ['combined', null, null, null],
  ]) {
    let variant = src
    if (turn)
      variant = src
        .replace('5.2-2.9*sat(speed/15.0)', turn)
        .replace('0.38+speed*0.043', drag)
        .replace('19.0+power*16.0', limit)
    fs.writeFileSync(tmp + '/sea.blood', variant)
    execFileSync(
      process.env.BLOOD || 'blood',
      ['build', 'sea', '--target', 'wasm32-unknown', '--emit', 'cdylib', '-o', 'trial.wasm'],
      { cwd: resolve(tmp) },
    )
    const e = new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(tmp + '/trial.wasm')))
      .exports
    e.__wasm_call_ctors()
    const p = e.blood_alloc(4096, 16),
      s = new Float64Array(e.memory.buffer, p, 512)
    const go = (x, boost) => e.step(p, 512, x, 0, boost, 0, 0, 0)
    e.reset(p, 512)
    for (let j = 0; j < 60; j++) go(1, 0)
    const speed = s[2]
    let ticks = 0
    while (s[2] > 0 && ticks < 240) {
      go(-1, 0)
      ticks++
    }
    e.reset(p, 512)
    for (let j = 0; j < 60; j++) go(1, 1)
    const surge = s[2]
    for (let j = 0; j < 60; j++) go(0, 0)
    console.log(name, {
      cruise: speed.toFixed(2),
      reverseMs: Math.round((ticks * 1000) / 120),
      surge: surge.toFixed(2),
      coastPct: Math.round((s[2] / surge) * 100),
    })
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true })
}
