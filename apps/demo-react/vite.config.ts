import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

const readPkg = (url: URL) => JSON.parse(readFileSync(fileURLToPath(url), 'utf8'))
const demoPkg = readPkg(new URL('./package.json', import.meta.url))
const corePkg = readPkg(new URL('../../../kwebdoc-core/package.json', import.meta.url))

// dev / preview 启动时在终端输出程序标识信息
function startupBanner() {
  const lines = [
    `${demoPkg.name}  v${demoPkg.version}`,
    `License  ${demoPkg.license}`,
    `Author   ${demoPkg.author.name} <${demoPkg.author.email}>`,
    `Engine   @kwebdoc/core v${corePkg.version}`,
  ]
  const width = Math.max(...lines.map((s) => s.length)) + 4
  const rule = '─'.repeat(width)
  const text = `\n┌${rule}┐\n${lines.map((s) => `│  ${s.padEnd(width - 4)}  │`).join('\n')}\n└${rule}┘\n`
  return {
    name: 'kwebdoc-startup-banner',
    configureServer(server: { config: { logger: { info: (msg: string) => void } } }) {
      server.config.logger.info(text)
    },
    configurePreviewServer(server: { config: { logger: { info: (msg: string) => void } } }) {
      server.config.logger.info(text)
    },
  }
}

// 所有 React 相关模块统一指向 packages/react/node_modules，确保 demo 与组件包共用同一实例，
// 避免 StrictMode 下出现 "Invalid hook call"（两个 React 副本）。
// @kwebdoc/core 通过 npm link 从全局解析（link 到 ../kwebdoc-core）。
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  esbuild: { jsx: 'automatic' },
  plugins: [startupBanner()],
  resolve: {
    alias: {
      '@kwebdoc/core': fileURLToPath(new URL('../../../kwebdoc-core/dist/index.js', import.meta.url)),
      '@kwebdoc/react/style.css': fileURLToPath(new URL('../../packages/react/dist/style.css', import.meta.url)),
      '@kwebdoc/react': fileURLToPath(new URL('../../packages/react/dist/index.js', import.meta.url)),
      'react-dom/client': fileURLToPath(new URL('../../packages/react/node_modules/react-dom/client.js', import.meta.url)),
      'react-dom': fileURLToPath(new URL('../../packages/react/node_modules/react-dom/index.js', import.meta.url)),
      'react/jsx-runtime': fileURLToPath(new URL('../../packages/react/node_modules/react/jsx-runtime.js', import.meta.url)),
      'react/jsx-dev-runtime': fileURLToPath(new URL('../../packages/react/node_modules/react/jsx-dev-runtime.js', import.meta.url)),
      react: fileURLToPath(new URL('../../packages/react/node_modules/react/index.js', import.meta.url)),
    },
  },
  // 「只读模式查看文档」直接请求同域 public/sample.docx，无需远程代理。
  server: {
    port: 5181,
    host: '127.0.0.1',
    fs: { allow: [fileURLToPath(new URL('../../../', import.meta.url)), fileURLToPath(new URL('../../', import.meta.url))] },
  },
  // 2026-11-29：dist-react 更名为 dist，与 Vue 端 demo 构建产物目录命名一致
  build: { outDir: fileURLToPath(new URL('../../dist', import.meta.url)), emptyOutDir: true },
})
