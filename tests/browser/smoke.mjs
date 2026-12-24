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
  title: { type: 'text', label: 'Title', value: 'Hi $& there', group: 'Text' },
  font: { type: 'googleFont', label: 'Font', value: 'Roboto', group: 'Text' },
  size: { type: 'slider', label: 'Size', value: 40, min: 10, max: 100, step: 5, group: 'Text' },
  color: { type: 'colorpicker', label: 'Colour', value: '#7c3aed', group: 'Text' },
  shadow: { type: 'checkbox', label: 'Shadow', value: true, group: 'Text' },
  side: { type: 'dropdown', label: 'Side', value: 'left', options: { left: 'Left', right: 'Right' }, group: 'Text' },
  test: { type: 'button', label: 'Press me', value: 'pressed', group: 'Buttons' },
}

let server, browser
try {
  await fs.mkdir(folder, { recursive: true })
  await fs.writeFile(`${folder}/custom.ts`, CODE)
  await fs.writeFile(`${folder}/custom.html`, '<h1 id="title">{{title}}</h1>')
  await fs.writeFile(`${folder}/custom.css`, 'h1 { color: {{color}}; font: 700 {{size}}px "{{font}}"; margin: 20px; }')
  await fs.writeFile(`${folder}/custom.json`, JSON.stringify(FIELDS))

  server = await createServer({ server: { port: 5199, strictPort: true } })
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome' })
  await fs.mkdir('screenshots', { recursive: true })
  // One context, so the editor and the OBS page share storage as two tabs would.
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', error => problems.push(error.message))
  page.on('console', message => { if (message.type() === 'error') problems.push(message.text()) })

  let shots = 0
  const shoot = async (name) => {
    // Long enough for colours to finish fading after a change of theme.
    await page.waitForTimeout(400)
    await page.screenshot({ path: `screenshots/${++shots}-${name}.png` })
  }
  const theme = value => page.emulateMedia({ colorScheme: value })
  await theme('light')

  await page.goto('http://localhost:5199/')
  await page.getByPlaceholder('Search widgets').fill('smoke')
  assert.equal(await page.getByRole('listitem').count(), 1)
  await shoot('home')
  await page.getByRole('link', { name: WIDGET }).first().click()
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
  const tab = name => page.getByRole('tab', { name }).click()

  await until('the widget loads', w => w.seen?.ready)
  const { api, load } = await inWidget(w => w.seen)
  assert.deepEqual(api.status, { isEditorMode: true, muted: false })
  assert.deepEqual(api.store, { score: 3 })
  assert.equal(api.clean.result.message, 'hello')
  assert.equal(load.title, 'Hi $& there')
  assert.equal(await inWidget(w => w.document.querySelector('#title').textContent), 'Hi $& there')
  await until('the store change comes back', w => w.seen.events.some(e => e.listener === 'kvstore:update' && e.event.data.key === 'customWidget.smoke'))

  await shoot('chat-light')
  await tab('Events')
  const before = (await events()).length
  for (let i = 0; i < 20; i++) await press('Random event')
  assert.equal((await events()).length, before + 20)

  await page.getByLabel('Kind').selectOption('bulk')
  await page.getByLabel('Subs gifted').fill('3')
  await press('Send sub')
  const gifts = (await events()).slice(before + 20)
  assert.equal(gifts.length, 4)
  assert.equal(gifts[0].event.bulkGifted, true)
  await until('the session follows', w => w.seen.sessions.length > 0)

  await page.getByLabel('Kind').selectOption('resub')
  await page.getByLabel('Months').fill('12')
  await press('Send sub')
  assert.equal((await events()).at(-1).event.amount, 12)
  const tip = page.getByLabel('Amount', { exact: true }).first()
  await tip.fill('')
  await tip.pressSequentially('0.05')
  await press('Send tip')
  assert.equal((await events()).at(-1).event.amount, 0.05)
  await theme('dark')
  await shoot('events-dark')

  await tab('Points')
  await page.getByLabel('Name', { exact: true }).fill('Hydrate')
  await page.getByText('Viewer has to write a message').click()
  await press('Add reward')
  await page.getByLabel('Message for Hydrate').fill('drink <up>')
  await shoot('points-dark')
  await press('Redeem')
  const [redeem, redeemMessage] = (await events()).slice(-2)
  assert.equal(redeem.event.data.redemption, 'Hydrate')
  assert.equal(redeemMessage.event.data.text, 'drink <up>')
  assert.ok(redeemMessage.event.data.tags['custom-reward-id'])

  await tab('Session')
  await page.getByLabel('Followers').first().fill('77')
  await until('an edited goal arrives', w => w.seen.sessions.at(-1)?.['follower-goal'].amount === 77)
  await theme('light')
  await shoot('session-light')

  await tab('Chat')
  await press('Add an emote')
  await page.getByPlaceholder('Search emotes').fill('kappa')
  await page.waitForTimeout(1000)
  await shoot('emotes-light')
  await page.getByRole('button', { name: 'Kappa', exact: true }).click()
  await page.getByRole('button', { name: /^Badge 1: / }).click()
  await page.getByPlaceholder('Search badges').fill('moderator')
  await page.getByRole('button', { name: 'Moderator', exact: true }).click()
  await press('Send')
  const kappa = (await events()).at(-1).event
  assert.equal(kappa.data.text, 'Kappa')
  assert.match(kappa.renderedText, /^<img [^>]+>$/)
  assert.deepEqual(kappa.data.emotes.map(({ name, start, end }) => [name, start, end]), [['Kappa', 0, 4]])
  assert.equal(kappa.data.badges[0].type, 'moderator')
  assert.equal(kappa.data.tags.mod, '1')
  const composer = page.getByRole('textbox', { name: 'Chat message' })
  await composer.click()
  await page.keyboard.type('!hello <b> & you')
  await page.keyboard.press('Enter')
  const message = (await events()).at(-1)
  assert.equal(message.listener, 'message')
  assert.equal(message.event.data.text, '!hello <b> & you')
  assert.equal(message.event.renderedText, '!hello &lt;b&gt; &amp; you')

  await composer.press('ArrowUp')
  assert.equal(await composer.innerText(), '!hello <b> & you')
  await composer.press('ArrowDown')
  assert.equal(await composer.innerText(), '')

  await page.getByRole('button', { name: /^Font: / }).click()
  await page.waitForTimeout(1500)
  await shoot('fonts-light')
  await page.keyboard.press('Escape')

  // The same widget in OBS hears the button too.
  const obs = await context.newPage()
  await obs.goto(`http://localhost:5199/preview-widget?name=${WIDGET}`)
  await obs.waitForFunction(() => document.querySelector('iframe')?.contentWindow.seen?.ready)
  await press('Buttons')
  await press('Press me')
  await obs.waitForFunction(() => document.querySelector('iframe').contentWindow.seen.events.some(e => e.listener === 'event:test'))
  await obs.close()
  await until('the button arrives', w => w.seen.events.some(e => e.listener === 'event:test' && e.event.value === 'pressed'))

  await press('Simulate chat')
  await until('the widget restarts for the simulation', w => w.seen?.ready && w.seen.events.every(e => e.listener !== 'event:test'))
  for (let i = 0; i < 40 && !(await events()).some(e => e.listener.endsWith('-latest')); i++) await page.waitForTimeout(1000)
  assert.ok((await events()).some(e => e.listener.endsWith('-latest')), 'the simulation sends events')
  const soFar = (await events()).length
  await page.waitForTimeout(4000)
  assert.ok((await events()).length > soFar, 'the simulation carries on after an event')
  await press('Stop simulation')

  await page.getByLabel('Title').fill('Changed')
  await until('the widget restarts with the new title', w => w.document.querySelector('#title')?.textContent === 'Changed')
  await page.setViewportSize({ width: 1024, height: 700 })
  await page.waitForTimeout(500)
  await shoot('small-light')

  // Behind the widget there must be nothing at all, or OBS would show it.
  await theme('dark')
  await page.setViewportSize({ width: 1600, height: 1000 })
  await page.getByLabel('Widget', { exact: true }).selectOption('Free-Chat-Widget')
  await page.waitForTimeout(3000)
  for (let i = 0; i < 8; i++) await press('Random message')
  await page.waitForTimeout(2000)
  await shoot('chat-widget-dark')

  await page.goto(`http://localhost:5199/preview-widget?name=${WIDGET}`)
  await until('the preview page loads the widget', w => w.seen?.ready)
  const behind = await page.evaluate(() => [document.documentElement, document.body, document.querySelector('iframe')].map(e => [getComputedStyle(e).backgroundColor, getComputedStyle(e).colorScheme]))
  assert.deepEqual(behind, [['rgba(0, 0, 0, 0)', 'normal'], ['rgba(0, 0, 0, 0)', 'normal'], ['rgba(0, 0, 0, 0)', 'light']])
  assert.deepEqual(problems, [])
  console.log('The kit works in a browser')
} finally {
  await browser?.close()
  await server?.close()
  await fs.rm(folder, { recursive: true, force: true })
}
process.exit(0)
