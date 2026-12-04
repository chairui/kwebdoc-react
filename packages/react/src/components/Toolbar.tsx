import { useEffect, useMemo, useRef, useState } from 'react'
import {
  NUMBERING_STYLES, themeRows, STD_COLORS,
  KD_BULLETS, KD_FONT_SIZE_INC, KD_FONT_SIZE_DEC,
} from '@kwebdoc/core'
import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

// core 的图标 path 数据是 kebab-case（供 Vue v-bind 用），React 需要 camelCase 属性名
const svgPathProps = (p) => Object.fromEntries(
  Object.entries(p).map(([k, v]) => [k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v]),
)
// 字号增/减内联 SVG（与 Vue 版一致，不依赖 remixicon class）
function FontSizeIcon({ paths }) {
  return (
    <svg className="fs-ico" viewBox="0 0 25 24" width="18" height="17" aria-hidden="true">
      {paths.map((p, i) => <path key={i} {...svgPathProps(p)} />)}
    </svg>
  )
}

const PANEL_W = { font: 280, size: 160, heading: 200, spacing: 160, color: 292, hl: 156, table: 252, page: 210, pagesetup: 168, bullet: 392, numbering: 392, findmenu: 176, align: 112, va: 140 }
const FONTS = [
  { label: '仿宋', css: '仿宋, FangSong, STFangsong, serif' },
  { label: '黑体', css: '黑体, SimHei, sans-serif' },
  { label: '楷体', css: '楷体, KaiTi, STKaiti, serif' },
  { label: '宋体', css: '宋体, SimSun, serif' },
  { label: '微软雅黑', css: "'Microsoft YaHei', 微软雅黑, sans-serif" },
  { label: 'Arial', css: 'Arial, Helvetica, sans-serif' },
  { label: 'Calibri', css: 'Calibri, sans-serif' },
  { label: 'Times New Roman', css: "'Times New Roman', Times, serif" },
]
const SIZES: [string, number][] = [
  ['初号', 42], ['小初', 36], ['一号', 26], ['小一', 24], ['二号', 22], ['小二', 18],
  ['三号', 16], ['小三', 15], ['四号', 14], ['小四', 12], ['五号', 10.5], ['小五', 9],
  ['六号', 7.5], ['小六', 6.5],
]
const HEADINGS = [
  { value: 'p', label: '正文' }, { value: 'heading1', label: '标题 1', style: { fontSize: '17px', fontWeight: 600 } },
  { value: 'heading2', label: '标题 2', style: { fontSize: '15.5px', fontWeight: 600 } },
  { value: 'heading3', label: '标题 3', style: { fontSize: '14px', fontWeight: 600 } },
  { value: 'heading4', label: '标题 4', style: { fontSize: '13px', fontWeight: 600 } },
  { value: 'heading5', label: '标题 5', style: { fontSize: '12.5px', fontWeight: 600 } },
]
const BULLETS = ['disc', 'arrow', 'check', 'diamond', 'square', 'diamondOutline', 'diamondDot']
const ALIGNS = [
  { v: 'left', label: '左对齐', icon: 'ri-align-left' }, { v: 'center', label: '居中', icon: 'ri-align-center' },
  { v: 'right', label: '右对齐', icon: 'ri-align-right' }, { v: 'justify', label: '两端对齐', icon: 'ri-align-justify' },
]
const SPACINGS = [1, 1.25, 1.5, 1.75, 2, 2.5, 3]
const HL_COLORS = ['FFFF00', '00FF00', '00FFFF', 'FF00FF', '0000FF', 'FF0000', '000080', '008080', '008000', '800080', '800000', '808000', '808080', 'C0C0C0', '000000']
const PAGE_SIZES = ['A4', 'A3', 'A5', 'B5', 'Letter']
const PN_POSITIONS = [{ v: 'left', t: '左侧' }, { v: 'center', t: '居中' }, { v: 'right', t: '右侧' }, { v: 'mirrorOuter', t: '双面打印1' }, { v: 'mirrorInner', t: '双面打印2' }]

