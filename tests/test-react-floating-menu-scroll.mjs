// React 表格 / 图片浮动菜单：内容区滚动、窗口缩放后必须跟随重定位。
// 菜单是 position:fixed，锚点由 core 的 pageEl.getBoundingClientRect() 算出（视口坐标），
// 过去 React 端没有 scroll 监听，滚动后菜单停在旧位置（Vue 端一直在 onScroll 里 refresh）。
import { exe, BASE_URL } from './_env.mjs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe })
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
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

// 与 TableMenu.tsx / ImgMenu.tsx 的菜单定位公式完全一致
const expectTop = (a) => (a.top - 36 - 6 < 8 ? a.top + 6 : a.top - 36 - 6)
const near = (a, b, tol = 1.2) => Math.abs(a - b) <= tol
const vp = () => document.querySelector('#viewport') || document.querySelector('.viewport')
const scrollTo = (v) => page.evaluate((n) => {
  const el = document.querySelector('#viewport') || document.querySelector('.viewport')
  if (el) el.scrollTop = n
}, v)

const snapTable = () => page.evaluate(() => {
  const m = document.querySelector('.table-menu')
  const a = window.__kwebEd.tableAnchor()
  const el = document.querySelector('#viewport') || document.querySelector('.viewport')
  return { menuTop: m ? m.getBoundingClientRect().top : null, anchorTop: a ? a.top : null, scrollTop: el?.scrollTop ?? null }
})
const snapImg = () => page.evaluate(() => {
  const m = document.querySelector('.img-menu')
  const a = window.__kwebEd.imgAnchor()
  const el = document.querySelector('#viewport') || document.querySelector('.viewport')
  return { menuTop: m ? m.getBoundingClientRect().top : null, anchorTop: a ? a.top : null, scrollTop: el?.scrollTop ?? null }
})

async function reset() {
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForFunction(() => !!window.__kwebEd)
}

// ---------------- 场景 A：表格浮动菜单 ----------------
await page.goto(BASE_URL, { waitUntil: 'networkidle' })
await reset()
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
  const body = [para('表格：'), tb]
  for (let i = 0; i < 80; i++) body.push(para('正文行 ' + i + ' —— 用于制造可滚动内容。'))
  ed.doc.body = body
  ed.caret = { pid: tb.rows[0].cells[1].paras[0].uid, off: 0 }
  ed.sel = ed.collapsedSel()
  ed.flatCache = null
  ed.relayout()
  ed.focusCell(tb.rows[0].cells[1])
  ed.relayout()
})
await page.waitForTimeout(320)
check('表格浮动菜单初始可见', await page.locator('.table-menu').count() === 1)

const t0 = await snapTable()
check('初始菜单顶部与锚点公式一致', near(t0.menuTop, expectTop({ top: t0.anchorTop })), t0)

// 小滚动：不触发「上方空间不足」翻转，应与锚点逐像素同步下移
await scrollTo(60)
await page.waitForTimeout(220)
const t1 = await snapTable()
check('滚动 60px 后菜单跟随（位移 -60）', near(t1.menuTop - t0.menuTop, -60), { t0, t1 })
check('滚动后菜单仍贴合锚点公式', near(t1.menuTop, expectTop({ top: t1.anchorTop })), t1)
check('内容区确实滚动了 60px', t1.scrollTop === 60, t1)

// 大滚动：a.top-42 < 8，菜单翻到表格下方（与 Vue 同款兜底），仍需贴合新锚点
await scrollTo(260)
await page.waitForTimeout(220)
const t2 = await snapTable()
check('大滚动触发下方兜底且贴合新锚点', near(t2.menuTop, expectTop({ top: t2.anchorTop })), t2)
check('大滚动后菜单明显移动（不再停在旧位置）', Math.abs(t2.menuTop - t0.menuTop) > 150, { t0, t2 })

// 回滚：回到初始位置
await scrollTo(0)
await page.waitForTimeout(220)
const t3 = await snapTable()
check('回滚到顶部后菜单复位', near(t3.menuTop, t0.menuTop), { t0, t3 })

// 子面板在滚动时应关闭（与 Vue 一致）
await page.locator('.table-menu button[title="单元格对齐"]').click()
await page.waitForTimeout(140)
const panelBefore = await page.locator('.table-menu .tm-panel').count()
await scrollTo(60)
await page.waitForTimeout(220)
const panelAfter = await page.locator('.table-menu .tm-panel').count()
check('滚动时打开的子面板被关闭', panelBefore === 1 && panelAfter === 0, { panelBefore, panelAfter })

// resize 不应报错，菜单仍可见且贴合锚点
await page.evaluate(() => window.dispatchEvent(new Event('resize')))
await page.waitForTimeout(180)
const t4 = await snapTable()
check('resize 后菜单仍可见并贴合锚点', await page.locator('.table-menu').count() === 1 && near(t4.menuTop, expectTop({ top: t4.anchorTop })), t4)

// ---------------- 场景 B：图片浮动菜单 ----------------
await reset()
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
await page.evaluate((png) => {
  const ed = window.__kwebEd
  let uid = 8000
  const para = (t) => ({ uid: uid++, type: 'p', align: 'left', indent: 0, lineSpacing: 1, runs: [{ t: 'text', text: t }] })
  const body = [
    para('图片：'),
    { uid: uid++, type: 'p', runs: [{ t: 'img', src: png, width: 200, height: 150, wrap: 'square', float: { dx: 0, dy: 0 } }] },
  ]
  for (let i = 0; i < 80; i++) body.push(para('正文行 ' + i + ' —— 用于制造可滚动内容。'))
  ed.doc.body = body
  ed.loadDoc(ed.doc)
}, PNG)
await page.waitForTimeout(400)

// 菜单未激活时滚动不应产生异常
await scrollTo(60)
await page.waitForTimeout(160)
check('无浮动菜单时滚动不产生菜单', await page.locator('.table-menu, .img-menu').count() === 0)
await scrollTo(0)
await page.waitForTimeout(160)

const hit = await page.evaluate(() => {
  const ed = window.__kwebEd
  const run = ed.doc.body.flatMap(b => b.runs || []).find(r => r.t === 'img')
  const rect = ed.imgRectOf(run)
  if (!rect) return null
  const pr = ed.renderer.pageEls[rect.pageIdx].getBoundingClientRect()
  return { x: pr.left + (rect.x + rect.w / 2) * ed.zoom, y: pr.top + (rect.y + rect.h / 2) * ed.zoom }
})
if (hit) await page.mouse.click(hit.x, hit.y)
await page.waitForTimeout(260)
check('点选图片后浮动菜单可见', await page.locator('.img-menu').count() === 1, { hit })

const i0 = await snapImg()
check('图片菜单初始贴合锚点公式', near(i0.menuTop, expectTop({ top: i0.anchorTop })), i0)
await scrollTo(60)
await page.waitForTimeout(220)
const i1 = await snapImg()
check('滚动 60px 后图片菜单跟随（位移 -60 或按兜底贴合）',
  near(i1.menuTop, expectTop({ top: i1.anchorTop })) && Math.abs(i1.menuTop - i0.menuTop) > 30,
  { i0, i1 })

check('全程无运行时错误', errs.length === 0, errs.slice(0, 3))
console.log(`\n结果: ${pass}/${n} 通过${fail ? `，失败 ${fail}` : ''}`)
await browser.close()
if (fail) process.exit(1)
