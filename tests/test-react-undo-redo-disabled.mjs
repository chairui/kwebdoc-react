import { exe, BASE_URL } from './_env.mjs'
// React 撤销/重做按钮禁用态：core store 的 canUndo/canRedo → 工具栏按钮 disabled。
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe })
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
const results = []
page.on('pageerror', (e) => results.push('PAGEERR ' + String(e)))
let n = 0
const check = (name, cond, detail) => {
  n++
  results.push(`${cond ? 'PASS' : 'FAIL'} [${n}] ${name}${cond ? '' : ' :: ' + JSON.stringify(detail)}`)
}

await page.goto(BASE_URL, { waitUntil: 'networkidle' })
await page.waitForTimeout(800)

const undoBtn = () => page.locator('.toolbar-main .tgroup button[title^="撤销"]')
const redoBtn = () => page.locator('.toolbar-main .tgroup button[title^="重做"]')
const disabled = async (loc) => loc.evaluate((b) => b.disabled)

check('初始撤销按钮禁用', await disabled(undoBtn()) === true, { disabled: await disabled(undoBtn()) })
check('初始重做按钮禁用', await disabled(redoBtn()) === true, { disabled: await disabled(redoBtn()) })

// 通过真实 UI 路径制造一次可撤销操作：点击正文建立光标 → 键入文本（走引擎 pushUndo）
await page.locator('.canvas-unit').first().click({ position: { x: 40, y: 40 } })
await page.waitForTimeout(150)
await page.keyboard.type('React 撤销测试')
await page.waitForTimeout(300)
check('有可撤销操作时撤销按钮启用', await disabled(undoBtn()) === false, { disabled: await disabled(undoBtn()) })

// 逐字输入会入多条 undo 记录；持续撤销直到栈空（kdocs 行为：每条记录独立可撤销）
let undoClicks = 0
while (await disabled(undoBtn()) === false && undoClicks < 60) {
  await undoBtn().click()
  undoClicks++
  await page.waitForTimeout(40)
}
check('撤销至栈空后撤销按钮禁用', await disabled(undoBtn()) === true, { undoClicks, disabled: await disabled(undoBtn()) })
check('撤销后重做按钮启用', await disabled(redoBtn()) === false, { disabled: await disabled(redoBtn()) })

let redoClicks = 0
while (await disabled(redoBtn()) === false && redoClicks < 60) {
  await redoBtn().click()
  redoClicks++
  await page.waitForTimeout(40)
}
check('重做后撤销按钮启用', await disabled(undoBtn()) === false, { redoClicks, disabled: await disabled(undoBtn()) })
check('重做至栈空后重做按钮禁用', await disabled(redoBtn()) === true, { redoClicks, disabled: await disabled(redoBtn()) })

console.log(results.join('\n'))
await browser.close()
process.exit(results.some((r) => r.startsWith('FAIL') || r.startsWith('PAGEERR')) ? 1 : 0)
