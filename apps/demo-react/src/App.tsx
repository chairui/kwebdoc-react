import { useEffect, useRef, useState } from 'react'
import { KwebDocEditor } from '@kwebdoc/react'
import { readIntegrationParams } from '@kwebdoc/core'
import Landing from './Landing'
import {
  BLANK_DOC, fetchSampleFile, isSampleForced, isReadOnlyForced, markSampleLoaded,
  waitForEditor,
} from './sample-doc.ts'

const LOCALE_KEY = 'kwebdoc-locale'

// 演示站负责语言偏好的浏览器持久化（库本身不写 localStorage）。
// localStorage 优先于 config.language，刷新后保持用户上次选择。
function readSavedLocale(config) {
  try {
    const saved = localStorage.getItem(LOCALE_KEY)
    if (saved === 'zh-CN' || saved === 'en-US') return saved
  } catch (e) { /* ignore */ }
  return config?.language || 'zh-CN'
}

export default function App({ config }) {
  const [locale, setLocale] = useState(() => readSavedLocale(config))
  const [hash, setHash] = useState(() => window.location.hash)
  const editorRef = useRef(null)
  const isEditor = hash === '#/editor' || hash.startsWith('#/editor?')
  // 集成入口：?documentUrl=... / #/editor?fileUrl=... / ?saveCallbackUrl=...
  const integration = readIntegrationParams(window.location.search, hash)
  // 展示页「只读模式查看文档」：同域 sample.docx，readOnly=1 覆盖 config.json。
  const documentUrl = integration.documentUrl
  const readOnly = isReadOnlyForced(hash) || (config?.readOnly ?? false)

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', syncHash)
    return () => window.removeEventListener('hashchange', syncHash)
  }, [])

  useEffect(() => {
    document.body.classList.toggle('kw-editor-mode', isEditor)
    return () => document.body.classList.remove('kw-editor-mode')
  }, [isEditor])

  async function loadSample() {
    const file = await fetchSampleFile()
    const ready = await waitForEditor(() => editorRef.current)
    if (!ready) throw new Error('编辑器尚未就绪')
    await editorRef.current.importDocx(file)
    markSampleLoaded()
  }

  // 进入编辑器默认打开空白文档；仅 #/editor?sample=1 显式载入示例。
  useEffect(() => {
    if (!isEditor || integration.documentUrl || !isSampleForced()) return
    loadSample().catch(err => console.warn('[demo] 载入 sample.docx 失败：', err))
    // loadSample 只依赖稳定的 ref / 模块函数，hash 变化即重新判断
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash])

  const onLocaleChange = ({ language }) => {
    if (language === locale) return
    setLocale(language)
    try { localStorage.setItem(LOCALE_KEY, language) } catch (e) { /* ignore */ }
  }

  if (!isEditor) return <Landing />

  return (
    <div className="kw-editor-shell">
      <KwebDocEditor
        ref={editorRef}
        doc={BLANK_DOC}
        config={{
          ...(config || {}),
          ...(documentUrl ? { documentUrl } : {}),
          ...(integration.saveCallbackUrl ? { saveCallbackUrl: integration.saveCallbackUrl } : {}),
          storageKey: null,
          readOnly,
        }}
        locale={locale}
        readOnly={readOnly}
        menus={config?.menus || {}}
        onLocaleChange={onLocaleChange}
        style={{ height: '100vh' }}
      />
    </div>
  )
}
