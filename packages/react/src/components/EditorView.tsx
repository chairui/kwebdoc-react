import { useContext, useEffect, useRef } from 'react'
import { KwebDocContext, useEditorState } from '../useKwebDoc.ts'
import OutlinePanel from './OutlinePanel.jsx'

export default function EditorView() {
  const state = useEditorState()
  const { registerView } = useContext(KwebDocContext)
  const viewportRef = useRef(null)
  const pagesRef = useRef(null)
  const imeRef = useRef(null)

  useEffect(() => {
    registerView?.({ viewport: viewportRef.current, pages: pagesRef.current, ime: imeRef.current })
  }, [registerView])

  return (
    <div className="editor-main">
      {state.outlineOpen && <OutlinePanel />}
      <div
        id="viewport"
        ref={viewportRef}
        className={`viewport${state.formatPainter ? ' format-painter-mode' : ''}`}
      >
        <div className="pages" ref={pagesRef} />
        <textarea
          ref={imeRef}
          className="ime"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
        />
      </div>
    </div>
  )
}
