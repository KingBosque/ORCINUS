// Native / Wasm equivalence probe. Linux, Python 3 and the pinned Blood SDK.
// The Wasm package exports its memory. The shared library receives a host slice.
import { execFileSync } from 'node:child_process'
import {
  copyFileSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { resolve } from 'node:path'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const {
  instance: { exports: api },
} = await WebAssembly.instantiate(readFileSync('build/sea.wasm'))
const address = api.blood_alloc(72000 * 4, 16)
assert.ok(address)
const tmp = mkdtempSync(resolve('tools', 'voice-'))
try {
  for (const f of readdirSync('engine').filter((f) => f.endsWith('.blood')))
    copyFileSync(join('engine', f), join(tmp, f))
  const pkg = readFileSync('engine/package.blood', 'utf8').replace(
    ', common: Link { ld_flags: ["--export-memory"] }',
    '',
  )
  writeFileSync(join(tmp, 'package.blood'), pkg)
  execFileSync(
    process.env.BLOOD || 'blood',
    ['build', 'sea', '--emit', 'cdylib', '-o', join(tmp, 'sea.so')],
    { cwd: tmp },
  )
  for (const colour of [0, 1]) {
    api.cantus(address, 72000, colour)
    const native = execFileSync(
      'python3',
      [
        '-c',
        `
import ctypes as c, sys
b = c.CDLL('./sea.so')
b.cantus.argtypes = [c.POINTER(c.c_float), c.c_size_t, c.c_double]
b.cantus.restype = None
samples = (c.c_float * 72000)()
b.cantus(samples, 72000, float(sys.argv[1]))
sys.stdout.buffer.write(bytes(samples))
`,
        String(colour),
      ],
      { cwd: tmp },
    )
    const wasm = Buffer.from(api.memory.buffer, address, 72000 * 4)
    assert.ok(native.equals(wasm), 'Native and Wasm voice differ at colour ' + colour)
  }
  console.log('Both Blood voices match native Linux sample for sample')
} finally {
  rmSync(tmp, { force: true, recursive: true })
}
