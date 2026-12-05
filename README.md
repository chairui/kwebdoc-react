<p align="center"><b>简体中文</b> · <a href="https://github.com/chairui/kwebdoc-react/blob/main/README.en.md">English</a></p>

# kwebdoc-react

`@kwebdoc/react` 的独立仓库：原生 React 编辑器 UI 库 + 演示站 + 测试。

**在线 Demo**：[Vue 版静态演示](https://chairui.github.io/kwebdoc-vue/)（基于同一 `@kwebdoc/core` 内核；React 版演示站可本地 `npm run dev` 启动）

## 目录结构

```
.
├── packages/react/    # npm 发布包 @kwebdoc/react（库源码 + 构建配置）
├── apps/demo-react/   # 独立演示站（dev server :5181）
├── tests/             # smoke + 视觉对比脚本 + fixtures
└── .github/           # CI / 发布工作流
```

## 开发

内核 `@kwebdoc/core` 是独立仓库，本地开发用 `file:../../kwebdoc-core` 依赖（等价于 npm link，CI 可重现）。

npm（Vite 8.4.0）：

```bash
# 1. 先构建内核（相邻仓库）
cd ../kwebdoc-core && npm install && npm run build

# 2. 安装本仓库依赖
cd -
npm install
cd packages/react && npm install && npm run build
# http://127.0.0.1:5181
cd ../../apps/demo-react && npm install && npm run dev
```

`npm run dev` / `npm run preview` 启动后，终端会打印包名、版本、MIT 协议、作者与 `@kwebdoc/core` 引擎版本；页面加载 core 后，浏览器 DevTools 控制台也会输出一次程序元信息。

yarn（同样支持，`file:` 本地依赖原生识别；全程只用一种包管理器）：

```bash
# 1. 先构建内核（相邻仓库）
cd ../kwebdoc-core && yarn && yarn build

# 2. 安装本仓库依赖
cd -
yarn
cd packages/react && yarn && yarn build
cd ../../apps/demo-react && yarn && yarn dev
```

## 测试

```bash
# demo server 需运行在 :5181；视觉对比还需 Vue demo 运行于 :5180
npm test
# 用 yarn 的项目对应执行
yarn test
```

测试脚本从 `tests/_env.mjs` 统一取 Chromium 路径（`CHROMIUM_PATH`）、服务地址（`KWD_BASE_URL` / `KWD_VUE_URL`）与 fixtures，无本机硬编码路径。

## 运行时配置（config.json）

演示站在 `apps/demo-react/public/config.json` 读取配置（构建后位于 `dist/config.json`）。`main.tsx` 启动时 `fetch('/config.json')` 并作为 `config` 传给组件；**库本身不发请求**，接入方也可通过 `config` prop 直接传对象。

### 顶层字段

| 字段 | 类型 | 作用 |
|---|---|---|
| `_comment` | string | 仅说明文字，运行时忽略 |
| `language` | `zh-CN` / `en-US` | 界面语言；demo 会把用户选择存入 localStorage（`kwebdoc-locale`），下次启动以本地值为准 |
| `readOnly` | boolean | 整体只读；查看、导航、导入导出、语言切换仍允许，其余编辑命令被禁用 |
| `documentUrl` | string | 要打开的 `.docx` 完整 URL；优先于 `doc` 与本地快照 |
| `saveCallbackUrl` | string | 手动保存回调 URL；自动保存不触发，提交完整 docx 附件 |
| `saveCallbackField` | string | 附件字段名，默认 `file` |
| `saveCallbackCredentials` / `documentUrlCredentials` | string | `same-origin` / `include` / `omit`，默认 `same-origin` |
| `menus` | object | 菜单可用规则，见下文 |

### 集成接口（URL 打开 / 保存回调）

在 `config` 中传 `documentUrl` 即自动下载并打开远程文档；配置 `saveCallbackUrl` 后，点击「保存」、`Ctrl/Cmd+S` 或调用 ref 的 `save()` 会把完整 docx 以 `multipart/form-data` 提交给集成系统（附件字段默认 `file`），自动保存不触发。也可使用 `#/editor?documentUrl=<完整URL>`。Handle 新增 `openDocFromUrl()` / `setIntegrationConfig()`，回调 props 新增 `onSaveCallbackStart/Done/Error`。完整 HTTP 契约与示例见 [core 集成接口文档](https://github.com/chairui/kwebdoc-core/blob/main/docs/集成接口-URL打开与保存回调-20261202.md)。

### 只读模式

把 `config.json` 的 `readOnly` 设为 `true` 即进入查看模式；也可在运行时通过组件 ref 调用 `setReadOnly(true)`，或用 `readOnly` prop 显式覆盖配置。只读时用户编辑被拦截，宿主仍可用 `setDoc()` / `importDocx()` 装载文档。示例见 [core README 的只读模式](https://github.com/chairui/kwebdoc-core#只读模式)。

### menus 规则

`menus` 的键是菜单 id，值为 `{ "visible": boolean, "enabled": boolean }`，可只写其中一项；未列出的菜单默认可用。

- `visible: false` 或 `enabled: false`：core 的 `exec()` 会拒绝该命令执行
- 两者都不写或为 `true`：命令正常执行

> React 端工具栏按钮为静态渲染，`menus` 配置目前只拦截命令执行，不会让工具栏按钮自动隐藏或置灰。撤销/重做例外：按钮状态由撤销/重做栈决定（栈空时置灰，与 kdocs 一致）。

### menus 可用 id

以下 id 与 `config.json` 示例一致，按功能分组：

| 分组 | id | 作用 |
|---|---|---|
| 文件 | `save` | 保存到浏览器本地 |
| | `import` | 导入 .docx |
| | `export` | 导出为 .docx |
| 历史 | `undo` | 撤销 |
| | `redo` | 重做 |
| | `format-painter` | 格式刷 |
| | `clear-format` | 清除格式 |
| 字体 | `font` | 字体选择 |
| | `size` | 字号选择 |
| | `fontsize-inc` / `fontsize-dec` | 增大 / 减小字号 |
| | `bold` / `italic` / `underline` / `strike` | 加粗 / 斜体 / 下划线 / 删除线 |
| | `highlight` / `color` | 突出显示 / 字体颜色 |
| 段落 | `heading` | 段落样式（标题 1/2/3） |
| | `bullet` / `numbering` | 项目符号 / 编号 |
| | `spacing` | 行间距 |
| | `align` | 对齐方式 |
| | `indent-inc` / `indent-dec` | 增加 / 减少缩进 |
| 插入与视图 | `image` | 插入图片 |
| | `table` | 插入表格（控制插入命令，不是表格浮动菜单） |
| | `find` | 查找替换 |
| | `pagesetup` | 页面设置 |
| | `outline` | 大纲面板 |
| | `zoom-in` / `zoom-out` | 放大 / 缩小 |
| | `more` | 更多功能 |

> 浮动表格菜单的子项（如 `table-fit`「表格宽度适应版心」、`table-distribute`「平均分布列宽」）已在 core 菜单注册表登记稳定 ID，但当前版本尚未接入 `config.json`，写了也不生效。

```json
{ "menus": { "export": { "visible": false }, "find": { "enabled": false } } }
```

## 包文档与发布

库的使用文档见 [`packages/react/README.md`](./packages/react/README.md)。版本用 changesets 管理，打 release tag 后由 GitHub Actions 发布到 npm。

## License

[MIT](./LICENSE) © 2026 chairui <10525379@qq.com>
