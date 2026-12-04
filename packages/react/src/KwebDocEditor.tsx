import type { EditorState } from '@kwebdoc/core'
import {
  forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState, useSyncExternalStore,
} from 'react'
import { createKwebDoc } from '@kwebdoc/core'
import { KwebDocContext } from './useKwebDoc.ts'
import Toolbar from './components/Toolbar.jsx'
import EditorView from './components/EditorView.jsx'
import FindReplacePanel from './components/FindReplacePanel.jsx'
import StatusBar from './components/StatusBar.jsx'
import TableMenu from './components/TableMenu.jsx'
import ImgMenu from './components/ImgMenu.jsx'
import ContextMenu from './components/ContextMenu.jsx'
import EditorDialog from './components/EditorDialog.jsx'

const EVENT_FORWARD = {
  change: 'onChange', save: 'onSave', command: 'onCommand', dialog: 'onDialog',
  saveCallbackStart: 'onSaveCallbackStart', saveCallbackDone: 'onSaveCallbackDone',
  saveCallbackError: 'onSaveCallbackError',
  importStart: 'onImportStart', importProgress: 'onImportProgress', importDone: 'onImportDone',
  importError: 'onImportError', exportDone: 'onExportDone', exportError: 'onExportError',
  localeChange: 'onLocaleChange', error: 'onError',
}

