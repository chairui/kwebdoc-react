import { useEffect } from 'react'
import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

export default function ContextMenu() {
  const state = useEditorState()
  const { exec, setDialog, closeContextMenu } = useEditorActions()
  const menu = state.ctxMenu

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') closeContextMenu() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeContextMenu])

  if (!menu) return null

  const w = 210
  const h = Math.min(window.innerHeight - 16, menu.items.length * 26 + 40)
  let left = menu.x, top = menu.y
  if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8
  if (top + h > window.innerHeight - 8) top = Math.max(8, window.innerHeight - h - 8)
  const style = { left: `${left}px`, top: `${top}px` }

  const pick = (it) => {
    if (it.disabled) return
    exec(it.cmd, it.arg)
    closeContextMenu()
  }

  return (
    <div className="ctx-mask" onMouseDown={closeContextMenu} onContextMenu={(e) => { e.preventDefault(); closeContextMenu() }}>
      <div className="ctx-menu" style={style} onMouseDown={(e) => e.stopPropagation()}>
        {menu.items.map((it, i) => it.sep
          ? <div key={i} className="ctx-sep" />
          : (
            <button
              key={i}
              className={`ctx-item${it.danger ? ' danger' : ''}${it.disabled ? ' disabled' : ''}`}
              disabled={it.disabled}
              onClick={() => pick(it)}
            >
              <i className={it.icon} />
              <span>{it.label}</span>
            </button>
          ))}
      </div>
    </div>
  )
}
