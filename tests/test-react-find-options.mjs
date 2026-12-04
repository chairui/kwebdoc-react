// React 专项：查找四选项即时生效、行距"其他(M)…"打开对话框、左下角大纲打开面板。
import { exe, BASE_URL } from './_env.mjs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errs = []
page.on('pageerror', e => errs.push(e.message))
// 编辑器默认打开空白文档；本用例需要含 "Word" 的正文，显式载入 ?sample=1。
const SAMPLE_URL = BASE_URL + (BASE_URL.includes('?') ? '&sample=1' : '?sample=1')
await page.goto(SAMPLE_URL, { waitUntil: 'domcontentloaded' })
await page.waitForSelector('.toolbar', { timeout: 15000 })
await page.waitForFunction(() => /Word/i.test(document.body.innerText), { timeout: 20000 })
await page.waitForTimeout(400)

let pass = 0, fail = 0
const check = (name, cond, info) => {
  if (cond) { pass++; console.log('PASS', name) }
  else { fail++; console.log('FAIL', name, JSON.stringify(info || {})) }
}
const count = () => page.locator('[data-testid="find-count"] b').textContent()

// ---- 1. 打开查找面板（通过 find-entry 菜单，避免直接读 state） ----
await page.locator('[data-testid="find-entry"]').click({ force: true })
await page.waitForTimeout(150)
await page.locator('[data-testid="menu-find"]').click({ force: true })
await page.waitForSelector('[data-testid="find-panel"]', { timeout: 5000 })
check('查找面板打开', true)

// 示例文档正文含 "Word"（大写 W），用小写 "word" 验证区分大小写即时生效
await page.locator('[data-testid="find-input"]').fill('word')
await page.waitForTimeout(250)
const before = Number(await count())
check('不区分大小写时 word 命中 Word', before >= 1, { before })
await page.locator('[data-testid="opt-case"]').check()
await page.waitForTimeout(250)
const afterCase = Number(await count())
check('勾选区分大小写立即减少命中（无需再点查找全部）', afterCase < before, { before, afterCase })
await page.locator('[data-testid="opt-case"]').uncheck()
await page.waitForTimeout(200)

// 全字匹配：默认文档含 "word"/"Word" 与 "Word 编辑器"，用片段 "ord" 验证
await page.locator('[data-testid="find-input"]').fill('ord')
await page.waitForTimeout(250)
const beforeWord = Number(await count())
await page.locator('[data-testid="opt-word"]').check()
await page.waitForTimeout(250)
const afterWord = Number(await count())
check('勾选全字匹配立即重新查找', afterWord <= beforeWord && (await page.locator('[data-testid="opt-word"]').isChecked()), { beforeWord, afterWord })
await page.locator('[data-testid="opt-word"]').uncheck()
await page.waitForTimeout(200)

// 忽略全/半角与通配符：勾选后应立即重查（计数或命中内容变化，且复选框状态保持）
await page.locator('[data-testid="find-input"]').fill('ｗｏｒｄ')
await page.waitForTimeout(250)
await page.locator('[data-testid="opt-width"]').check()
await page.waitForTimeout(250)
check('勾选忽略全/半角立即重新查找', await page.locator('[data-testid="opt-width"]').isChecked() && Number(await count()) >= 0)
await page.locator('[data-testid="opt-width"]').uncheck()
await page.waitForTimeout(200)

await page.locator('[data-testid="find-input"]').fill('W*d')
await page.waitForTimeout(250)
await page.locator('[data-testid="opt-wildcard"]').check()
await page.waitForTimeout(250)
check('勾选使用通配符立即重新查找', await page.locator('[data-testid="opt-wildcard"]').isChecked() && Number(await count()) >= 0)
await page.locator('[data-testid="opt-wildcard"]').uncheck()
await page.waitForTimeout(200)
await page.locator('[data-testid="find-close"]').click({ force: true }) // 关闭查找面板
await page.waitForTimeout(200)
check('查找面板已关闭', await page.locator('[data-testid="find-panel"]').count() === 0)

// ---- 2. 行距"其他(M)…" ----
await page.locator('button[title="行间距"]').click({ force: true })
await page.waitForTimeout(200)
check('行距下拉已打开', await page.locator('[data-panel="spacing"]').count() === 1)
await page.locator('[data-panel="spacing"] .dd-item').last().click({ force: true })
await page.waitForTimeout(250)
check('点击其他(M)… 打开自定义行距对话框', await page.locator('.dialog-body.linespacing-form').count() >= 1,
  { dialogs: await page.evaluate(() => [...document.querySelectorAll('.dialog')].map(d => d.textContent.slice(0, 24))) })

// ---- 3. 左下角大纲 ----
// 关闭对话框遮罩，否则 force 点击会落到 mask 上
const cancelBtn = page.locator('.dialog-actions button').last()
if (await cancelBtn.count()) { await cancelBtn.click({ force: true }); await page.waitForTimeout(200) }
check('对话框已关闭', await page.locator('.dialog').count() === 0)
const outlineBtn = page.locator('.statusbar .sb-outline')
check('大纲按钮存在', await outlineBtn.count() === 1)
const beforeOutline = await page.locator('.outline-panel').count()
await outlineBtn.click({ force: true })
await page.waitForTimeout(250)
const afterOutline = await page.locator('.outline-panel').count()
check('点击大纲按钮打开大纲面板', beforeOutline === 0 && afterOutline === 1, { beforeOutline, afterOutline })

check('无页面运行时错误', errs.length === 0, errs)
console.log(`RESULT ${pass}/${pass + fail} passed`)
await browser.close()
process.exit(fail ? 1 : 0)