const KwebDocEditor = forwardRef(function KwebDocEditor(props: any, ref: any) {
  const {
    doc, onDocChange, onStateChange,
    readOnly, locale, menus, messages, config, title,
    toolbar = true, titlebar = true, statusbar = true,
    className = '', style,
    onRequestFile,
    ...eventProps
  } = props

  // StrictMode 安全：实例在 ref 中惰性创建，effect 的 mount→unmount→mount 复用同一实例。
  const instRef = useRef(null)
  if (!instRef.current) {
    instRef.current = createKwebDoc({
      ...(config || {}),
      ...(menus ? { menus } : {}),
      ...(messages ? { messages } : {}),
      doc: doc ?? (config && config.doc) ?? null,
      readOnly: readOnly ?? (config && config.readOnly) ?? false,
      language: locale || (config && config.language) || 'zh-CN',
    })
  }
  const instance = instRef.current
  // 根组件自身也订阅状态（标题、只读徽标、导入遮罩等直接读 state 的地方）
  const st = useSyncExternalStore(instance.subscribe, instance.getState, instance.getState) as EditorState

  const [view, setView] = useState(null) // { viewport, pages, ime }
  const [langOpen, setLangOpen] = useState(false)
  const docxInputRef = useRef(null)
  const imgInputRef = useRef(null)
  const replaceInputRef = useRef(null)

  // 文件选择：core 通过 onRequestFile 请求，落到宿主回调或隐藏 input。
  useEffect(() => {
    const offDocx = instance.onRequestFile('docx', () => {
      if (typeof onRequestFile === 'function') {
        const f = onRequestFile('docx')
        if (f) return f
      }
      docxInputRef.current?.click()
      return null
    })
    const offImg = instance.onRequestFile('image', () => {
      if (typeof onRequestFile === 'function') {
        const f = onRequestFile('image')
        if (f) return f
      }
      imgInputRef.current?.click()
      return null
    })
    const offRep = instance.onRequestFile('image-replace', () => {
      if (typeof onRequestFile === 'function') {
        const f = onRequestFile('image-replace')
        if (f) return f
      }
      replaceInputRef.current?.click()
      return null
    })
    return () => { offDocx(); offImg(); offRep() }
  }, [instance, onRequestFile])

  // 事件桥接：core emitter → React props
  useEffect(() => {
    const unsubs = []
    for (const [evt, prop] of Object.entries(EVENT_FORWARD)) {
      if (typeof eventProps[prop] !== 'function') continue
      unsubs.push(instance.on(evt, eventProps[prop]))
    }
    if (typeof onStateChange === 'function') unsubs.push(instance.subscribe(onStateChange))
    if (typeof onDocChange === 'function') {
      unsubs.push(instance.on('change', (p) => onDocChange(p && p.doc)))
    }
    return () => unsubs.forEach((fn) => fn && fn())
  }, [instance, onDocChange, onStateChange, eventProps, title])

  // DOM 就绪后 attach。StrictMode 的模拟卸载会在同一 tick 内重新 mount：
  // cleanup 只 unmount 引擎并安排一个延时 destroy；若期间重新 attach，则取消销毁。
  const destroyTimerRef = useRef(null)
  useEffect(() => {
    if (!view || !view.pages || !view.ime) return undefined
    if (destroyTimerRef.current) {
      clearTimeout(destroyTimerRef.current)
      destroyTimerRef.current = null
    }
    try {
      instance.attach({ pages: view.pages, ime: view.ime, viewport: view.viewport })
    } catch (err) {
      if (typeof props.onError === 'function') props.onError(err)
    }
    return () => {
      instance.unmount()
      destroyTimerRef.current = setTimeout(() => instance.destroy(), 0)
    }
  }, [instance, view])

  // 语言下拉：点击外部关闭
  useEffect(() => {
    if (!langOpen) return undefined
    const close = (e) => { if (!e.target.closest('.lang-dd')) setLangOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [langOpen])

  // 集成参数：config.documentUrl / saveCallbackUrl 变化时同步到内核。
  // 初始值与内核创建参数一致，setConfig 内部会按 URL 去重，不会重复下载。
  useEffect(() => {
    if (!config) return
    instance.setConfig({
      documentUrl: config.documentUrl ?? null,
      documentUrlCredentials: config.documentUrlCredentials ?? 'same-origin',
      saveCallbackUrl: config.saveCallbackUrl ?? null,
      saveCallbackField: config.saveCallbackField ?? 'file',
      saveCallbackCredentials: config.saveCallbackCredentials ?? 'same-origin',
    })
  }, [instance, config?.documentUrl, config?.saveCallbackUrl, config?.documentUrlCredentials,
    config?.saveCallbackCredentials, config?.saveCallbackField])

  // 受控 doc / 只读 / 语言
  useEffect(() => {
    if (doc != null && !config?.documentUrl && doc !== instance.getDoc()) instance.setDoc(doc)
  }, [instance, doc, config?.documentUrl])
  useEffect(() => { if (readOnly !== undefined) instance.setReadOnly(readOnly) }, [instance, readOnly])
  // 未显式传 readOnly prop 时，跟随 config.readOnly 的变化。
  useEffect(() => {
    if (readOnly === undefined && config?.readOnly !== undefined) instance.setReadOnly(!!config.readOnly)
  }, [instance, readOnly, config?.readOnly])
  useEffect(() => { if (locale && instance.getState().language !== locale) instance.setLocale(locale) }, [instance, locale])

  const onTitleChange = (e) => {
    const json = instance.getDoc()
    if (!json) return
    try {
      const d = JSON.parse(json)
      d.title = e.target.value
      instance.setDoc(JSON.stringify(d), { resetHistory: false })
    } catch { /* ignore malformed doc */ }
  }

  // 全局快捷键 / 拖放
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return
      const k = e.key.toLowerCase()
      if (k === 'f') { e.preventDefault(); instance.exec('find') }
      else if (k === 'h') { e.preventDefault(); instance.exec('replace') }
    }
    const onDrop = (e) => {
      e.preventDefault()
      const f = e.dataTransfer?.files?.[0]
      if (f && /\.docx$/i.test(f.name)) instance.importDocx(f)
    }
    const onDrag = (e) => e.preventDefault()
    window.addEventListener('keydown', onKey)
    document.addEventListener('dragover', onDrag)
    document.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('dragover', onDrag)
      document.removeEventListener('drop', onDrop)
    }
  }, [instance])

  const registerView = useMemo(() => (refs) => setView(refs), [])
  const ctx = useMemo(() => ({ instance, registerView }), [instance, registerView])

  useImperativeHandle(ref, () => ({
    getDoc: () => instance.getDoc(),
    setDoc: (d, opts) => instance.setDoc(d, opts),
    getState: () => instance.getState(),
    exec: (c, arg) => instance.exec(c, arg),
    canExec: (c) => instance.canExec(c),
    importDocx: (f) => instance.importDocx(f),
    exportDocx: () => instance.exportDocx(),
    save: () => instance.save(),
    openDocFromUrl: (url) => instance.openDocFromUrl(url),
    setIntegrationConfig: (patch) => instance.setConfig(patch),
    setLocale: (l) => instance.setLocale(l),
    setReadOnly: (v) => instance.setReadOnly(v),
    focus: () => {
      const s = instance.getState()
      void s
      ;(document.querySelector('.ime') as HTMLElement | null)?.focus?.()
    },
    getEditor: () => null,
  }), [instance])

  const onPick = (which) => (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (which === 'docx') instance.importDocx(f)
    else if (which === 'image') instance.insertImageFile(f)
    else if (which === 'replace') instance.replaceImageFile(f)
    e.target.value = ''
  }

  return (
    <KwebDocContext.Provider value={ctx}>
      <div className={`app-root kwebdoc-editor ${className}`} style={style}>
        {titlebar && (
          <div className="titlebar">
            <div className="brand">kweb<span className="brand-thin">doc</span></div>
            <input className="doc-title" value={title ?? (st as any).title} spellCheck={false} onChange={onTitleChange} />
            <div className="title-actions">
              <div className="dd lang-dd">
                <button className={`dd-btn lang-btn${langOpen ? ' on' : ''}`} title="语言 / Language" data-testid="language-btn" onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setLangOpen(!langOpen) }}>
                  <span className="lab">{st.language === 'en-US' ? 'EN' : '中文'}</span><i className="ri-arrow-down-s-line arrow" />
                </button>
                {langOpen && (
                  <div className="dd-panel lang-panel" data-panel="language">
                    {[['zh-CN', '中文'], ['en-US', 'EN']].map(([code, label]) => (
                      <div key={code} className={`dd-item${st.language === code ? ' checked' : ''}`} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); instance.setLocale(code); setLangOpen(false) }}><i className="ri-check-line check" />{label}</div>
                    ))}
                  </div>
                )}
              </div>
              <select className="lang-select-mirror" value={st.language} data-testid="language-switch" tabIndex={-1} aria-hidden="true" onChange={(e) => instance.setLocale(e.target.value)}>
                <option value="zh-CN">中文</option><option value="en-US">EN</option>
              </select>
              <button onClick={() => instance.save()} title="保存到浏览器本地"><i className="ri-save-line" />保存</button>
              <button onClick={() => instance.exec('import')} title="导入 .docx"><i className="ri-file-upload-line" />导入 docx</button>
              <button onClick={() => instance.exec('export')} title="导出为 .docx"><i className="ri-file-download-line" />导出 docx</button>
              <input type="file" ref={docxInputRef} accept=".docx" hidden onChange={onPick('docx')} />
              <input type="file" ref={imgInputRef} accept="image/*" hidden onChange={onPick('image')} />
              <input type="file" ref={replaceInputRef} accept="image/*" hidden onChange={onPick('replace')} />
            </div>
          </div>
        )}
        {toolbar && <Toolbar />}
        <FindReplacePanel />
        <EditorView />
        <TableMenu />
        <ImgMenu />
        <ContextMenu />
        {statusbar && <StatusBar />}
        <EditorDialog />
        {st.importing && (
          <div className="import-overlay" data-testid="import-loading">
            <div className="import-card"><div className="import-spinner" /><div className="import-text">{st.importText || '正在导入文档…'}</div></div>
          </div>
        )}
      </div>
    </KwebDocContext.Provider>
  )
})

export default KwebDocEditor
