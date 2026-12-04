// React 与 Vue UI 对齐专项：字号增/减图标、项目符号样式、表格浮动菜单布局、语言下拉持久化。
import { exe, BASE_URL } from './_env.mjs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] })
let pass = 0, fail = 0
const check = (name, cond, info) => {
  if (cond) { pass++; console.log('PASS', name) }
  else { fail++; console.log('FAIL', name, JSON.stringify(info || {})) }
}

const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errs = []
page.on('pageerror', (e) => errs.push(e.message))
await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' })
await page.waitForSelector('.toolbar', { timeout: 15000 })
await page.waitForTimeout(400)

// ---- 1. 字号增/减按钮：内联 SVG（不依赖不存在的 remixicon class） ----
const fs = await page.evaluate(() => [...document.querySelectorAll('.fs-step-btn')].map((b) => ({
  svg: !!b.querySelector('svg.fs-ico'),
  paths: b.querySelectorAll('svg path').length,
  width: Math.round(b.getBoundingClientRect().width),
  title: b.title,
})))
check('字号增/减按钮各渲染一个内联 SVG', fs.length === 2 && fs.every((b) => b.svg && b.paths === 1), fs)
check('字号按钮图标有可见宽度', fs.every((b) => b.width >= 16), fs)
check('字号按钮 title 文案正确', fs[0]?.title.includes('增大') && fs[1]?.title.includes('减小'), fs)

// ---- 2. 项目符号面板：不同样式用不同内联 SVG ----
await page.locator('button[title="项目符号"]').first().click({ force: true }).catch(() => {})
await page.waitForTimeout(250)
const bullets = await page.evaluate(() => {
  const cards = [...document.querySelectorAll('.bullet-panel .bullet-card')]
  const sigs = cards.map((c) => [...c.querySelectorAll('svg path')].map((p) => p.getAttribute('d')).join('|'))
  return { count: cards.length, svgs: cards.filter((c) => c.querySelector('svg')).length, unique: new Set(sigs).size }
})
check('项目符号面板含 8 项（无 + 7 样式）', bullets.count === 8, bullets)
check('7 种项目符号均为内联 SVG', bullets.svgs === 7, bullets)
check('7 种项目符号样式各不相同', bullets.unique === 8, bullets)

// ---- 3. 表格浮动菜单：横排 flex 布局（注入 DOM 校验 CSS 规则） ----
const tm = await page.evaluate(() => {
  const el = document.createElement('div')
  el.className = 'table-menu'
  el.innerHTML = '<span class="tm-badge">1x1</span><div class="tm-group"><button class="tm-btn">插入</button></div><div class="tm-group"><button class="tm-btn">合</button></div>'
  document.body.appendChild(el)
  const cs = getComputedStyle(el)
  const snap = {
    display: cs.display, position: cs.position,
    height: Math.round(el.getBoundingClientRect().height),
    lefts: [...el.querySelectorAll('.tm-group')].map((g) => Math.round(g.getBoundingClientRect().left)),
  }
  el.remove()
  return snap
})
check('表格浮动菜单为 flex 横排', tm.display === 'flex', tm)
check('表格浮动菜单为 fixed 定位', tm.position === 'fixed', tm)
check('表格浮动菜单高度紧凑（<=48px）', tm.height <= 48, tm)
check('表格菜单按钮水平排列', tm.lefts.length === 2 && tm.lefts[1] > tm.lefts[0], tm)

// ---- 4. 语言下拉：自定义风格 + 浏览器持久化 ----
const langBtn = page.locator('[data-testid="language-btn"]')
check('语言下拉按钮（非原生 select）可见', await langBtn.isVisible())
await langBtn.click()
await page.waitForTimeout(150)
check('语言下拉面板可见', await page.locator('.dd-panel.lang-panel').isVisible())
await page.locator('.dd-panel.lang-panel .dd-item', { hasText: 'EN' }).last().click()
await page.waitForTimeout(300)
const before = await page.evaluate(() => ({
  mirror: document.querySelector('[data-testid="language-switch"]')?.value,
  label: document.querySelector('[data-testid="language-btn"] .lab')?.textContent,
  ls: localStorage.getItem('kwebdoc-locale'),
}))
check('切换 EN 后镜像 select 同步', before.mirror === 'en-US', before)
check('切换 EN 后按钮文案同步', before.label === 'EN', before)
check('语言偏好写入 localStorage', before.ls === 'en-US', before)
await page.reload({ waitUntil: 'domcontentloaded' })
await page.waitForSelector('[data-testid="language-btn"]', { timeout: 15000 })
await page.waitForTimeout(300)
const after = await page.evaluate(() => ({
  mirror: document.querySelector('[data-testid="language-switch"]')?.value,
  label: document.querySelector('[data-testid="language-btn"] .lab')?.textContent,
}))
check('刷新后语言保持 EN（按钮）', after.label === 'EN', after)
check('刷新后语言保持 EN（镜像）', after.mirror === 'en-US', after)

check('无运行时错误', errs.length === 0, errs)
console.log(`\n=== ${pass} passed, ${fail} failed ===`)
await browser.close()
process.exit(fail ? 1 : 0)
