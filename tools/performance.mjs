import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const chapter = process.argv[2]
  await page.goto(
    pathToFileURL(resolve('build/ORCINUS.html')).href +
      (chapter ? '#scene=chapter' + Number(chapter) : ''),
  )
  await page.click('#begin')
  for (const low of [false, true]) {
    if (low) {
      await page.keyboard.press('Escape')
      await page.check('#low')
      await page.click('#quit')
      await page.click(chapter ? '#begin' : '#new')
    }
    await page.keyboard.down('ArrowRight')
    await page.keyboard.down('Shift')
    const result = await page.evaluate(async () => {
      const frames = [],
        start = performance.now()
      let last = start
      while (last - start < 4600) {
        const t = await new Promise((resolve) => requestAnimationFrame(resolve))
        frames.push(t - last)
        last = t
      }
      const c = document.querySelector('canvas')
      return {
        width: c.width,
        height: c.height,
        fps: Math.round((1000 * frames.length) / (last - start)),
        p95: Math.round(frames.sort((a, b) => a - b)[Math.floor(frames.length * 0.95)]),
      }
    })
    await page.keyboard.up('ArrowRight')
    await page.keyboard.up('Shift')
    console.log(result)
  }
} finally {
  await browser.close()
}
