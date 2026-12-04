// React 表格浮动菜单与 Vue 对齐专项：九宫格对齐图标/命令、底纹色块、三项宽度菜单、拆分单元格。
import { exe, BASE_URL } from './_env.mjs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe })
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
const errs = []
page.on('pageerror', (e) => errs.push(String(e)))
await page.route('**/config.json', async (route) => {
  const resp = await route.fetch()
  const json = await resp.json()
  json.debugHook = true
  await route.fulfill({ response: resp, body: JSON.stringify(json) })
})
let n = 0, pass = 0, fail = 0
const check = (name, cond, detail) => {
  n++
  if (cond) pass++; else fail++
  console.log(`${cond ? 'PASS' : 'FAIL'} [${n}] ${name}${cond ? '' : ' :: ' + JSON.stringify(detail)}`)
}

await page.goto(BASE_URL, { waitUntil: 'networkidle' })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
await page.waitForFunction(() => !!window.__kwebEd)
await page.evaluate(() => {
  const ed = window.__kwebEd
  let uid = 9000
  const para = (t) => ({ uid: uid++, type: 'p', align: 'left', indent: 0, lineSpacing: 1, runs: [{ t: 'text', text: t }] })
  const cell = (t) => ({ colSpan: 1, paras: [para(t)] })
  const tb = {
    uid: uid++, type: 'table', colWidths: [140, 180, 300],
    rows: [
      { cells: [cell('A'), cell('B'), cell('C')] },
      { cells: [cell('D'), cell('E'), cell('F')] }
    ]
  }
  ed.doc.body = [para('表格：'), tb]
  ed.caret = { pid: tb.rows[0].cells[1].paras[0].uid, off: 0 }
  ed.sel = ed.collapsedSel()
  ed.flatCache = null
  ed.relayout()
  ed.focusCell(tb.rows[0].cells[1])
  ed.relayout()
})
await page.waitForTimeout(300)

check('表格菜单已显示', await page.locator('.table-menu').count() === 1)

// ---- 1. 九宫格对齐：图标与命令 ----
await page.locator('.table-menu button[title="单元格对齐"]').click()
await page.waitForTimeout(120)
const alignIcons = await page.locator('.table-menu .tm-grid button i').evaluateAll(els => els.map(e => e.className))
check('对齐面板为 9 项且使用与 Vue 相同的水平对齐图标',
  alignIcons.length === 9 && alignIcons[0] === 'ri-align-left' && alignIcons[1] === 'ri-align-center' && alignIcons[2] === 'ri-align-right',
  alignIcons)
await page.locator('.table-menu .tm-grid button').first().click()
await page.waitForTimeout(250)
const aligned = await page.evaluate(() => {
  const tb = window.__kwebEd.doc.body.find(b => b.type === 'table')
  const c = tb.rows[0].cells[1]
  return { valign: c.valign || null, align: c.paras[0].align || null }
})
check('点击「左上」真正设置水平+垂直对齐', aligned.valign === 'top' && aligned.align === 'left', aligned)

// ---- 2. 底纹：与 Vue 同款色块 + 无填充 ----
await page.locator('.table-menu button[title="单元格底纹"]').click()
await page.waitForTimeout(120)
const shade = await page.evaluate(() => [...document.querySelectorAll('.table-menu .tm-colors button')].map(b => ({
  bg: getComputedStyle(b).backgroundColor, title: b.title,
})))
check('底纹面板为 1 个无填充 + 8 个色块', shade.length === 9 && shade[0].title === '无填充', shade)
check('色块使用真实背景色（非 ri-square-fill 图标）', shade.slice(1).every(s => s.bg !== 'rgba(0, 0, 0, 0)' && s.bg !== 'rgb(255, 255, 255)'), shade.slice(1, 4))
await page.locator('.table-menu .tm-colors button').nth(1).click()
await page.waitForTimeout(250)
const shaded = await page.evaluate(() => window.__kwebEd.doc.body.find(b => b.type === 'table').rows[0].cells[1].shade || null)
check('点击色块真正写入单元格底纹', shaded === '#f5f5f5', shaded)

// ---- 3. 宽度三项 ----
await page.locator('.table-menu button[title="平均分布列宽"]').click()
await page.waitForTimeout(120)
const items = await page.locator('.table-menu .tm-panel button').allInnerTexts()
check('宽度面板三项与 Vue 一致', items.map(s => s.trim()).join('|') === '平均分布列宽|表格宽度适应版心|拖拽列线可调列宽（双击自适应）', items)
const svgPaths = await page.locator('.table-menu button[title="平均分布列宽"] svg path').count()
check('分布列宽按钮使用 kdocs 内联 SVG 图标', svgPaths === 2, svgPaths)

// ---- 4. 拆分单元格 ----
await page.locator('.table-menu button[title="拆分单元格"]').click()
await page.waitForTimeout(200)
const dlg = await page.evaluate(() => ({
  title: document.querySelector('.dialog-title')?.textContent || '',
  values: [...document.querySelectorAll('.dialog-body.row2 input')].map(i => i.value)
}))
check('拆分单元格打开对话框且默认 2×2', dlg.title === '拆分单元格' && dlg.values.join(',') === '2,2', dlg)
const before = await page.evaluate(() => {
  const tb = window.__kwebEd.doc.body.find(b => b.type === 'table')
  return { cols: tb.colWidths.length, rows: tb.rows.length }
})
await page.locator('.dialog-actions button', { hasText: '确定' }).click()
await page.waitForTimeout(350)
const after = await page.evaluate(() => {
  const tb = window.__kwebEd.doc.body.find(b => b.type === 'table')
  return { cols: tb.colWidths.length, rows: tb.rows.length }
})
check('拆分后列数 +1、行数 +1', after.cols === before.cols + 1 && after.rows === before.rows + 1, { before, after })

check('无运行时错误', errs.length === 0, errs)
console.log(`\nRESULT ${pass}/${n} passed${fail ? `, ${fail} FAILED` : ''}`)
await browser.close()
process.exit(fail ? 1 : 0)