export default function Toolbar() {
  const state = useEditorState()
  const { exec, setDialog, canExec } = useEditorActions()
  const [open, setOpen] = useState(null)
  const [pos, setPos] = useState({ left: 0, top: 0 })
  const [subPos, setSubPos] = useState({ left: 0, top: 0 })
  const [paperSub, setPaperSub] = useState(false)
  const [gridHover, setGridHover] = useState(null)
  const [moreOpen, setMoreOpen] = useState(false)
  const [fontQuery, setFontQuery] = useState('')
  const [recents, setRecents] = useState([])
  const rootRef = useRef(null)

  const panelStyle = { left: `${pos.left}px`, top: `${pos.top}px` }
  const subPanelStyle = { left: `${subPos.left}px`, top: `${subPos.top}px` }
  const isOpen = (id) => open === id
  const run = (cmd: any, arg?: any) => exec(cmd, arg)
  const runPage = (cmd) => { close(); exec(cmd) }
  const close = () => { setOpen(null); setPaperSub(false) }

  const toggleOpen = (ev, id) => {
    if (open === id) { close(); return }
    const r = ev.currentTarget.getBoundingClientRect()
    setPos({ left: Math.min(r.left, window.innerWidth - (PANEL_W[id] || 220) - 8), top: r.bottom + 4 })
    setOpen(id)
    if (id === 'font') { setRecents([]); setFontQuery('') }
  }

  useEffect(() => {
    const onDocDown = (e) => {
      if (e.target.closest('.dd') || e.target.closest('.dd-panel')) return
      if (e.target.closest('.compact-pop, .compact-menu-btn, .compact-insert-btn, .compact-more')) return
      if (e.target.closest('.toolbar-main.open')) return
      setMoreOpen(false); close()
    }
    const onResize = () => { if (window.innerWidth > 1100) setMoreOpen(false) }
    document.addEventListener('mousedown', onDocDown)
    window.addEventListener('resize', onResize)
    return () => { document.removeEventListener('mousedown', onDocDown); window.removeEventListener('resize', onResize) }
  }, [])

  const filteredFonts = useMemo(() => {
    const q = fontQuery.trim().toLowerCase()
    return q ? FONTS.filter((f) => f.label.toLowerCase().includes(q) || f.css.toLowerCase().includes(q)) : FONTS
  }, [fontQuery])
  const fontLabel = state.fontName
    ? (FONTS.find((f) => f.css === state.fontName)?.label || String(state.fontName).split(',')[0].replace(/'/g, ''))
    : '宋体'
  const sizeOptions = useMemo(() => {
    const v = state.fontSize
    if (v == null || SIZES.some((s) => s[1] === v)) return SIZES
    const extra: [string, number] = [String(v), v]
    const idx = SIZES.findIndex((s) => s[1] < v)
    const list = SIZES.slice()
    list.splice(idx < 0 ? list.length : idx, 0, extra)
    return list
  }, [state.fontSize])
  // 空白文档 run.size=null 时，kdocs 字号框回显默认「五号」（10.5pt）而非占位符；
  // 状态仍保持 null，仅呈现层回填。与 core layout.ts BASE_SIZE / editor.ts DEF_PT 一致。
  const DEFAULT_SIZE_PT = 10.5
  const sizeLabel = state.fontSize == null ? '五号' : (SIZES.find((s) => s[1] === state.fontSize)?.[0] || String(state.fontSize))
  const headingLabel = HEADINGS.find((h) => h.value === state.heading)?.label || '正文'
  const alignIcon = ALIGNS.find((a) => a.v === state.align)?.icon || 'ri-align-left'
  const paperLabel = `${state.pageSizeName || 'A4'} · ${state.pageOrient === 'landscape' ? '横向' : '纵向'}`
  const fsShortcut = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl+'

  const showPaperSub = (e) => {
    const el = e.currentTarget || e.target
    const r = el.getBoundingClientRect()
    const w = 210
    const right = r.right + 2
    const left = right + w <= window.innerWidth - 8 ? right : Math.max(8, r.left - w - 2)
    setSubPos({ left, top: Math.max(4, Math.min(r.top - 8, window.innerHeight - 300)) })
    setPaperSub(true)
  }
  let fpTimer = null
  const fpClick = () => { clearTimeout(fpTimer); fpTimer = setTimeout(() => { fpTimer = null; run('format-painter') }, 260) }
  const fpDbl = () => { clearTimeout(fpTimer); fpTimer = null; run('format-painter', { continuous: true }) }

  const pickFont = (css) => { run('font', css); close() }
  const pickSize = (pt) => { run('size', String(pt)); close() }
  const pickAlign = (v) => { run(`align-${v}`); close() }
  const pickSpacing = (v) => { run('lineSpacing', `auto:${v}`); close() }
  const pickTable = (r, c) => { setGridHover(null); close(); run('insert-table', `${r + 1},${c + 1}`) }

  const ddBtn = (id: any, cls: any, title: any, children: any, testid?: any) => (
    <button className={`dd-btn ${cls}${isOpen(id) || (id === 'findmenu' && state.findOpen) ? ' on' : ''}`} title={title}
      data-testid={testid} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); toggleOpen(e, id) }}>{children}</button>
  )
  const ddItem = (key, cls, style, onDown, children) => (
    <div key={key} className={`dd-item ${cls || ''}`} style={style} onMouseDown={(e) => { e.preventDefault(); onDown() }}>{children}</div>
  )

  return (
    <div className="toolbar" id="toolbar">
      <div className="toolbar-compact">
        <button title="撤销" disabled={!state.canUndo} onMouseDown={(e) => e.preventDefault()} onClick={() => run('undo')}><i className="ri-arrow-go-back-line" /></button>
        <button title="重做" disabled={!state.canRedo} onMouseDown={(e) => e.preventDefault()} onClick={() => run('redo')}><i className="ri-arrow-go-forward-line" /></button>
        <button title="格式刷" onMouseDown={(e) => e.preventDefault()} onClick={() => run('format-painter')}><i className="ri-brush-line" /></button>
        <button title="清除格式" onMouseDown={(e) => e.preventDefault()} onClick={() => run('clear-format')}><i className="ri-eraser-line" /></button>
        <span className="tb-divider" />
        <button title="加粗" className={state.bold ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('bold')}><i className="ri-bold" /></button>
        <button title="斜体" className={state.italic ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('italic')}><i className="ri-italic" /></button>
        <button title="下划线" className={state.underline ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('underline')}><i className="ri-underline" /></button>
        <button title="删除线" className={state.strike ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('strike')}><i className="ri-strikethrough" /></button>
        <button className={`compact-more${moreOpen ? ' on' : ''}`} title="更多功能" onMouseDown={(e) => e.preventDefault()} onClick={() => setMoreOpen(!moreOpen)}><i className="ri-more-2-fill" /></button>
      </div>

      <div ref={rootRef} className={`toolbar-main${moreOpen ? ' open' : ''}`}>
        <div className="tgroup">
          <button title="撤销 (Ctrl+Z)" disabled={!state.canUndo} onMouseDown={(e) => e.preventDefault()} onClick={() => run('undo')}><i className="ri-arrow-go-back-line" /></button>
          <button title="重做 (Ctrl+Y)" disabled={!state.canRedo} onMouseDown={(e) => e.preventDefault()} onClick={() => run('redo')}><i className="ri-arrow-go-forward-line" /></button>
          <button className={`format-painter-btn${state.formatPainter ? ' active' : ''}`} title="格式刷(双击可连续使用，按【Esc】键退出)" data-testid="format-painter" onMouseDown={(e) => e.preventDefault()} onClick={fpClick} onDoubleClick={fpDbl}><i className="ri-brush-line" /></button>
          <button className="clear-fmt-btn" title="清除格式" onMouseDown={(e) => e.preventDefault()} onClick={() => run('clear-format')}><i className="ri-eraser-line" /></button>
        </div>

        <div className="tgroup">
          <div className="dd">{ddBtn('font', 'font-btn', '字体', <><span className="lab" style={{ fontFamily: state.fontName || null }}>{fontLabel}</span><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <div className="dd">{ddBtn('size', 'size-btn', '字号', <><span className="lab">{sizeLabel}</span><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <button className="fs-step-btn" title={`增大字号(${fsShortcut}])`} onMouseDown={(e) => e.preventDefault()} onClick={() => run('fontsize-inc')}><FontSizeIcon paths={KD_FONT_SIZE_INC} /></button>
          <button className="fs-step-btn" title={`减小字号(${fsShortcut}[)`} onMouseDown={(e) => e.preventDefault()} onClick={() => run('fontsize-dec')}><FontSizeIcon paths={KD_FONT_SIZE_DEC} /></button>
          <span className="tb-divider" />
          <button title="加粗 (Ctrl+B)" className={state.bold ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('bold')}><i className="ri-bold" /></button>
          <button title="斜体 (Ctrl+I)" className={state.italic ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('italic')}><i className="ri-italic" /></button>
          <button title="下划线 (Ctrl+U)" className={state.underline ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('underline')}><i className="ri-underline" /></button>
          <button title="删除线" className={state.strike ? 'active' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => run('strike')}><i className="ri-strikethrough" /></button>
          {/* 上标/下标：kdocs 风格 A· 下拉 */}
          <div className="dd">
            <button className={`dd-btn va-btn${isOpen('va') || state.vertAlign ? ' on' : ''}`} title="上标/下标" data-testid="va-entry" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); toggleOpen(e, 'va') }}>
              <span className="va-ico">A<sup>˙</sup></span><i className="ri-arrow-down-s-line arrow" />
            </button>
          </div>
        </div>

        <div className="tgroup">
          <div className="dd">{ddBtn('hl', 'split', '突出显示', <><span className="hl-ico" style={{ borderBottomColor: state.hl || 'transparent' }}><i className="ri-mark-pen-line" /></span><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <div className="dd">{ddBtn('color', 'split', '字体颜色', <><span className="color-ico" style={{ color: state.fontColor || '#000' }}>A</span><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <div className="dd">{ddBtn('heading', 'heading-btn', '段落样式', <><span className="lab">{headingLabel}</span><i className="ri-arrow-down-s-line arrow" /></>)}</div>
        </div>

        <div className="tgroup">
          <div className="dd">
            <button className={`dd-btn split${isOpen('bullet') || state.bullet ? ' on' : ''}`} title="项目符号" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); toggleOpen(e, 'bullet') }}>
              <i className="ri-list-unordered bullet-toggle" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); run('bullet') }} /><i className="ri-arrow-down-s-line arrow" />
            </button>
          </div>
          <div className="dd">
            <button className={`dd-btn split${isOpen('numbering') || state.numbering ? ' on' : ''}`} title="编号" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); toggleOpen(e, 'numbering') }}>
              <i className="ri-list-ordered numbering-toggle" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); run('numbering') }} /><i className="ri-arrow-down-s-line arrow" />
            </button>
          </div>
          <div className="dd">{ddBtn('spacing', 'split', '行间距', <><i className="ri-line-height" /><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <div className="dd">{ddBtn('align', 'split', '对齐方式', <><i className={alignIcon} /><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <button title="增加缩进" onMouseDown={(e) => e.preventDefault()} onClick={() => run('indent-inc')}><i className="ri-indent-increase" /></button>
          <button title="减少缩进" onMouseDown={(e) => e.preventDefault()} onClick={() => run('indent-dec')}><i className="ri-indent-decrease" /></button>
        </div>

        <div className="tgroup">
          <button title="插入图片" onMouseDown={(e) => e.preventDefault()} onClick={() => run('image')}><i className="ri-image-add-line" /></button>
          <div className="dd">{ddBtn('table', 'split', '插入表格', <><i className="ri-layout-grid-line" /><i className="ri-arrow-down-s-line arrow" /></>)}</div>
          <div className="dd">
            <button className={`dd-btn split${isOpen('findmenu') || state.findOpen ? ' on' : ''}`} title="查找替换" data-testid="find-entry" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); toggleOpen(e, 'findmenu') }}>
              <i className="ri-search-line" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); runPage('find') }} /><i className="ri-arrow-down-s-line arrow" />
            </button>
          </div>
          <div className="dd">{ddBtn('pagesetup', '', '页面设置', <><i className="ri-file-line" /><i className="ri-arrow-down-s-line arrow" /></>)}</div>
        </div>
      </div>

      {/* 浮动面板：门控到 portalTarget（React 用固定定位，挂在根节点即可） */}
      {isOpen('va') && (
        <div className="dd-panel va-panel" style={panelStyle} data-panel="va">
          <div className={`dd-item va-item${state.vertAlign === 'super' ? ' checked' : ''}`} data-testid="menu-superscript" onMouseDown={(e) => { e.preventDefault(); run('superscript'); close() }}><span className="va-glyph">X<sup>2</sup></span><span>上标</span></div>
          <div className={`dd-item va-item${state.vertAlign === 'sub' ? ' checked' : ''}`} data-testid="menu-subscript" onMouseDown={(e) => { e.preventDefault(); run('subscript'); close() }}><span className="va-glyph">X<sub>2</sub></span><span>下标</span></div>
        </div>
      )}
      {isOpen('findmenu') && (
        <div className="dd-panel findmenu-panel" style={panelStyle} data-panel="findmenu">
          <button className="findmenu-item" data-testid="menu-find" onClick={() => runPage('find')}><i className="ri-search-line" /><span>查找</span><span className="shortcut">⌘F</span></button>
          <button className="findmenu-item" data-testid="menu-replace" data-menu-id="replace" disabled={!canExec('replace')} onClick={() => runPage('replace')}><i className="ri-loop-left-line" /><span>替换</span><span className="shortcut">⌘H</span></button>
        </div>
      )}
      {isOpen('font') && (
        <div className="dd-panel" style={panelStyle} data-panel="font">
          <div className="dd-search"><input value={fontQuery} placeholder="搜索" onMouseDown={(e) => e.stopPropagation()} onChange={(e) => setFontQuery(e.target.value)} autoFocus /></div>
          {recents.length > 0 && <div className="dd-sec">最近使用</div>}
          {filteredFonts.map((f) => (
            <div key={f.css} className={`dd-item${state.fontName === f.css ? ' checked' : ''}`} style={{ fontFamily: f.css }} title={f.label} onMouseDown={(e) => { e.preventDefault(); pickFont(f.css) }}><i className="ri-check-line check" /><span className="lbl">{f.label}</span></div>
          ))}
          {!filteredFonts.length && <div className="dd-empty">无匹配字体</div>}
        </div>
      )}
      {isOpen('size') && (
        <div className="dd-panel size-panel" style={panelStyle} data-panel="size">
          {sizeOptions.map((s) => ddItem(s[0], (state.fontSize ?? DEFAULT_SIZE_PT) === s[1] ? 'checked' : '', null, () => pickSize(s[1]), <><i className="ri-check-line check" />{s[0]}</>))}
        </div>
      )}
      {isOpen('heading') && (
        <div className="dd-panel" style={panelStyle} data-panel="heading">
          {HEADINGS.map((h) => ddItem(h.value, state.heading === h.value ? 'checked' : '', h.style, () => { run('paraType', h.value); close() }, <><i className="ri-check-line check" />{h.label}</>))}
        </div>
      )}
      {isOpen('spacing') && (
        <div className="dd-panel" style={panelStyle} data-panel="spacing">
          {SPACINGS.map((v) => ddItem(v, state.lineSpacing === `auto:${v}` ? 'checked' : '', null, () => pickSpacing(v), <><i className="ri-check-line check" />{v}</>))}
          <div className="dd-sep" />
          <div className="dd-item" onMouseDown={(e) => { e.preventDefault(); close(); run('linespacing-dialog') }}><i className="ri-check-line check" />其他(M)…</div>
        </div>
      )}
      {isOpen('align') && (
        <div className="dd-panel align-panel" style={panelStyle} data-panel="align">
          {ALIGNS.map((a) => (
            <div key={a.v} className={`align-item${state.align === a.v ? ' checked' : ''}`} title={a.label} onMouseDown={(e) => { e.preventDefault(); pickAlign(a.v) }}>
              <i className="ri-check-line check" /><i className={`${a.icon} align-ico`} />
            </div>
          ))}
        </div>
      )}
      {isOpen('bullet') && (
        <div className="dd-panel bullet-panel" style={panelStyle} data-panel="bullet">
          <div className="bullet-grid">
            <div className={`bullet-card none${!state.bullet ? ' on' : ''}`} title="无" onMouseDown={(e) => { e.preventDefault(); run('bullet', null); close() }}>无</div>
            {BULLETS.map((v, i) => <div key={v} className={`bullet-card${state.bullet === v ? ' on' : ''}`} title={v} onMouseDown={(e) => { e.preventDefault(); run('bullet', v); close() }}>
              <svg viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
                {KD_BULLETS[i].paths.map((p, j) => <path key={j} {...svgPathProps(p)} />)}
              </svg>
            </div>)}
          </div>
        </div>
      )}
      {isOpen('numbering') && (
        <div className="dd-panel numbering-panel" style={panelStyle} data-panel="numbering">
          <div className="numbering-title">预设编号</div>
          <div className="numbering-grid">
            <div className={`number-card none${!state.numbering ? ' on' : ''}`} title="无" onMouseDown={(e) => { e.preventDefault(); run('numbering', null); close() }}>无</div>
            {NUMBERING_STYLES.filter((s: any) => !s.internal).map((s) => (
              <div key={s.id} className={`number-card${state.numbering === s.id ? ' on' : ''}`} title={s.label} data-style={s.id} onMouseDown={(e) => { e.preventDefault(); run('numbering', s.id); close() }}>
                <div className="number-sample">{(s.preview || []).map((p, i) => <div key={i} className="number-sample-row"><span>{p}</span><i /></div>)}</div>
              </div>
            ))}
          </div>
          <div className="numbering-auto" role="checkbox" aria-checked={!!state.autoNumbering} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); run('auto-numbering', !state.autoNumbering) }}>
            <span className={`numbering-check${state.autoNumbering ? ' on' : ''}`}>{state.autoNumbering && <i className="ri-check-line" />}</span>
            <span>输入时应用自动编号</span>
          </div>
        </div>
      )}
      {isOpen('color') && (
        <div className="dd-panel color-panel" style={panelStyle} data-panel="color">
          <div className="dd-item auto-item" onMouseDown={(e) => { e.preventDefault(); run('color', null); close() }}><span className="sw big" style={{ background: '#000' }} />自动</div>
          <div className="color-grid">{themeRows.map((row, ri) => row.map((c, ci) => <span key={`${ri}-${ci}`} className={`sw${(state.fontColor || '#000').toUpperCase() === `#${c}` ? ' on' : ''}`} style={{ background: `#${c}` }} title={`#${c}`} onMouseDown={(e) => { e.preventDefault(); run('color', `#${c}`); close() }} />))}</div>
          <div className="dd-sec">标准色</div>
          <div className="color-grid std">{STD_COLORS.map((c) => <span key={c} className={`sw${(state.fontColor || '').toUpperCase() === `#${c}` ? ' on' : ''}`} style={{ background: `#${c}` }} title={`#${c}`} onMouseDown={(e) => { e.preventDefault(); run('color', `#${c}`); close() }} />)}</div>
        </div>
      )}
      {isOpen('hl') && (
        <div className="dd-panel hl-panel" style={panelStyle} data-panel="hl">
          <div className="dd-item" onMouseDown={(e) => { e.preventDefault(); run('hl', null); close() }}><span className="hl-none-sw" />无</div>
          <div className="color-grid hl-grid">{HL_COLORS.map((c) => <span key={c} className={`sw${(state.hl || '').toUpperCase() === `#${c}` ? ' on' : ''}`} style={{ background: `#${c}` }} title={`#${c}`} onMouseDown={(e) => { e.preventDefault(); run('hl', `#${c}`); close() }} />)}</div>
        </div>
      )}
      {isOpen('pagesetup') && (
        <div className="dd-panel pagesetup-panel" style={panelStyle} data-panel="pagesetup">
          <div className="dd-item" onMouseDown={(e) => { e.preventDefault(); runPage('pagebreak') }}><i className="ri-check-line check" /><i className="ri-file-line pgi" />分页</div>
          <div className="dd-item" onMouseDown={(e) => { e.preventDefault(); runPage('sectbreak') }}><i className="ri-check-line check" /><i className="ri-file-list-3-line pgi" />分节</div>
          <div className="dd-sep" />
          <div className="dd-item" onMouseDown={(e) => { e.preventDefault(); runPage('hf-header') }}><i className="ri-check-line check" /><i className="ri-layout-top-line pgi" />页眉</div>
          <div className="dd-item" onMouseDown={(e) => { e.preventDefault(); runPage('hf-footer') }}><i className="ri-check-line check" /><i className="ri-layout-bottom-line pgi" />页脚</div>
          <div className="dd-sep" />
          <div className={`dd-item paper-entry${paperSub ? ' sub-on' : ''}`} onMouseEnter={showPaperSub} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); showPaperSub(e) }}>
            <i className="ri-check-line check" /><i className="ri-file-line pgi" /><span className="paper-current">{paperLabel}<i className="ri-arrow-down-s-line" /></span>
          </div>
        </div>
      )}
      {isOpen('pagesetup') && paperSub && (
        <div className="dd-panel page-panel" style={subPanelStyle} data-panel="page">
          <div className="dd-sec">纸张方向</div>
          <div className={`dd-item${state.pageOrient === 'portrait' ? ' checked' : ''}`} onMouseDown={(e) => { e.preventDefault(); run('page-orient', 'portrait'); close() }}><i className="ri-check-line check" /><i className="ri-file-line pgi" />纵向</div>
          <div className={`dd-item${state.pageOrient === 'landscape' ? ' checked' : ''}`} onMouseDown={(e) => { e.preventDefault(); run('page-orient', 'landscape'); close() }}><i className="ri-check-line check" /><i className="ri-file-shield-2-line pgi" />横向</div>
          <div className="dd-sep" /><div className="dd-sec">纸张大小</div>
          {PAGE_SIZES.map((s) => ddItem(s, state.pageSizeName === s ? 'checked' : '', null, () => { run('page-size', s); close() }, <><i className="ri-check-line check" />{s}</>))}
          <div className="dd-sep" /><div className="dd-sec">应用范围</div>
          <div className={`dd-item${state.pageScope === 'section' ? ' checked' : ''}`} onMouseDown={(e) => { e.preventDefault(); run('page-scope', 'section'); close() }}><i className="ri-check-line check" />本节</div>
          <div className={`dd-item${state.pageScope === 'all' ? ' checked' : ''}`} onMouseDown={(e) => { e.preventDefault(); run('page-scope', 'all'); close() }}><i className="ri-check-line check" />整篇文档</div>
        </div>
      )}
      {isOpen('table') && (
        <div className="dd-panel table-panel" style={panelStyle} data-panel="table">
          <div className="table-grid-label">{gridHover ? `${gridHover.c + 1}x${gridHover.r + 1} 表格` : '插入表格'}</div>
          <div className="table-grid">
            {Array.from({ length: 8 }, (_, r) => Array.from({ length: 10 }, (_, c) => (
              <span key={`${r}-${c}`} className={`tg-cell${gridHover && r <= gridHover.r && c <= gridHover.c ? ' on' : ''}`} onMouseEnter={() => setGridHover({ r, c })} onMouseDown={(e) => { e.preventDefault(); pickTable(r, c) }} />
            )))}
          </div>
        </div>
      )}
    </div>
  )
}
