import { useState } from 'react'
import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

const TYPE_OPTIONS = [
  { value: 'multiple', label: '倍数' },
  { value: 'exact', label: '固定值（磅）' },
]
const PN_STYLES = [
  ['decimal', '1,2,3...'], ['dash', '- 1 - , - 2 - , - 3 -'], ['brackets', '(1),(2),(3)'],
  ['upperRoman', 'I,II,III...'], ['lowerRoman', 'i,ii,iii...'], ['upperLetter', 'A,B,C...'],
  ['lowerLetter', 'a,b,c...'], ['cn', '一,二,三...'], ['cnFormal', '壹,贰,叁...'],
  ['pageNum', '第 1 页'], ['pageNumTotal', '第 1 页 共 x 页'], ['slash', '1 / x'],
  ['pageCn', '第一页'], ['cnPageTotal', '第一页 共 x 页'],
]
const PN_POS = [
  { v: 'left', t: '左侧' }, { v: 'center', t: '居中' }, { v: 'right', t: '右侧' },
  { v: 'mirrorOuter', t: '双面打印1' }, { v: 'mirrorInner', t: '双面打印2' },
]
const TITLES = { table: '插入表格', splitcell: '拆分单元格', imgsize: '图片大小', linespacing: '自定义行距', pagenum: '页码设置' }

