// @kwebdoc/react 类型声明
import type {
  ComponentType, CSSProperties, ReactNode, RefAttributes,
} from 'react'
import type {
  DocJson, EditorState, KwebDocConfig, ImportProgress,
  Command, EventName, KwebDocInstance,
  SaveCallbackResult, SaveCallbackStartPayload, SaveCallbackDonePayload, SaveCallbackErrorPayload,
} from '@kwebdoc/core'

export interface KwebDocHandle {
  getDoc(): string | null
  setDoc(doc: DocJson | string, opts?: { resetHistory?: boolean; scrollTop?: boolean }): void
  getState(): EditorState
  exec(command: Command, arg?: unknown): boolean
  canExec(command: Command): boolean
  importDocx(file: File | Blob): Promise<string | null>
  insertImageFile(file: File | Blob): Promise<void>
  replaceImageFile(file: File | Blob): Promise<void>
  exportDocx(): Promise<Blob | null>
  save(): Promise<SaveCallbackResult | null>
  openDocFromUrl(url: string): Promise<DocJson | null>
  setIntegrationConfig(patch: Partial<KwebDocConfig>): void
  setLocale(lang: string): void
  setReadOnly(value: boolean): void
  focus(): void
  getEditor(): unknown
}

export interface KwebDocEditorProps {
  doc?: string | null
  onDocChange?: (doc: string) => void
  onStateChange?: (state: EditorState) => void
  readOnly?: boolean
  locale?: string
  menus?: KwebDocConfig['menus']
  messages?: KwebDocConfig['messages']
  config?: Partial<KwebDocConfig>
  title?: string
  toolbar?: boolean | { compactBreakpoint?: number }
  titlebar?: boolean
  statusbar?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
  onRequestFile?: (kind: 'docx' | 'image' | 'image-replace') => File | null | Promise<File | null>
  onChange?: (payload: { doc: string; source: string }) => void
  onSave?: (payload: { at: string }) => void
  onSaveCallbackStart?: (payload: SaveCallbackStartPayload) => void
  onSaveCallbackDone?: (payload: SaveCallbackDonePayload) => void
  onSaveCallbackError?: (payload: SaveCallbackErrorPayload) => void
  onCommand?: (payload: { command: Command; arg?: unknown; allowed: boolean }) => void
  onDialog?: (payload: { kind: string | null; open: boolean }) => void
  onImportProgress?: (payload: ImportProgress) => void
  onImportStart?: (payload: { name: string }) => void
  onImportDone?: (payload: { doc: string }) => void
  onImportError?: (payload: { error: Error }) => void
  onExportDone?: (payload: { blob: Blob }) => void
  onExportError?: (payload: { error: Error }) => void
  onLocaleChange?: (payload: { language: string }) => void
  onError?: (payload: { error: Error; context?: string }) => void
}

export interface UseKwebDocResult {
  instance: KwebDocInstance
  exec(command: Command, arg?: unknown): boolean
  t(key: string, params?: Record<string, string>): string
  canExec(command: Command): boolean
  setFindState(patch: Partial<EditorState>): void
  closeContextMenu(): void
  setDialog(dialog: unknown | null): void
  updateDialog(patch: object): void
  confirmDialog(): void
  findRefresh(opts?: { keepIndex?: boolean; jump?: boolean }): void
  findGoto(index: number): void
  findNext(delta: number): void
  replaceCurrent(): void
  replaceAll(): void
  setLocale(lang: string): void
  setReadOnly(value: boolean): void
  setConfig(patch: Partial<KwebDocConfig>): void
  getDoc(): string | null
  setDoc(doc: DocJson | string, opts?: object): void
  save(): void
  importDocx(file: File | Blob): Promise<string | null>
  insertImageFile(file: File | Blob): Promise<void>
  replaceImageFile(file: File | Blob): Promise<void>
  exportDocx(): Promise<Blob | null>
  getMenuRegistry(): unknown[]
}

export const KwebDocEditor: ComponentType<KwebDocEditorProps & RefAttributes<KwebDocHandle>>
export function useKwebDoc(): UseKwebDocResult
export function useEditorState(): EditorState
export function useEditorActions(): Omit<UseKwebDocResult, 'instance'>
export const KwebDocContext: unknown
export function createKwebDoc(options?: Partial<KwebDocConfig> & { doc?: string | null }): KwebDocInstance
