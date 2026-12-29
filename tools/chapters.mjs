// Exercise the actual picker and ensure a replay cannot advance the campaign.
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch()
try {
  const p = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  const url = pathToFileURL(resolve('build/ORCINUS.html')).href
  await p.goto(url)
  await p.waitForSelector('#begin:enabled')
  await p.evaluate(() => localStorage.setItem('orcinus.v2.passage', '12'))
  const names = await p.locator('optgroup option').allTextContents()
  assert.equal(names.length, 22)
  for (const i of [13, 14, 15, 16, 17, 18, 19, 20, 21]) {
    await p.selectOption('#benchmark', 'chapter' + i)
    await p.waitForFunction(
      () =>
        document.querySelector('#begin').textContent === 'Play selection' &&
        document.querySelector('#benchmark').value === location.hash.slice(7),
    )
    await p.click('#begin')
    await p.waitForSelector('#hud:visible')
    assert.ok((await p.locator('#chapter').textContent()).includes(names[i]))
    await p.keyboard.press('Escape')
    await p.click('#restart')
    await p.waitForSelector('#hud:visible')
    await p.keyboard.press('Escape')
    await p.click('#quit')
    assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage')), '12')
    await p.goto(url + '?from=' + i)
    await p.waitForSelector('#begin:enabled')
  }
  await p.click('#begin')
  assert.match(await p.locator('#chapter').textContent(), /Homecoming/)
  assert.deepEqual(errors, [])
  console.log('Chapter selection, retry, isolation and legacy Homecoming save passed')
} finally {
  await browser.close()
}