export default function EditorDialog() {
  const state = useEditorState()
  const { setDialog, updateDialog, confirmDialog } = useEditorActions()
  const [typeOpen, setTypeOpen] = useState(false)
  const d = state.dialog
  if (!d) return null

  const set = (patch) => updateDialog(patch)
  const setCfg = (patch) => set({ cfg: { ...(d.cfg || {}), ...patch } })
  const isExact = d.extra === 'exact'
  const typeLabel = TYPE_OPTIONS.find((o) => o.value === d.extra)?.label || '倍数'

  let body
  if (d.kind === 'table') {
    body = (
      <div className="dialog-body row2">
        <label>行数 <input type="number" min="1" max="49" value={d.value ?? ''} onChange={(e) => set({ value: e.target.value })} /></label>
        <label>列数 <input type="number" min="1" max="19" value={d.extra ?? ''} onChange={(e) => set({ extra: e.target.value })} /></label>
      </div>
    )
  } else if (d.kind === 'splitcell') {
    body = (
      <div className="dialog-body row2">
        <label>行数 <input type="number" min="1" max="9" value={d.value ?? ''} onChange={(e) => set({ value: e.target.value })} /></label>
        <label>列数 <input type="number" min="1" max="9" value={d.extra ?? ''} onChange={(e) => set({ extra: e.target.value })} /></label>
      </div>
    )
  } else if (d.kind === 'imgsize') {
    body = (
      <div className="dialog-body row2">
        <label>宽度 <input type="number" min="24" value={d.value ?? ''} onChange={(e) => set({ value: e.target.value })} /></label>
        <label>高度 <input type="number" min="24" value={d.extra ?? ''} onChange={(e) => set({ extra: e.target.value })} /></label>
      </div>
    )
  } else if (d.kind === 'linespacing') {
    body = (
      <div className="dialog-body row2 linespacing-form">
        <div className="dialog-field">
          <span className="dialog-label">类型</span>
          <button type="button" className={`dialog-select${typeOpen ? ' open' : ''}`} aria-expanded={typeOpen} aria-haspopup="listbox" onClick={() => setTypeOpen(!typeOpen)}>
            <span>{typeLabel}</span><i className="ri-arrow-down-s-line" />
          </button>
          {typeOpen && (
            <div className="dd-panel dialog-select-panel inline" data-panel="linespacing-type" role="listbox">
              {TYPE_OPTIONS.map((o) => (
                <div key={o.value} className={`dd-item${d.extra === o.value ? ' checked' : ''}`} role="option" onClick={() => {
                  if (d.extra !== o.value) {
                    if (o.value === 'exact' && d.value === '1.5') set({ value: '28' })
                    if (o.value === 'multiple' && d.value === '28') set({ value: '1.5' })
                    set({ extra: o.value })
                  }
                  setTypeOpen(false)
                }}><i className="ri-check-line check" />{o.label}</div>
              ))}
            </div>
          )}
        </div>
        <label className="dialog-field">
          <span className="dialog-label">数值</span>
          <input type="number" min={isExact ? 1 : 0.5} step={isExact ? 1 : 0.25} placeholder={isExact ? '如 28' : '如 1.5'} value={d.value ?? ''} onChange={(e) => set({ value: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') confirmDialog() }} />
        </label>
      </div>
    )
  } else if (d.kind === 'pagenum') {
    const cfg = d.cfg || {}
    body = (
      <div className="dialog-body pagenum-form">
        <div className="pn-sec">
          <div className="pn-h">页码样式</div>
          <select value={cfg.pageNumStyle || 'decimal'} className="pn-sel" onChange={(e) => setCfg({ pageNumStyle: e.target.value })}>
            {PN_STYLES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </div>
        <div className="pn-sec">
          <div className="pn-h">位置</div>
          <div className="pn-pos">
            {PN_POS.map((p) => (
              <label key={p.v} className={`pn-pos-item${(cfg.pageNumPos || 'center') === p.v ? ' on' : ''}`}>
                <input type="radio" checked={(cfg.pageNumPos || 'center') === p.v} onChange={() => setCfg({ pageNumPos: p.v })} />
                <span className="pn-ico"><i /></span><span className="pn-t">{p.t}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="pn-sec">
          <div className="pn-h">应用范围</div>
          <label className="pn-radio"><input type="radio" checked={(cfg.pageNumScope || 'all') === 'all'} onChange={() => setCfg({ pageNumScope: 'all' })} /><span>整篇文档</span></label>
          <label className="pn-radio"><input type="radio" checked={cfg.pageNumScope === 'fromHere'} onChange={() => setCfg({ pageNumScope: 'fromHere' })} /><span>本页及以后</span></label>
          <label className="pn-radio"><input type="radio" checked={cfg.pageNumScope === 'section'} onChange={() => setCfg({ pageNumScope: 'section' })} /><span>本节</span></label>
        </div>
        <div className="pn-sec">
          <div className="pn-h">重设页码</div>
          <label className="pn-row"><span>页码编号设为：</span>
            <input type="number" min="1" max="9999" value={cfg.pageNumStart ?? 1} className="pn-num" onChange={(e) => setCfg({ pageNumStart: Number(e.target.value) })} />
          </label>
        </div>
        <div className="pn-sec">
          <div className="pn-h">页面不同设置</div>
          <label className="pn-check"><input type="checkbox" checked={!!cfg.differentFirst} onChange={(e) => setCfg({ differentFirst: e.target.checked })} /><span>首页不同</span></label>
          <label className="pn-check"><input type="checkbox" checked={!!cfg.differentOddEven} onChange={(e) => setCfg({ differentOddEven: e.target.checked })} /><span>奇偶页不同</span></label>
          <label className="pn-check pn-enable"><input type="checkbox" checked={cfg.enabled !== false} onChange={(e) => setCfg({ enabled: e.target.checked })} /><span>显示页码</span></label>
        </div>
      </div>
    )
  } else {
    body = (
      <div className="dialog-body">
        <input type="text" value={d.value ?? ''} onChange={(e) => set({ value: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') confirmDialog() }} />
      </div>
    )
  }

  return (
    <div className="dialog-mask" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(null) }}>
      <div className={`dialog${d.kind === 'pagenum' ? ' dialog-wide' : ''}`}>
        <div className="dialog-title">{TITLES[d.kind] || ''}</div>
        {body}
        <div className="dialog-actions">
          <button className="btn-ghost" onClick={() => setDialog(null)}>取消</button>
          <button className="btn-primary" onClick={confirmDialog}>确定</button>
        </div>
      </div>
    </div>
  )
}
