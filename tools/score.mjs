import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const browser = await chromium.launch()
try {
  const p = await browser.newPage({ viewport: { width: 800, height: 450 } })
  await p.addInitScript(() => {
    window.notes = 0
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      if (this.frequency.value === 110 && this.context.state === 'running') window.notes++
      return start.apply(this, args)
    }
  })
  await p.goto(pathToFileURL(resolve('build/ORCINUS.html')).href + '#scene=chapter1')
  await p.click('#begin')
  await p.waitForFunction(() => window.notes > 0, null, { timeout: 7000 })
  await p.keyboard.press('Escape')
  await p.uncheck('#music')
  await p.click('#resume')
  const before = await p.evaluate(() => window.notes)
  await p.waitForTimeout(4100)
  assert.equal(await p.evaluate(() => window.notes), before)
  console.log('Live score starts and stops scheduling the coast bass after music is disabled')
} finally {
  await browser.close()
}
