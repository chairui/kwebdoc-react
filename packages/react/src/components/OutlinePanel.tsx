import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

export default function OutlinePanel() {
  const state = useEditorState()
  const { exec } = useEditorActions()
  return (
    <div className="outline-panel">
      <div className="outline-head">
        <div className="outline-title">大纲</div>
        <button className="outline-close" title="关闭大纲" onMouseDown={(e) => e.preventDefault()} onClick={() => exec('toggle-outline')}><i className="ri-close-line" /></button>
      </div>
      <div className="outline-list">
        {state.outline.map((item) => (
          <div
            key={item.uid}
            className="outline-item"
            data-level={item.level}
            title={item.text}
            onClick={() => exec('toc-jump', item.uid)}
          >{item.text}</div>
        ))}
        {!state.outline.length && (
          <div className="outline-empty">文档中还没有标题。<br />选中段落设为"标题 1/2/3"后自动加入大纲。</div>
        )}
      </div>
    </div>
  )
}
