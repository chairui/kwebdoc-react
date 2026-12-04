import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'

function emitAssets() {
  return {
    name: 'kwebdoc-react-assets',
    closeBundle() {
      const distDir = fileURLToPath(new URL('./dist', import.meta.url))
      const dts = readFileSync(fileURLToPath(new URL('./src/index.d.ts', import.meta.url)), 'utf-8')
      writeFileSync(distDir + '/index.d.ts', dts, 'utf-8')
      const css = readFileSync(fileURLToPath(new URL('./src/style.css', import.meta.url)), 'utf-8')
      const iconsCss = readFileSync(fileURLToPath(new URL('./src/icons.css', import.meta.url)), 'utf-8')
      writeFileSync(distDir + '/style.css', css + '\n/* ---- icons (self-contained) ---- */\n' + iconsCss, 'utf-8')
      // 图标字体随包发布（CSS 内以 ./fonts/remixicon.woff2 相对引用）
      mkdirSync(distDir + '/fonts', { recursive: true })
      copyFileSync(
        fileURLToPath(new URL('./src/fonts/remixicon.woff2', import.meta.url)),
        distDir + '/fonts/remixicon.woff2',
      )
    },
  }
}

export default defineConfig({
  plugins: [emitAssets()],
  esbuild: { jsx: 'automatic' },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'cjs'],
      cssFileName: 'style',
      fileName: (format) => format === 'es' ? 'index.js' : 'index.cjs',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', '@kwebdoc/core'],
      output: { exports: 'named' },
    },
  },
})
