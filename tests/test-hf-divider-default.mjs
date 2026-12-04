// 页眉分割线默认行为专项：kdocs 默认不画横线，只有显式设置线型/颜色才出现。
import { exe, BASE_URL } from './_env.mjs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe })
let n = 0, pass = 0, fail = 0
const errs = []
const check = (name, cond, detail) => {
  n++
  if (cond) pass++; else fail++
  console.log(`${cond ? 'PASS' : 'FAIL'} [${n}] ${name}${cond ? '' : ' :: ' + JSON.stringify(detail)}`)
}

const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
page.on('pageerror', (e) => errs.push(String(e)))
// React demo 默认关闭 debugHook；仅在本次请求打开以取得编辑器实例。
await page.route('**/config.json', async (route) => {
  const resp = await route.fetch()
  const json = await resp.json()
  json.debugHook = true
  await route.fulfill({ response: resp, body: JSON.stringify(json) })
})
await page.goto(BASE_URL, { waitUntil: 'networkidle' })
await page.waitForFunction(() => !!window.__kwebEd, null, { timeout: 30000 })
await page.waitForTimeout(300)

const cfg = await page.evaluate(() => window.__kwebEd.hfConfig('header'))
check('默认页眉 border = false（不自动添加分割线）', cfg.border === false, cfg)

await page.evaluate(() => window.__kwebEd.beginHFInline('header', 0))
await page.waitForTimeout(250)
await page.locator('.hf-inline-edit').first().focus()
await page.keyboard.type('abc')
await page.waitForTimeout(250)
const n0 = await page.locator('[data-hf-divider]').count()
check('页眉输入文字后编辑态仍无分割线', n0 === 0, { n0 })

await page.evaluate(() => window.__kwebEd.hfSetBorder({ border: true, borderStyle: 'single' }))
await page.waitForTimeout(250)
const n1 = await page.locator('[data-hf-divider]').count()
check('显式设置线型后分割线正常出现', n1 >= 1, { n1 })

await page.evaluate(() => window.__kwebEd.hfSetBorder({ border: false }))
await page.waitForTimeout(250)
const n2 = await page.locator('[data-hf-divider]').count()
check('「删除横线」后分割线移除', n2 === 0, { n2 })

check('无运行时错误', errs.length === 0, errs)
console.log(`\nRESULT ${pass}/${n} passed${fail ? `, ${fail} FAILED` : ''}`)
await browser.close()
process.exit(fail ? 1 : 0)
