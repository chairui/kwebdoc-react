// 测试环境辅助：跨平台 Chromium 路径、服务地址、fixtures 路径。
// 所有专项测试脚本统一从这里取，避免在脚本中硬编码本机路径。
import { fileURLToPath } from 'node:url'
import { existsSync, readdirSync, mkdirSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'

// Chromium 可执行文件：
// 1) 环境变量 CHROMIUM_PATH 优先；
// 2) Playwright 默认路径（若存在）；
// 3) 扫描本机 ms-playwright 缓存中任一 chromium 可执行文件。
function resolveChromium() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH
  const defaultPath = chromium.executablePath()
  if (defaultPath && existsSync(defaultPath)) return defaultPath

  // 跨平台缓存目录：macOS / Linux / Windows
  const cacheDirs = [
    path.join(os.homedir(), 'Library/Caches/ms-playwright'),       // macOS
    path.join(os.homedir(), '.cache/ms-playwright'),                // Linux
    process.env.PLAYWRIGHT_BROWSERS_PATH,                          // CI 自定义
    'C:\\Users\\' + (process.env.USERNAME || '') + '\\AppData\\Local\\ms-playwright', // Windows
  ].filter(Boolean)
  for (const cache of cacheDirs) {
    if (!existsSync(cache)) continue
    for (const dir of readdirSync(cache).filter(d => /^chromium-\d+$/.test(d)).sort().reverse()) {
      const candidates = [
        path.join(cache, dir, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'),
        path.join(cache, dir, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'),
        path.join(cache, dir, 'chrome-linux/chrome'),
        path.join(cache, dir, 'chrome-linux64/chrome'),
        path.join(cache, dir, 'chrome-win/chrome.exe'),
      ]
      const found = candidates.find(existsSync)
      if (found) return found
    }
  }
  throw new Error('未找到 Chromium：请设置 CHROMIUM_PATH 或运行 npx playwright install chromium')
}

export const CHROMIUM_PATH = resolveChromium()

// demo 服务地址：可由环境变量覆盖（CI 中按需配置）。
// demo 现在默认落在宣传页，所有回归脚本测的是编辑器，统一补齐 #/editor。
const rawBase = process.env.KWD_BASE_URL || 'http://127.0.0.1:5181'
export const BASE_URL = rawBase.includes('#') ? rawBase : rawBase + '#/editor'
// 视觉对比脚本需要同时访问 Vue demo（默认 5180）
const rawVue = process.env.KWD_VUE_URL || 'http://127.0.0.1:5180'
export const VUE_BASE_URL = rawVue.includes('#') ? rawVue : rawVue + '#/editor'

// fixtures 目录（相对于本文件）
export const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
export const fixture = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url))

// 截图产物目录（2026-11-29 归集：原 scripts/ 已并入 tests/scripts/）
// 与 Vue 端 tests/_env.mjs 保持一致：page.screenshot({ path: shot('xxx.png') })
export const SHOTS = fileURLToPath(new URL('./scripts/', import.meta.url))
mkdirSync(SHOTS, { recursive: true })
export const shot = (name) => fileURLToPath(new URL(`./scripts/${name}`, import.meta.url))

// 兼容旧脚本里 `const exe = ...` 的写法
export const exe = CHROMIUM_PATH
