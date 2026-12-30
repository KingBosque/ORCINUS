import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'

const tides = process.argv.includes('--tides')
const majesty = tides || process.argv.includes('--majesty')
const atlas = majesty || process.argv.includes('--atlas')
const pursuit = atlas || process.argv.includes('--pursuit')
const checkpoint = tides
  ? '9d5b207'
  : majesty
    ? '3a86575'
    : atlas
      ? '7e5a19e'
      : pursuit
        ? '3da8e12'
        : 'c939227'
const out = resolve(
  process.env.ORCINUS_ART_OUT ||
    (tides
      ? 'docs/tides'
      : majesty
        ? 'docs/majesty'
        : atlas
          ? 'docs/atlas'
          : pursuit
            ? 'docs/light'
            : 'docs/art'),
)
const scratch = mkdtempSync(join(tmpdir(), 'orcinus-art-'))
const previous = join(scratch, 'ORCINUS.html')
const motion = process.argv.includes('--motion')
const performance = process.argv.includes('--performance')
const full = process.argv.includes('--full')
const scenes = tides
  ? (performance || motion ? [3, 9, 16, 19] : Array.from({ length: 22 }, (_, i) => i)).map((n) => [
      'chapter' + n,
      n,
      'ArrowRight+ArrowDown' + ([5, 6, 16, 19, 20].includes(n) ? '+KeyE' : ''),
      48,
    ])
  : majesty
    ? [
        ['grove', 2, 'ArrowRight+ArrowDown', 62],
        ['passage', 13, 'ArrowRight+ArrowDown', 77],
        ['songs', 15, 'ArrowRight+KeyQ', 82],
        ['coda', 21, 'ArrowRight+ArrowDown', 44],
        ...(performance ? [['witness', 19, 'ArrowRight', 72]] : []),
        ...(!motion && !performance
          ? [
              ['leap', 1, 'ArrowRight+ArrowUp+ShiftLeft', 57],
              ['witness', 19, 'ArrowRight', 72],
              ['return', 20, 'ArrowRight', 57],
            ]
          : []),
      ]
    : atlas
      ? (performance
          ? [6, 7, 19]
          : motion
            ? [9, 15, 19]
            : [3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]
        ).map((n) => ['chapter' + n, n, 'ArrowRight+ArrowDown', 30])
      : [
          ['pool', 0, 'ArrowRight', 40],
          ['coast', 2, 'ArrowRight+ArrowDown', 54],
          ['abyss', 5, 'ArrowDown', 45],
          ['other', 6, 'ArrowRight+ArrowDown', 48],
        ]
const modes = pursuit ? ['before', 'hybrid'] : ['before', 'paint', 'mesh', 'hybrid']
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  args: process.env.RADEON ? ['--enable-gpu', '--use-angle=gl'] : [],
})
const results = []

