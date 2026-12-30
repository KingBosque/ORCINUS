// Record the real game canvas and its master bus together. No game hooks or
// synthetic timing. This capture is for presentation, never for frame timing.
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  args: process.env.RADEON ? ['--enable-gpu', '--use-angle=gl'] : [],
})
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest instanceof AudioDestinationNode && !window.bus) {
        const bus = this.context.createMediaStreamDestination()
        connect.call(this, bus)
        window.bus = bus
      }
      return connect.call(this, dest, ...rest)
    }
  })
  await p.goto(pathToFileURL(resolve('build/ORCINUS.html')).href + '#scene=chapter13')
  await p.click('#begin')
  await p.evaluate(() => {
    const stream = document.querySelector('canvas').captureStream(30)
    stream.addTrack(window.bus.stream.getAudioTracks()[0])
    const rec = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 2600000,
    })
    const data = []
    rec.ondataavailable = (e) => data.push(e.data)
    window.finish = () =>
      new Promise((resolve) => {
        rec.onstop = async () => {
          const blob = new Blob(data, { type: rec.mimeType })
          const decoded = await window.bus.context.decodeAudioData(await blob.arrayBuffer())
          let peak = 0,
            energy = 0
          for (const v of decoded.getChannelData(0)) {
            peak = Math.max(peak, Math.abs(v))
            energy += v * v
          }
          const file = new FileReader()
          file.onload = () =>
            resolve({
              video: file.result.split(',').at(-1),
              duration: decoded.duration,
              peak,
              rms: Math.sqrt(energy / decoded.length),
            })
          file.readAsDataURL(blob)
        }
        rec.stop()
      })
    rec.start()
  })
  for (const [keys, ms] of [
    [['ArrowRight', 'ArrowDown'], 1300],
    [['KeyQ'], 220],
    [[], 2200],
    [['ArrowRight', 'ArrowUp', 'ShiftLeft'], 1400],
    [[], 2200],
  ]) {
    for (const key of keys) await p.keyboard.down(key)
    await p.waitForTimeout(ms)
    for (const key of keys) await p.keyboard.up(key)
  }
  const { video, ...stats } = await p.evaluate(() => window.finish())
  console.log(stats)
  assert.ok(stats.rms > 0.0001 && stats.duration > 6)
  assert.deepEqual(errors, [])
  const bytes = Buffer.from(video, 'base64')
  assert.equal(bytes.readUInt32BE(), 0x1a45dfa3)
  writeFileSync('docs/majesty/answer.webm', bytes)
} finally {
  await browser.close()
}
