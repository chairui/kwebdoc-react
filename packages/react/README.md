<p align="center"><b>简体中文</b> · <a href="https://github.com/chairui/kwebdoc-react/blob/main/packages/react/README.en.md">English</a></p>

# @kwebdoc/react

基于 [`@kwebdoc/core`](https://github.com/chairui/kwebdoc-core) 的**原生** React 编辑器组件（React 18+）。不依赖 Vue runtime，React 用户不会打包额外框架。

## 安装

```bash
npm install @kwebdoc/core @kwebdoc/react
```

图标字体已随包发布，引入包内样式即可，无需单独安装 remixicon：

```js
import '@kwebdoc/react/style.css'
```

## 用法

```jsx
import { useRef } from 'react'
import { KwebDocEditor } from '@kwebdoc/react'

export default function DocPage() {
  const editor = useRef(null)

  const onImport = async (e) => {
    const file = e.target.files?.[0]
    if (file) await editor.current.importDocx(file)
  }

  const onExport = async () => {
    const blob = await editor.current.exportDocx()
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.docx'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <input type="file" accept=".docx" onChange={onImport} />
      <button onClick={onExport}>导出</button>
      <KwebDocEditor
        ref={editor}
        title="我的文档"
        onChange={p => console.log('changed', p.doc)}
        onError={({ error }) => console.error(error)}
      />
    </>
  )
}
```

组件在 `<React.StrictMode>` 下可安全使用：实例在 ref 中惰性创建并复用，effect 的模拟卸载不会过早销毁引擎。

## Props / 回调 / Handle

- **Props**：`doc`、`readOnly`、`locale`、`menus`、`messages`、`config`、`title`、`toolbar`、`titlebar`、`statusbar`、`className`、`style`
- **回调**：`onChange`、`onDocChange`、`onStateChange`、`onSave`、`onCommand`、`onDialog`、`onImportProgress`、`onImportStart`、`onImportDone`、`onImportError`、`onExportDone`、`onExportError`、`onLocaleChange`、`onError`、`onRequestFile`
- **Handle（ref）**：`getDoc`、`setDoc`、`getState`、`exec`、`canExec`、`importDocx`、`insertImageFile`、`replaceImageFile`、`exportDocx`、`save`、`setLocale`、`setReadOnly`、`focus`、`getEditor`

## 自定义 UI

`useKwebDoc()` 返回实例与动作集合；`useEditorState()` 基于 `useSyncExternalStore(instance.subscribe, instance.getState)` 订阅状态，`useEditorActions()` 返回全部动作。二者需在 `KwebDocEditor` 内部或自定义 Provider 下使用。

完整类型见 `dist/index.d.ts`。

## License

[MIT](../../LICENSE) © 2026 chairui <10525379@qq.com>
