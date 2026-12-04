import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

export default function StatusBar() {
  const state = useEditorState()
  const { exec } = useEditorActions()
  // mousedown 只阻止默认行为（避免抢焦点），命令统一由 click 触发。
  // 之前 mousedown/click 都 exec 一次 toggle-outline，两次切换相互抵消，
  // 表现就是左下角大纲按钮点了没反应；缩放同样会被执行两次。
  const prevent = (e) => e?.preventDefault()
  const cmd = (c: any) => () => exec(c)
  return (
    <div className="statusbar">
      {state.readOnly && <span className="readonly-badge" data-testid="readonly-badge">只读</span>}
      <button
        className={`sb-outline${state.outlineOpen ? ' active' : ''}`}
        title="大纲面板"
        onMouseDown={prevent}
        onClick={cmd('toggle-outline')}
      ><i className="ri-list-ordered" /></button>
      <span>页面: {Math.min(state.page, state.pages)}/{state.pages}</span>
      <span>字数: {state.chars}</span>
      <span className="st-save">{state.saveLabel}</span>
      <div className="sb-right">
        {state.selChars > 0 && <span className="sb-selcount">已选 {state.selChars} 字符</span>}
        <div className="sb-zoom">
          <button title="缩小" onMouseDown={prevent} onClick={cmd('zoom-out')}><i className="ri-zoom-out-line" /></button>
          <span className="zoom-label">{Math.round(state.zoom * 100)}%</span>
          <button title="放大" onMouseDown={prevent} onClick={cmd('zoom-in')}><i className="ri-zoom-in-line" /></button>
        </div>
      </div>
    </div>
  )
}
