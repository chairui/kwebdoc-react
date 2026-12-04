import { useEffect, useState } from 'react'
import { useEditorState, useEditorActions } from '../useKwebDoc.ts'
import { KD_TABLE_DISTRIBUTE_COL } from '@kwebdoc/core'

// 与 Vue 版 TableMenu.vue 完全同一套九宫格：水平对齐图标三列，垂直方向由行区分。
const ALIGN_GRID = [
  { k: 'l-t', t: '左上', i: 'ri-align-left', h: 'left', v: 'top' },
  { k: 'c-t', t: '居中上', i: 'ri-align-center', h: 'center', v: 'top' },
  { k: 'r-t', t: '右上', i: 'ri-align-right', h: 'right', v: 'top' },
  { k: 'l-m', t: '左中', i: 'ri-align-left', h: 'left', v: 'middle' },
  { k: 'c-m', t: '居中', i: 'ri-align-center', h: 'center', v: 'middle' },
  { k: 'r-m', t: '右中', i: 'ri-align-right', h: 'right', v: 'middle' },
  { k: 'l-b', t: '左下', i: 'ri-align-left', h: 'left', v: 'bottom' },
  { k: 'c-b', t: '居中下', i: 'ri-align-center', h: 'center', v: 'bottom' },
  { k: 'r-b', t: '右下', i: 'ri-align-right', h: 'right', v: 'bottom' },
]

const COLORS = ['#f5f5f5', '#fde8e8', '#fdf0e0', '#fdf9d8', '#e6f6e6', '#e2f0fb', '#eae4f7', '#f7e6f0']
// kdocsIcons 的 path 属性是 kebab-case（给 Vue v-bind 用），React 需转 camelCase
const pathProps = (p: any) => Object.fromEntries(Object.entries(p).map(([k, v]) =>
  [k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v]))

export default function TableMenu() {
  const state = useEditorState()
  const { exec, refreshFloatingAnchors } = useEditorActions()
  const [open, setOpen] = useState('')
  // 菜单是 position:fixed，锚点为视口坐标，内容区滚动后必须由 core 重算并
  // 触发 stateChange，React 才会重新定位。scroll 用 capture 才能捕获内部滚动容器
  // （scroll 事件不冒泡），与 Vue 版 TableMenu.vue 的 onScroll 完全一致。
  // hooks 必须无条件调用，故放在下面的 early return 之前。
  useEffect(() => {
    const onScroll = () => { refreshFloatingAnchors(); setOpen('') }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [refreshFloatingAnchors])
  if (!state.tableActive || !state.tableAnchor) return null

  const a = state.tableAnchor
  // core 的 tableAnchor() 返回 { left, top, right, bottom, width, pageIdx }，
  // 没有 x/y；旧代码读 a.x/a.y 恒为 0，菜单被定位到视口左上角。
  // 与 Vue 版保持一致：优先在表格上方展示，空间不足则移到下方。
  const mh = 36
  const top = a.top - mh - 6 < 8 ? a.top + 6 : a.top - mh - 6
  const style = { left: `${Math.max(8, a.left)}px`, top: `${top}px` }
  const cmd = (c, arg?: any) => {
    // core 没有 table-align2 命令（Vue 版在 TableMenu 内拆成两条），React 要同样处理
    if (c === 'table-align2') {
      exec('table-align', arg.h)
      exec('table-valign', arg.v)
    } else exec(c, arg)
    setOpen('')
  }
  const toggle = (k) => setOpen(open === k ? '' : k)

  return (
    <div className="table-menu" style={style} onMouseDown={(e) => e.preventDefault()}>
      {state.tableRangeLabel && <span className="tm-badge">{state.tableRangeLabel}</span>}
      <div className={`tm-group${open === 'ins' ? ' open' : ''}`}>
        <button className="tm-btn" title="插入行/列" onClick={() => toggle('ins')}><i className="ri-add-line" /><span className="tm-txt">插入</span><i className="ri-arrow-down-s-line tm-caret" /></button>
        {open === 'ins' && (
          <div className="tm-panel" onMouseLeave={() => setOpen('')}>
            <button onClick={() => cmd('table-row-above')}><i className="ri-insert-row-top" />上方插入行</button>
            <button onClick={() => cmd('table-row-below')}><i className="ri-insert-row-bottom" />下方插入行</button>
            <button onClick={() => cmd('table-col-left')}><i className="ri-insert-column-left" />左侧插入列</button>
            <button onClick={() => cmd('table-col-right')}><i className="ri-insert-column-right" />右侧插入列</button>
          </div>
        )}
      </div>
      <div className="tm-group">
        <button className="tm-btn" title="合并选中单元格" onClick={() => cmd('table-merge')}><i className="ri-merge-cells-horizontal" /></button>
        <button className="tm-btn" title="拆分单元格" onClick={() => cmd('table-split')}><i className="ri-split-cells-horizontal" /></button>
      </div>
      <div className={`tm-group${open === 'align' ? ' open' : ''}`}>
        <button className="tm-btn" title="单元格对齐" onClick={() => toggle('align')}><i className="ri-align-center" /><i className="ri-arrow-down-s-line tm-caret" /></button>
        {open === 'align' && (
          <div className="tm-panel tm-grid" onMouseLeave={() => setOpen('')}>
            {ALIGN_GRID.map((g) => <button key={g.k} title={g.t} onClick={() => cmd('table-align2', g)}><i className={g.i} /></button>)}
          </div>
        )}
      </div>
      <div className={`tm-group${open === 'size' ? ' open' : ''}`}>
        <button className="tm-btn" title="平均分布列宽" onClick={() => toggle('size')}>
          <svg className="tm-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            {KD_TABLE_DISTRIBUTE_COL.map((p, i) => <path key={i} {...pathProps(p)} />)}
          </svg><i className="ri-arrow-down-s-line tm-caret" />
        </button>
        {open === 'size' && (
          <div className="tm-panel" onMouseLeave={() => setOpen('')}>
            <button onClick={() => cmd('table-distribute')}>
              <svg className="tm-ico" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                {KD_TABLE_DISTRIBUTE_COL.map((p, i) => <path key={i} {...pathProps(p)} />)}
              </svg>平均分布列宽
            </button>
            <button onClick={() => cmd('table-fit')}><i className="ri-expand-width-line" />表格宽度适应版心</button>
            <button onClick={() => setOpen('')}><i className="ri-drag-move-2-line" />拖拽列线可调列宽（双击自适应）</button>
          </div>
        )}
      </div>
      <div className={`tm-group${open === 'shade' ? ' open' : ''}`}>
        <button className="tm-btn" title="单元格底纹" onClick={() => toggle('shade')}><i className="ri-paint-fill" /></button>
        {open === 'shade' && (
          <div className="tm-panel tm-colors" onMouseLeave={() => setOpen('')}>
            <button className="tm-clear" title="无填充" onClick={() => cmd('table-shade', null)}><i className="ri-forbid-line" /></button>
            {COLORS.map((c) => (
              <button key={c} title={c} style={{ background: c, color: c }} onClick={() => cmd('table-shade', c)} />
            ))}
          </div>
        )}
      </div>
      <div className="tm-group">
        <button className="tm-btn" title="删除表格" onClick={() => cmd('table-del')}><i className="ri-delete-bin-line" /></button>
      </div>
    </div>
  )
}
