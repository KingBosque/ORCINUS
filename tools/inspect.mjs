import { chromium } from 'playwright'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { route } from './route.mjs'
const bundle = await build({
  entryPoints: ['src/sim.ts'],
  bundle: true,
  write: false,
  format: 'esm',
})
const { simulation } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const actions = route(simulation(readFileSync('build/sea.wasm')), false, true, true, true)
const browser = await chromium.launch({
  args: process.env.RADEON ? ['--enable-gpu', '--use-angle=gl'] : [],
})
try {
  const p = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: process.argv.includes('--compact') ? 0.5 : 1,
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  await p.addInitScript(() => {
    let next, time
    window.requestAnimationFrame = (fn) => {
      next = fn
      return 1
    }
    window.run = (keys) => {
      if (!time) time = performance.now()
      const map = {
        R: 'ArrowRight',
        L: 'ArrowLeft',
        U: 'ArrowUp',
        D: 'ArrowDown',
        '+': 'ShiftLeft',
        E: 'KeyE',
        Q: 'KeyQ',
        B: 'Space',
      }
      for (const k in map)
        window.dispatchEvent(
          new KeyboardEvent(keys.includes(k) ? 'keydown' : 'keyup', { code: map[k] }),
        )
      next((time += 100))
    }
  })
  await p.goto(pathToFileURL(resolve('build/ORCINUS.html')).href)
  await p.waitForSelector('#begin:enabled', { timeout: 6000 })
  const shot = (name) =>
    process.argv.includes('--check') ||
    ![
      'load',
      'swing',
      'lair',
      'dodge',
      'gill',
      'cinder',
      'decoy',
      'shell',
      'tideway',
      'geyser',
      'found',
      'trail',
      'ribbon',
      'together',
    ].includes(name)
      ? undefined
      : p.screenshot({ path: 'docs/' + name + '.jpg', quality: 89 })
  await p.evaluate(() => window.run(''))
  await shot('title')
  if (process.argv.includes('--low')) {
    await p.locator('#help').evaluate((b) => b.click())
    await p.check('#low')
    await p.locator('#resume').evaluate((b) => b.click())
  }
  await p.evaluate(() => document.querySelector('#begin').click())
  const batch = []
  for (const [keys, name] of actions) {
    batch.push(keys)
    if (!name && batch.length < 12) continue
    await p.evaluate((list) => list.forEach((k) => window.run(k)), batch.splice(0))
    if (name) {
      await p.waitForTimeout(120)
      await shot(name)
      console.log(name, await p.locator('#chapter').textContent())
    }
  }
  assert.match(await p.locator('#chapter').textContent(), /Far Shore/)
  await p.keyboard.press('Escape')
  assert.ok(await p.isVisible('#menu'))
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.seal')), '1')
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.spiral')), '2')
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.bluefin')), '1')
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.giant')), '1')
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.freed')), '1')
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.haunts')), '31')
  await p.reload()
  await p.waitForSelector('#begin:enabled', { timeout: 5000 })
  assert.equal(await p.locator('#begin').textContent(), 'Continue')
  await p.evaluate(() => {
    document.querySelector('#begin').click()
    window.run('')
  })
  assert.match(await p.locator('#chapter').textContent(), /Far Shore/)
  await p.keyboard.press('Escape')
  await p.locator('#quit').evaluate((b) => b.click())
  await p.locator('#new').evaluate((b) => b.click())
  assert.match(await p.locator('#chapter').textContent(), /Behind Glass/)
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.seal')), null)
  assert.equal(await p.evaluate(() => localStorage.getItem('orcinus.v2.passage.haunts')), null)
  assert.deepEqual(errors, [])
  console.log('Full keyboard route, pause and reload passed')
} finally {
  await browser.close()
}
