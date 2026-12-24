// Runs the kit as a developer would: a TypeScript widget, in the editor, in a real browser. Needs Chrome, so it runs on GitHub.
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const WIDGET = 'Smoke-Test'
const folder = `src/widgets/${WIDGET}`

// Uses SE_API before anything has loaded, and keeps all it is sent where the test can read it.
const CODE = `
const seen: any = { events: [], sessions: [], api: {} };
(window as any).seen = seen;
const early = SE_API.getOverlayStatus();
window.addEventListener('onWidgetLoad', async (obj) => {
  seen.load = obj.detail.fieldData;
  seen.api.status = await early;
  await SE_API.store.set('smoke', { score: 3 });
  seen.api.store = await SE_API.store.get('smoke');
  seen.api.clean = await SE_API.sanitize('hello');
  seen.ready = true;
});
window.addEventListener('onEventReceived', (obj) => { seen.events.push(obj.detail); });
window.addEventListener('onSessionUpdate', (obj) => { seen.sessions.push(obj.detail.session); });
`
const FIELDS = {
  title: { type: 'text', label: 'Title', value: 'Hi $& there' },
  test: { type: 'button', label: 'Press me', value: 'pressed', group: 'Buttons' },
}

let server, browser
try {
  await fs.mkdir(folder, { recursive: true })
  await fs.writeFile(`${folder}/custom.ts`, CODE)
  await fs.writeFile(`${folder}/custom.html`, '<h1 id="title">{{title}}</h1>')
  await fs.writeFile(`${folder}/custom.css`, 'h1 { color: rgb(1, 2, 3); }')
  await fs.writeFile(`${folder}/custom.json`, JSON.stringify(FIELDS))

  server = await createServer({ server: { port: 5199, strictPort: true } })
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
  const problems = []
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()) })

  await page.goto('http://localhost:5199/')
  await page.getByRole('button', { name: WIDGET }).click()
  await page.getByRole('button', { name: 'Test Widget' }).click()
  await page.waitForSelector('iframe')
  // Vite may reload the page once, after it has found every dependency.
  await page.waitForTimeout(5000)
  const inWidget = fn => page.evaluate(`(${fn})(document.querySelector('iframe').contentWindow)`)
  const until = async (what, fn) => {
    for (let i = 0; i < 50; i++) {
      if (await inWidget(fn).catch(() => false)) return
      await page.waitForTimeout(200)
    }
    throw new Error(`Never happened: ${what}. Seen: ${JSON.stringify(await inWidget(w => w.seen).catch(String)).slice(0, 2000)}. Problems: ${problems.join(' | ')}`)
  }
  const events = () => inWidget(w => w.seen.events)
  const press = name => page.getByRole('button', { name, exact: true }).click()

  await until('the widget loads', w => w.seen?.ready)
  const { api, load } = await inWidget(w => w.seen)
  assert.deepEqual(api.status, { isEditorMode: true, muted: false })
  assert.deepEqual(api.store, { score: 3 })
  assert.equal(api.clean.result.message, 'hello')
  assert.equal(load.title, 'Hi $& there')
  assert.equal(await inWidget(w => w.document.querySelector('#title').textContent), 'Hi $& there')
  await until('the store change comes back', w => w.seen.events.some(e => e.listener === 'kvstore:update' && e.event.data.key === 'customWidget.smoke'))

  const before = (await events()).length
  for (let i = 0; i < 20; i++) await press('Random Event')
  assert.equal((await events()).length, before + 20)

  await press('Gifted Sub Event')
  const gifts = (await events()).slice(before + 20)
  assert.equal(gifts.length, 4)
  assert.equal(gifts[0].event.bulkGifted, true)
  await until('the session follows', w => w.seen.sessions.length > 0)

  await page.locator('.text-input').click()
  await page.keyboard.type('!hello <b> & you')
  await page.keyboard.press('Enter')
  const message = (await events()).at(-1)
  assert.equal(message.listener, 'message')
  assert.equal(message.event.data.text, '!hello <b> & you')
  assert.equal(message.event.renderedText, '!hello &lt;b&gt; &amp; you')

  await page.locator('.custom-field-header', { hasText: 'Buttons' }).click()
  await press('Press me')
  await until('the button arrives', w => w.seen.events.some(e => e.listener === 'event:test' && e.event.value === 'pressed'))

  await page.screenshot({ path: 'editor.png' })
  assert.deepEqual(problems, [])
  console.log('The kit works in a browser')
} finally {
  await browser?.close()
  await server?.close()
  await fs.rm(folder, { recursive: true, force: true })
}
process.exit(0)
