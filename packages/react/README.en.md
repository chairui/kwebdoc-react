<p align="center"><a href="https://github.com/chairui/kwebdoc-react/blob/main/packages/react/README.md">简体中文</a> · <b>English</b></p>

# @kwebdoc/react

A **native** React editor component (React 18+) built on [`@kwebdoc/core`](https://github.com/chairui/kwebdoc-core). It has no dependency on the Vue runtime, so React users do not bundle an extra framework.

## Installation

```bash
npm install @kwebdoc/core @kwebdoc/react
```

The icon font ships with the package — just import the bundled stylesheet; there is no need to install remixicon separately:

```js
import '@kwebdoc/react/style.css'
```

## Usage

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
      <button onClick={onExport}>Export</button>
      <KwebDocEditor
        ref={editor}
        title="My document"
        onChange={p => console.log('changed', p.doc)}
        onError={({ error }) => console.error(error)}
      />
    </>
  )
}
```

The component is safe to use inside `<React.StrictMode>`: the instance is created lazily in the ref and reused, so the effect's simulated unmount does not destroy the engine prematurely.

## Props / Callbacks / Handle

- **Props**: `doc`, `readOnly`, `locale`, `menus`, `messages`, `config`, `title`, `toolbar`, `titlebar`, `statusbar`, `className`, `style`
- **Callbacks**: `onChange`, `onDocChange`, `onStateChange`, `onSave`, `onCommand`, `onDialog`, `onImportProgress`, `onImportStart`, `onImportDone`, `onImportError`, `onExportDone`, `onExportError`, `onLocaleChange`, `onError`, `onRequestFile`
- **Handle (ref)**: `getDoc`, `setDoc`, `getState`, `exec`, `canExec`, `importDocx`, `insertImageFile`, `replaceImageFile`, `exportDocx`, `save`, `setLocale`, `setReadOnly`, `focus`, `getEditor`

## Custom UI

`useKwebDoc()` returns the instance and the action set; `useEditorState()` subscribes to state via `useSyncExternalStore(instance.subscribe, instance.getState)`, and `useEditorActions()` returns all actions. Both must be used inside `KwebDocEditor` or under a custom Provider.

Full type declarations are in `dist/index.d.ts`.

## License

[MIT](../../LICENSE) © 2026 chairui <10525379@qq.com>
