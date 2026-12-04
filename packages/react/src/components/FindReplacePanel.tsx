import { useEffect, useRef, useState } from 'react'
import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

export default function FindReplacePanel() {
  const state = useEditorState()
  const { exec, setFindState, findNext, replaceCurrent, replaceAll, findRefresh, findGoto } = useEditorActions()
  const [showResults, setShowResults] = useState(true)
  const [allMenu, setAllMenu] = useState(false)
  const queryEl = useRef(null)
  const count = state.findMatches.length

  useEffect(() => {
    if (state.findOpen && queryEl.current) queryEl.current.focus()
  }, [state.findOpen])
  useEffect(() => {
    if (state.readOnly && state.findTab === 'replace') setFindState({ findTab: 'find' })
  }, [state.readOnly, state.findTab])

  if (!state.findOpen) return null

  const onEnter = (e) => findNext(e.shiftKey ? -1 : 1)
  const setOption = (k, v) => setFindState({ findOptions: { ...state.findOptions, [k]: v } })

  return (
    <div className="find-panel" data-testid="find-panel">
      <div className="fp-head">
        <div className="fp-tabs">
          <button className={`fp-tab${state.findTab === 'find' ? ' on' : ''}`} data-testid="tab-find" onClick={() => setFindState({ findTab: 'find' })}>查找</button>
          {!state.readOnly && <button className={`fp-tab${state.findTab === 'replace' ? ' on' : ''}`} data-testid="tab-replace" onClick={() => setFindState({ findTab: 'replace' })}>替换</button>}
        </div>
        <button className="fp-close" title="关闭 (Esc)" data-testid="find-close" onClick={() => setFindState({ findOpen: false })}><i className="ri-close-line" /></button>
      </div>

      <div className="fp-form">
        <div className="fp-field">
          <label>查找</label>
          <input
            ref={queryEl}
            value={state.findQuery}
            data-testid="find-input"
            placeholder="输入查找内容"
            onChange={(e) => setFindState({ findQuery: e.target.value })}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter(e) } else if (e.key === 'Escape') { e.preventDefault(); setFindState({ findOpen: false }) } }}
          />
        </div>
        {state.findTab === 'replace' && !state.readOnly && (
          <div className="fp-field">
            <label>替换为</label>
            <input
              value={state.findReplace}
              data-testid="replace-input"
              placeholder="输入替换内容"
              onChange={(e) => setFindState({ findReplace: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); replaceCurrent() } else if (e.key === 'Escape') { e.preventDefault(); setFindState({ findOpen: false }) } }}
            />
          </div>
        )}

        <div className="fp-options">
          <label><input type="checkbox" data-testid="opt-case" checked={!!state.findOptions.caseSensitive} onChange={(e) => setOption('caseSensitive', e.target.checked)} />区分大小写</label>
          <label><input type="checkbox" data-testid="opt-word" checked={!!state.findOptions.wholeWord} onChange={(e) => setOption('wholeWord', e.target.checked)} />全字匹配</label>
          <label><input type="checkbox" data-testid="opt-wildcard" checked={!!state.findOptions.wildcard} onChange={(e) => setOption('wildcard', e.target.checked)} />使用通配符</label>
          <label><input type="checkbox" data-testid="opt-width" checked={!!state.findOptions.ignoreWidth} onChange={(e) => setOption('ignoreWidth', e.target.checked)} />忽略全/半角</label>
        </div>
      </div>

      <div className="fp-actions">
        <button className="fp-nav" title="上一个 (Shift+Enter)" data-testid="find-prev" disabled={!count} onClick={() => findNext(-1)}><i className="ri-arrow-left-s-line" /></button>
        <button className="fp-nav" title="下一个 (Enter)" data-testid="find-next" disabled={!count} onClick={() => findNext(1)}><i className="ri-arrow-right-s-line" /></button>
        {state.findTab === 'replace' && !state.readOnly && (
          <>
            <div className="fp-split">
              <button className="fp-action" data-testid="replace-one" disabled={!count} onClick={replaceCurrent}>替换</button>
              <button className="fp-caret" title="更多替换操作" onClick={() => setAllMenu(!allMenu)}><i className="ri-arrow-down-s-line" /></button>
              {allMenu && (
                <div className="fp-menu">
                  <button onClick={() => { setAllMenu(false); replaceAll() }}>全部替换</button>
                  <button onClick={() => { setAllMenu(false); replaceCurrent() }}>替换当前项</button>
                </div>
              )}
            </div>
            <button className="fp-action" data-testid="replace-all" disabled={!count} onClick={replaceAll}>全部替换</button>
          </>
        )}
        <button className="fp-findall" data-testid="find-all" disabled={!state.findQuery} onClick={() => findRefresh()}>查找全部</button>
      </div>

      <div className="fp-sub">
        <button className="fp-count" data-testid="find-count" onClick={() => setShowResults(!showResults)}>
          找到 <b>{count}</b> 个匹配项
          <i className={`ri-arrow-up-s-line${showResults ? '' : ' fold'}`} />
        </button>
        <div className="fp-mode">
          <button className={state.findMode === 'exact' ? 'on' : ''} data-testid="mode-exact" onClick={() => setFindState({ findMode: 'exact' })}>精确查找</button>
        </div>
      </div>

      {showResults && (
        <div className="fp-results" data-testid="find-results">
          {count ? state.findMatches.map((m, i) => (
            <button key={i} className={`fp-result${i === state.findIndex ? ' on' : ''}`} data-testid="find-result" onClick={() => findGoto(i)}>
              <span className="fp-idx">{i + 1}</span>
              <span className="fp-text"><span>{m.preview.before}</span><mark>{m.preview.hit}</mark><span>{m.preview.after}</span></span>
            </button>
          )) : (
            <div className="fp-empty">
              <div className="fp-empty-ico"><i className="ri-file-list-3-line" /></div>
              <p>请先输入查找/替换内容</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
