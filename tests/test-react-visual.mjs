import { exe, BASE_URL, VUE_BASE_URL, fixture } from './_env.mjs'
// React vs Vue 视觉对比：同一默认文档下，页面布局/工具栏/状态栏结构一致性。
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: exe })
let pass = 0, fail = 0
const check = (name, cond, info) => {
  if (cond) { pass++; console.log('PASS', name) }
  else { fail++; console.log('FAIL', name, JSON.stringify(info || {})) }
}

async function collect(url, waitSel) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errs = []
  page.on('pageerror', (e) => errs.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForSelector(waitSel, { timeout: 10000 })
  await page.waitForTimeout(900)
  const data = await page.evaluate(() => {
    const pageEl = document.querySelector('.canvas-unit, .kwd-page')
    const toolbar = document.querySelector('.toolbar')
    const status = document.querySelector('.statusbar')
    return {
      title: document.title,
      toolbarBtns: toolbar ? toolbar.querySelectorAll('button').length : 0,
      statusText: status ? status.innerText.replace(/\s+/g, ' ').trim() : '',
      tgroups: toolbar ? toolbar.querySelectorAll('.tgroup').length : 0,
      pageW: pageEl ? Math.round(pageEl.getBoundingClientRect().width) : 0,
      pageH: pageEl ? Math.round(pageEl.getBoundingClientRect().height) : 0,
      hasViewport: !!document.querySelector('#viewport'),
      hasTitlebar: !!document.querySelector('.titlebar'),
      hasFind: !!document.querySelector('.find-panel'),
      rootCount: document.querySelectorAll('.kwebdoc-editor').length,
      pagesChildren: document.querySelector('.pages')?.children.length || 0,
    }
  })
  await page.close()
  return { data, errs }
}

const vue = await collect(VUE_BASE_URL, '.kwebdoc-editor')
const react = await collect(BASE_URL, '.kwebdoc-editor')
console.log('VUE  ', JSON.stringify(vue.data))
console.log('REACT', JSON.stringify(react.data))

check('Vue 无页面错误', vue.errs.length === 0, { errs: vue.errs })
check('React 无页面错误', react.errs.length === 0, { errs: react.errs })
check('编辑器根数量一致（均 1）', vue.data.rootCount === 1 && react.data.rootCount === 1)
check('标题栏均有', vue.data.hasTitlebar && react.data.hasTitlebar)
check('工具栏均有', vue.data.toolbarBtns > 0 && react.data.toolbarBtns > 0)
check('工具栏按钮数一致', vue.data.toolbarBtns === react.data.toolbarBtns, { vue: vue.data.toolbarBtns, react: react.data.toolbarBtns })
check('工具栏分组数一致', vue.data.tgroups === react.data.tgroups, { vue: vue.data.tgroups, react: react.data.tgroups })
check('页面容器均有子节点', vue.data.pagesChildren > 0 && react.data.pagesChildren > 0)
check('页面宽度一致', Math.abs(vue.data.pageW - react.data.pageW) <= 2, { vue: vue.data.pageW, react: react.data.pageW })
check('页面高度一致', Math.abs(vue.data.pageH - react.data.pageH) <= 2, { vue: vue.data.pageH, react: react.data.pageH })
check('状态栏结构一致（页面/字数）', /页面:/.test(vue.data.statusText) && /页面:/.test(react.data.statusText))

console.log('')
console.log(`RESULT ${pass} pass / ${fail} fail`)
await browser.close()
process.exit(fail ? 1 : 0)
