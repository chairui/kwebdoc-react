// React 演示站入口：读取 config.json 后挂载 KwebDocEditor
import React from 'react'
import { createRoot } from 'react-dom/client'
import './global.css'
import '@kwebdoc/react/style.css'
import './landing.css'
import App from './App.jsx'

async function bootstrap() {
  let config = null
  try {
    const res = await fetch('/config.json', { cache: 'no-cache' })
    if (res.ok) config = await res.json()
  } catch (e) { /* 配置缺失时保持默认 */ }

  const root = document.getElementById('root')
  createRoot(root).render(
    <React.StrictMode>
      <App config={config} />
    </React.StrictMode>,
  )
}

bootstrap()
