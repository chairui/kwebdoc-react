import { exe, BASE_URL, fixture } from './_env.mjs'
// React demo smoke：渲染、StrictMode 无重复实例、编辑命令、导入导出入口、无 JS 错误。
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
const consoleErrors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })

let pass = 0, fail = 0
const check = (name, cond, info) => {
  if (cond) { pass++; console.log('PASS', name) }
  else { fail++; console.log('FAIL', name, JSON.stringify(info || {})) }
}

await page.goto(BASE_URL, { waitUntil: 'networkidle' })
await page.waitForTimeout(1200)

check('页面标题为 React 演示站', (await page.title()).includes('React'), { title: await page.title() })
check('根编辑器已渲染', await page.locator('.kwebdoc-editor').count() === 1)
check('工具栏已渲染', await page.locator('.toolbar').count() === 1)
check('编辑视口已渲染', await page.locator('#viewport, .viewport').count() >= 1)
check('页面画布已渲染', await page.locator('.pages .canvas-unit, .pages > *').count() > 0)
check('状态栏已渲染', await page.locator('.statusbar').count() === 1)
check('标题栏渲染', await page.locator('.titlebar').count() === 1)

// StrictMode：KwebDocEditor 只渲染一次根，编辑画布不重复
const units = await page.locator('.canvas-unit').count()
const pages = await page.locator('.pages').count()
const roots = await page.locator('.kwebdoc-editor').count()
check('StrictMode 无重复编辑器根', roots === 1, { roots })
check('StrictMode 无重复 pages 容器', pages === 1, { pages })
check('页面画布数量合理（1~50）', units >= 1 && units <= 50, { units })

// 状态同步：字数 / 页码来自 core subscribe
const charsText = await page.locator('.statusbar').innerText()
check('状态栏显示页面/字数', /页面:\s*\d+\/\d+/.test(charsText) && /字数:/.test(charsText), { text: charsText })

// 加粗命令：点击工具栏按钮后 core 状态应响应（无异常即可）
await page.locator('.toolbar button[title^="加粗"]').first().click({ force: true }).catch(() => {})
await page.waitForTimeout(200)
check('加粗命令无页面错误', errors.length === 0, { errors })

// 查找面板：Ctrl+F 打开
await page.keyboard.press('Control+f')
await page.waitForTimeout(200)
check('Ctrl+F 打开查找面板', await page.locator('.find-panel').count() === 1)
await page.locator('[data-testid="find-input"]').fill('测试')
await page.waitForTimeout(200)
check('查找输入可编辑', await page.locator('[data-testid="find-input"]').inputValue() === '测试')

check('无页面 JS 错误', errors.length === 0, { errors })
const realConsoleErrors = consoleErrors.filter((e) => !/404|favicon/i.test(e))
check('无控制台错误', realConsoleErrors.length === 0, { errors: realConsoleErrors.slice(0, 3) })

console.log('')
console.log(`RESULT ${pass} pass / ${fail} fail`)
await browser.close()
process.exit(fail ? 1 : 0)
