import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const browser = await chromium.launch()
const url = pathToFileURL(resolve('build/ORCINUS.html')).href
try {
  const pad = await browser.newPage({ viewport: { width: 960, height: 540 } })
  await pad.addInitScript(() => {
    const controller = {
      connected: true,
      axes: [1, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })),
    }
    controller.buttons[7].value = 1
    controller.buttons[0].pressed = true
    navigator.getGamepads = () => [controller]
    window.controller = controller
  })
  await pad.goto(url)
  await pad.waitForSelector('#hud:visible', { timeout: 5000 })
  await pad.waitForFunction(
    () => document.querySelector('#chapter').textContent.includes('Beyond the Gate'),
    undefined,
    { timeout: 10000 },
  )
  await pad.evaluate(() => {
    window.controller.buttons[9].pressed = true
  })
  await pad.waitForSelector('#menu:visible', { timeout: 3000 })
  await pad.close()
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 844, height: 390 } })
  await p.goto(url)
  await p.tap('#begin')
  assert.ok(await p.isVisible('#stick'))
  const touch = await p.context().newCDPSession(p)
  const { x, y } = await p.locator('#stick').boundingBox()
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: x + 94, y: y + 52 }],
  })
  await p.waitForFunction(
    () => document.querySelector('#chapter').textContent.includes('Beyond the Gate'),
    undefined,
    { timeout: 10000 },
  )
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await p.tap('#pause')
  assert.ok(await p.isVisible('#menu'))
  console.log('Emulated standard gamepad and touchscreen each reached the gate and paused')
} finally {
  await browser.close()
}