async function run(mode, [scene, stage, keys, at]) {
  const baseline = mode === 'before'
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    ...(motion && mode !== 'paint' && mode !== 'mesh'
      ? { recordVideo: { dir: scratch, size: { width: 960, height: 540 } } }
      : {}),
  })
  try {
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (e) => {
      if (
        e.type() === 'error' ||
        e.text().includes('Whale mesh unavailable') ||
        e.text().includes('Orca mesh unavailable') ||
        e.text().includes('Creature meshes unavailable')
      )
        errors.push(e.text())
    })
    await page.addInitScript(
      ({ baseline, stage, realTime }) => {
        if (!realTime) performance.now = () => 1000
        let seed = 1297
        Math.random = () => {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
          return seed / 4294967296
        }
        if (baseline && stage) localStorage.setItem('orcinus.v2.passage', String(stage))
        if (!realTime) {
          let frame, time
          window.requestAnimationFrame = (callback) => {
            frame = callback
            return 1
          }
          window.tick = (ticks) => {
            time ??= window.performance.now()
            for (let i = 0; i < ticks; i++) frame((time += 1000 / 60))
          }
        }
      },
      { baseline, stage, realTime: motion || performance },
    )
    const url = pathToFileURL(baseline ? previous : resolve('build/ORCINUS.html'))
    if (majesty)
      url.hash = 'scene=chapter' + stage + (process.env.STUDY ? '&study=' + process.env.STUDY : '')
    else if (pursuit) url.hash = 'scene=' + scene
    else if (!baseline) url.hash = `scene=${scene}&look=${mode}`
    await page.goto(url.href)
    await page.locator('#begin').click()
    const codes = keys.split('+')
    const set = (codes, down) =>
      page.evaluate(
        ({ codes, down }) => {
          for (const code of codes)
            window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code }))
        },
        { codes, down },
      )
    if (scene === 'leap') {
      await set(['ArrowDown'], true)
      await page.evaluate(() => window.tick(44))
      await set(['ArrowDown'], false)
    }
    if (performance) {
      for (const low of [false, true]) {
        if (low) {
          await page.keyboard.press('Escape')
          await page.check('#low')
          await page.click('#restart')
        }
        await set(codes, true)
        const sample = await page.evaluate(async () => {
          const frames = []
          let last = await new Promise(requestAnimationFrame)
          const start = last
          while (last - start < 2400) {
            const time = await new Promise(requestAnimationFrame)
            frames.push(time - last)
            last = time
          }
          const canvas = document.querySelector('canvas')
          frames.sort((a, b) => a - b)
          return {
            pixels: [canvas.width, canvas.height],
            fps: Math.round((frames.length * 1000) / (last - start)),
            medianMs: +frames[Math.floor(frames.length / 2)].toFixed(1),
            p99Ms: +frames[Math.floor(frames.length * 0.99)].toFixed(1),
            p95Ms: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
          }
        })
        results.push({ mode, scene, low, ...sample })
        await set(codes, false)
      }
    } else {
      await set(codes, true)
      if (motion) {
        await page.waitForTimeout(1400)
        await set(codes, false)
        const sequence = [['ArrowLeft'], [], ['ArrowRight', 'ArrowUp', 'ShiftLeft'], ['KeyE']]
        for (const step of sequence) {
          await set(step, true)
          await page.waitForTimeout(1050)
          await set(step, false)
        }
      } else {
        await page.evaluate((at) => window.tick(at), at)
        await set(codes, false)
        if (scene === 'abyss') await set(['KeyE'], true)
        await page.evaluate((scene) => window.tick(scene === 'abyss' ? 8 : 1), scene)
        if (scene === 'abyss') await set(['KeyE'], false)
        await page.screenshot({ path: join(out, `${scene}-${mode}.jpg`), quality: 92 })
      }
    }
    if (!baseline)
      assert.equal(await page.evaluate(() => localStorage.getItem('orcinus.v2.passage')), null)
    assert.deepEqual(errors, [])
    if (motion) {
      const video = page.video()
      if (video) {
        await context.close()
        await video.saveAs(join(out, `${scene}-${mode}.webm`))
      }
    }
    console.log(mode, scene)
  } finally {
    await context.close()
  }
}

try {
  writeFileSync(
    previous,
    execFileSync('git', ['show', `${checkpoint}:build/ORCINUS.html`], {
      maxBuffer: 8 * 1024 * 1024,
    }),
  )
  for (const scene of scenes) {
    if (process.env.CHAPTERS && !process.env.CHAPTERS.split(',').includes(String(scene[1]))) continue
    if (motion && !pursuit && !['pool', 'coast'].includes(scene[0])) continue
    for (const mode of modes) {
      if (
        !['before', 'hybrid'].includes(mode) &&
        (performance || motion || (!full && scene[0] !== 'pool'))
      )
        continue
      if (!process.env.ONLY || process.env.ONLY === mode) await run(mode, scene)
    }
  }
  if (performance) {
    const cdp = await browser.newBrowserCDPSession()
    const { gpu } = await cdp.send('SystemInfo.getInfo')
    const report = {
      browser: browser.version(),
      renderer: gpu.auxAttributes?.glRenderer,
      samples: results,
    }
    writeFileSync(join(out, 'performance.json'), JSON.stringify(report, null, 2) + '\n')
    console.table(results)
  }
} finally {
  await browser.close()
  rmSync(scratch, { recursive: true, force: true })
}
