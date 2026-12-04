// @kwebdoc/react —— 实例注入 + useSyncExternalStore 桥接
// core instance 提供 subscribe/getState，正好匹配 React 官方外部 store 接口。
import {
  createContext, useContext, useSyncExternalStore, useMemo,
} from 'react'
import type { KwebDocInstance, EditorState } from '@kwebdoc/core'

export interface KwebDocCtx {
  instance: KwebDocInstance
  [key: string]: any
}
export const KwebDocContext = createContext<KwebDocCtx | null>(null)

// 子组件调用：拿到 core instance 与派生方法。
// 必须在 <KwebDocEditor> 内部使用。
export function useKwebDoc(): KwebDocCtx {
  const ctx = useContext(KwebDocContext)
  if (!ctx) throw new Error('[kwebdoc/react] useKwebDoc() 必须在 <KwebDocEditor> 内部使用')
  return ctx
}

// 订阅 core 状态；useSyncExternalStore 天然支持 StrictMode 的 mount→unmount→mount。
export function useEditorState(): EditorState {
  const { instance } = useKwebDoc()
  return useSyncExternalStore(instance.subscribe, instance.getState, instance.getState)
}

// 从 instance 派生一小组稳定方法引用（避免每次渲染函数引用抖动）。
export function useEditorActions(): any {
  const { instance } = useKwebDoc()
  return useMemo(() => ({
    exec: instance.exec,
    refreshFloatingAnchors: instance.refreshFloatingAnchors,
    t: instance.t,
    canExec: instance.canExec,
    setFindState: instance.setFindState,
    closeContextMenu: instance.closeContextMenu,
    setDialog: instance.setDialog,
    updateDialog: instance.updateDialog,
    confirmDialog: instance.confirmDialog,
    findRefresh: instance.findRefresh,
    findGoto: instance.findGoto,
    findNext: instance.findNext,
    replaceCurrent: instance.replaceCurrent,
    replaceAll: instance.replaceAll,
    setLocale: instance.setLocale,
    setReadOnly: instance.setReadOnly,
    setConfig: instance.setConfig,
    getDoc: instance.getDoc,
    setDoc: instance.setDoc,
    save: instance.save,
    importDocx: instance.importDocx,
    insertImageFile: instance.insertImageFile,
    replaceImageFile: instance.replaceImageFile,
    exportDocx: instance.exportDocx,
    getMenuRegistry: instance.getMenuRegistry,
  }), [instance])
}
