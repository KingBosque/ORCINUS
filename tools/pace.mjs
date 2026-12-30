// Compare equivalent simulation work, with real presentation intervals.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const tmp = mkdtempSync(join(tmpdir(), 'orcinus-pace-'))
const previous = join(tmp, 'previous.html')
const baseline = '9b075636d1e4a7cdf3b4e8d3cf9826855fd3a3a1'
writeFileSync(
  previous,
  execFileSync('git', ['show', baseline + ':build/ORCINUS.html'], { maxBuffer: 8 * 1024 * 1024 }),
)
const browser = await chromium.launch()
const samples = []
const stages = process.argv.slice(2).map(Number)
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error' || m.text().includes('mesh unavailable')) errors.push(m.text())
})
await page.addInitScript(() => {
  let seed = 1297
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const raf = requestAnimationFrame.bind(window)
  let draw
  window.requestAnimationFrame = (fn) => {
    draw = fn
    return 1
  }
  performance.now = () => 1000
  window.trace = async (n) => {
    const frames = []
    let last = await new Promise(raf)
    for (let i = 1; i <= n; i++) {
      if (i === 1 || i === n - 5)
        for (const code of ['ArrowRight', 'ArrowDown'])
          window.dispatchEvent(new KeyboardEvent(i === 1 ? 'keydown' : 'keyup', { code }))
      draw(1000 + (i * 1000) / 30)
      const now = await new Promise(raf)
      if (i > 6) frames.push(now - last)
      last = now
    }
    return frames
  }
})
async function test(file, stage, low) {
  await page.goto(pathToFileURL(file).href + '?run=' + stage + '-' + low + '#scene=chapter' + stage)
  await page.waitForSelector('#begin:enabled')
  await page.evaluate((low) => {
    const toggle = document.querySelector('#low')
    toggle.checked = low
    toggle.dispatchEvent(new Event('change'))
    document.querySelector('#begin').click()
  }, low)
  const dt = await page.evaluate((n) => window.trace(n), stage === 19 ? 78 : 30)
  const pixels = await page.evaluate(() => {
    const c = document.querySelector('canvas')
    return [c.width, c.height]
  })
  assert.deepEqual(pixels, low ? [960, 540] : [1280, 720])
  // Read only after timing so readback cannot affect the presented samples.
  const png = await page.evaluate(() => document.querySelector('canvas').toDataURL())
  assert.deepEqual(errors, [])
  dt.sort((a, b) => a - b)
  const ms = (q) => +dt[Math.floor(q * dt.length)].toFixed(1)
  return {
    png,
    timing: {
      fps: +((1000 * dt.length) / dt.reduce((a, b) => a + b)).toFixed(1),
      median: ms(0.5),
      p95: ms(0.95),
    },
  }
}
try {
  for (const stage of stages.length ? stages : Array.from({ length: 22 }, (_, i) => i)) {
    for (const low of stage === 19 ? [false, true] : [false]) {
      const files = [previous, resolve('build/ORCINUS.html')]
      const flip = Boolean(stage % 2) !== low
      const pair = []
      for (const i of flip ? [1, 0] : [0, 1]) pair[i] = await test(files[i], stage, low)
      const [original, revised] = pair
      const diff = await page.evaluate(
        async (urls) => {
          const buffers = []
          for (const url of urls) {
            const image = new Image()
            image.src = url
            await image.decode()
            const canvas = document.createElement('canvas')
            canvas.width = image.width
            canvas.height = image.height
            const c = canvas.getContext('2d')
            c.drawImage(image, 0, 0)
            buffers.push(c.getImageData(0, 0, image.width, image.height).data)
          }
          const [a, b] = buffers
          let sum = 0,
            changed = 0,
            peak = 0
          for (let i = 0; i < a.length; i += 4) {
            let d = 0
            for (let j = i; j < i + 3; j++) {
              const delta = Math.abs(a[j] - b[j])
              sum += delta
              d = Math.max(d, delta)
            }
            if (d > 8) changed++
            peak = Math.max(peak, d)
          }
          return {
            meanRGB: +((sum * 4) / (3 * a.length)).toFixed(4),
            percentOver8: +((changed * 400) / a.length).toFixed(4),
            peak,
          }
        },
        [original.png, revised.png],
      )
      assert.ok(diff.meanRGB < 1.5 && diff.percentOver8 < 1, JSON.stringify({ stage, low, diff }))
      const row = { stage, low, before: original.timing, after: revised.timing, ...diff }
      console.log(JSON.stringify(row))
      samples.push(row)
      if (stage === 19 && !low && process.env.PACE_FRAMES)
        for (const [name, s] of Object.entries({ original, revised }))
          writeFileSync(
            join(process.env.PACE_FRAMES, 'aquarium-' + name + '.png'),
            Buffer.from(s.png.split(',')[1], 'base64'),
          )
    }
  }
  const { gpu } = await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo')
  writeFileSync(
    process.env.PACE_OUT || 'docs/pace.json',
    JSON.stringify(
      { baseline, browser: browser.version(), gpu: gpu.auxAttributes.glRenderer, samples },
      null,
      2,
    ) + '\n',
  )
} finally {
  await browser.close()
  rmSync(tmp, { recursive: true, force: true })
}
