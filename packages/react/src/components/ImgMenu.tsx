import { useEffect, useState } from 'react'
import { useEditorState, useEditorActions } from '../useKwebDoc.ts'

export default function ImgMenu() {
  const state = useEditorState()
  const { exec, refreshFloatingAnchors } = useEditorActions()
  const [open, setOpen] = useState('')
  // 同 TableMenu：position:fixed 的图片浮动菜单需在滚动/缩放后重算视口锚点。
  useEffect(() => {
    const onScroll = () => { refreshFloatingAnchors(); setOpen('') }
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [refreshFloatingAnchors])
  if (!state.imgActive || !state.imgAnchor) return null

  const a = state.imgAnchor
  // core 的 imgAnchor() 返回 { left, top, width, height, w, h }，没有 x/y。
  // 旧代码读 a.x/a.y 恒为 0，菜单被定位到视口左上角；与 Vue 版一致改读 left/top。
  const mh = 36
  const top = a.top - mh - 6 < 8 ? a.top + 6 : a.top - mh - 6
  const style = { left: `${Math.max(8, a.left)}px`, top: `${top}px` }
  const cmd = (c, arg?: any) => { exec(c, arg); setOpen('') }
  const toggle = (k) => setOpen(open === k ? '' : k)

  return (
    <div className="img-menu" style={style} onMouseDown={(e) => e.preventDefault()}>
      <span className="im-badge">{a.w}×{a.h}</span>
      {!state.imgCrop ? (
        <>
          <button className="im-btn" title="更换图片" onClick={() => cmd('img-replace')}><i className="ri-image-edit-line" /></button>
          <button className="im-btn" title="裁剪" onClick={() => cmd('img-crop-start')}><i className="ri-crop-line" /></button>
          <button className="im-btn" title="旋转 90°" onClick={() => cmd('img-rotate')}><i className="ri-refresh-line" style={{ transform: 'rotate(90deg)' }} /></button>
          <button className="im-btn" title="图片大小" onClick={() => cmd('img-size')}><i className="ri-aspect-ratio-line" /></button>
          <div className={`im-group${open === 'wrap' ? ' open' : ''}`}>
            <button className="im-btn" title="环绕方式" onClick={() => toggle('wrap')}><i className="ri-text-wrap" /><i className="ri-arrow-down-s-line im-caret" /></button>
            {open === 'wrap' && (
              <div className="im-panel" onMouseLeave={() => setOpen('')}>
                <button className={state.imgWrap === 'inline' ? 'on' : ''} onClick={() => cmd('img-wrap', 'inline')}><i className="ri-insert-column-left" />嵌入型</button>
                <button className={state.imgWrap === 'square' ? 'on' : ''} onClick={() => cmd('img-wrap', 'square')}><i className="ri-text-wrap" />四周型</button>
                <button className={state.imgWrap === 'topBottom' ? 'on' : ''} onClick={() => cmd('img-wrap', 'topBottom')}><i className="ri-align-item-vertical-center-line" />上下型</button>
                <button className={state.imgWrap === 'behind' ? 'on' : ''} onClick={() => cmd('img-wrap', 'behind')}><i className="ri-send-backward" />衬于文字下方</button>
                <button className={state.imgWrap === 'front' ? 'on' : ''} onClick={() => cmd('img-wrap', 'front')}><i className="ri-bring-forward" />浮于文字上方</button>
              </div>
            )}
          </div>
          <button className="im-btn" title="压缩图片" onClick={() => cmd('img-compress')}><i className="ri-file-reduce-line" /></button>
          <div className={`im-group${open === 'align' ? ' open' : ''}`}>
            <button className="im-btn" title="图片对齐" onClick={() => toggle('align')}><i className="ri-align-center" /><i className="ri-arrow-down-s-line im-caret" /></button>
            {open === 'align' && (
              <div className="im-panel" onMouseLeave={() => setOpen('')}>
                <button onClick={() => cmd('img-align', 'left')}><i className="ri-align-left" />左对齐</button>
                <button onClick={() => cmd('img-align', 'center')}><i className="ri-align-center" />居中</button>
                <button onClick={() => cmd('img-align', 'right')}><i className="ri-align-right" />右对齐</button>
              </div>
            )}
          </div>
          <button className="im-btn" title="删除图片" onClick={() => cmd('img-delete')}><i className="ri-delete-bin-line" /></button>
        </>
      ) : (
        <>
          <button className="im-btn" title="完成裁剪" onClick={() => cmd('img-crop-apply')}><i className="ri-check-line" /></button>
          <button className="im-btn" title="取消裁剪" onClick={() => cmd('img-crop-cancel')}><i className="ri-close-line" /></button>
        </>
      )}
    </div>
  )
}
