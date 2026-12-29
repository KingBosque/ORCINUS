import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
const before = process.argv[2] === 'before'
const browser = await chromium.launch()
try {
  const p = await browser.newPage({
    viewport: { width: 800, height: 450 },
    recordVideo: { dir: mkdtempSync(tmpdir() + '/orca-'), size: { width: 800, height: 450 } },
  })
  const v = p.video()
  await p.goto(
    pathToFileURL(resolve(before ? '/tmp/far.html' : 'build/ORCINUS.html')).href +
      '#scene=chapter4',
  )
  await p.click('#begin')
  const hold = async (keys, ms) => {
    for (const k of keys) await p.keyboard.down(k)
    await p.waitForTimeout(ms)
    for (const k of keys) await p.keyboard.up(k)
  }
  await hold(['Shift', 'ArrowDown'], 2800)
  await p.keyboard.press('e')
  await hold(['Space'], 850)
  await hold(['Shift', 'ArrowRight'], 2000)
  await p.keyboard.press('q')
  await hold(['ArrowDown', 'Shift'], 1900)
  await hold(['Space'], 1300)
  await hold(['ArrowLeft', 'Shift'], 1700)
  await p.screenshot({ path: before ? '/tmp/old.jpg' : '/tmp/new.jpg' })
  await p.close()
  await v.saveAs('docs/' + (before ? 'before' : 'after') + '-dive.webm')
} finally {
  await browser.close()
}
