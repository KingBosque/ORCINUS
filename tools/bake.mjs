// Optional offline bake. The game builds directly from the committed intensity map.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mod = new WebAssembly.Module(fs.readFileSync(process.argv[2]))
const { sample } = new WebAssembly.Instance(mod).exports
const bytes = Buffer.alloc(256 * 256)
for (let i = 0; i < bytes.length; i++) {
  const x = (i % 256) / 32,
    y = (i >> 8) / 32
  const f = sample(x, y)
  assert.ok(f >= 0 && f <= 1)
  if (!x) assert.ok(Math.abs(f - sample(8, y)) < 0.0001)
  if (!y) assert.ok(Math.abs(f - sample(x, 8)) < 0.0001)
  bytes[i] = Math.round(255 * f)
}
fs.writeFileSync('src/caustics.b64', bytes.toString('base64') + '\n')
