import { exe, BASE_URL } from './_env.mjs'
import { chromium } from 'playwright-core'

// React demo 与 Vue 共用 core：验证中文输入法首键不再泄漏到正文。
const browser = await chromium.launch({ executablePath: exe })
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
const errs = []
page.on('pageerror', e => errs.push(String(e)))
await page.route('**/config.json', async (route) => {
  const resp = await route.fetch()
  const json = await resp.json()
  json.debugHook = true
  await route.fulfill({ response: resp, body: JSON.stringify(json) })
})
await page.goto(BASE_URL, { waitUntil: 'networkidle' })
await page.waitForFunction(() => !!window.__kwebEd, null, { timeout: 20000 })
await page.waitForTimeout(300)

let pass = 0, fail = 0
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS', name, extra) }
  else { fail++; console.log('FAIL', name, extra) }
}
const textOf = () => page.evaluate(() => {
  const ed = window.__kwebEd
  return ed.doc.body.map(p => (p.runs || []).map(r => r.text || '').join('')).join('\n')
})
async function seed(uid) {
  await page.evaluate((id) => {
    const ed = window.__kwebEd
    ed.doc.body = [{ uid: id, type: 'p', align: 'left', indent: 0,
      runs: [{ t: 'text', text: '', size: 10.5 }] }]
    ed.applyCaret({ pid: id, off: 0 }, false)
    ed.relayout()
    ed.ime.focus({ preventScroll: true })
  }, uid)
  await page.waitForTimeout(50)
}
async function compose(data) {
  return page.evaluate((text) => {
    const ime = window.__kwebEd.ime
    ime.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'z', code: 'KeyZ', keyCode: 229, which: 229,
      isComposing: false, bubbles: true, cancelable: true
    }))
    ime.dispatchEvent(new CompositionEvent('compositionstart', { data: '', bubbles: true }))
    ime.dispatchEvent(new CompositionEvent('compositionupdate', { data: 'zhong', bubbles: true }))
    ime.dispatchEvent(new CompositionEvent('compositionend', { data: text, bubbles: true }))
  }, data)
}

await seed(992001)
await compose('中文输入法')
await page.waitForTimeout(100)
ok('中文输入法首字母不泄漏', (await textOf()) === '中文输入法', JSON.stringify(await textOf()))

await seed(992002)
await page.keyboard.type('hello')
await page.waitForTimeout(100)
ok('英文输入保持正常', (await textOf()) === 'hello', JSON.stringify(await textOf()))

ok('无页面脚本错误', errs.length === 0, errs.join(' | '))
console.log(`===== ${pass} 通过 / ${fail} 失败 =====`)
await browser.close()
process.exit(fail ? 1 : 0)
