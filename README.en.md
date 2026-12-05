<p align="center"><a href="https://github.com/chairui/kwebdoc-react/blob/main/README.md">简体中文</a> · <b>English</b></p>

# kwebdoc-react

Standalone repository for `@kwebdoc/react`: a native React editor UI library, a demo site, and tests.

**Live Demo**: [Vue static demo](https://chairui.github.io/kwebdoc-vue/) (built on the same `@kwebdoc/core` engine; the React demo can be started locally with `npm run dev`)

## Repository Structure

```
.
├── packages/react/    # npm package @kwebdoc/react (library source + build config)
├── apps/demo-react/   # Standalone demo site (dev server :5181)
├── tests/             # smoke + visual comparison scripts + fixtures
└── .github/           # CI / release workflows
```

## Development

The engine `@kwebdoc/core` lives in a separate repository; local development uses a `file:../../kwebdoc-core` dependency (equivalent to `npm link`, reproducible in CI).

npm (Vite 8.4.0):

```bash
# 1. Build the core first (sibling repository)
cd ../kwebdoc-core && npm install && npm run build

# 2. Install this repository's dependencies
cd -
npm install
cd packages/react && npm install && npm run build
# http://127.0.0.1:5181
cd ../../apps/demo-react && npm install && npm run dev
```

After `npm run dev` / `npm run preview` starts, the terminal prints the package name, version, MIT license, author and the `@kwebdoc/core` engine version; once the core loads in the browser, the program metadata is also printed once to the DevTools console.

yarn is supported as well (`file:` dependencies are handled natively; use a single package manager throughout):

```bash
# 1. Build the core first (sibling repository)
cd ../kwebdoc-core && yarn && yarn build

# 2. Install this repository's dependencies
cd -
yarn
cd packages/react && yarn && yarn build
cd ../../apps/demo-react && yarn && yarn dev
```

## Testing

```bash
# The demo server must be running on :5181; visual comparison also needs the Vue demo on :5180
npm test
# For projects using yarn, run the equivalent
yarn test
```

Test scripts take the Chromium path (`CHROMIUM_PATH`), the server addresses (`KWD_BASE_URL` / `KWD_VUE_URL`) and fixtures from the shared `tests/_env.mjs`; there are no machine-specific hardcoded paths.

## Runtime Configuration (config.json)

The demo site reads configuration from `apps/demo-react/public/config.json` (located at `dist/config.json` after build). `main.tsx` fetches `/config.json` on startup and passes the result to the component as `config`. **The library itself never issues this request** — integrators may also pass a `config` prop directly.

### Top-level fields

| Field | Type | Purpose |
|---|---|---|
| `_comment` | string | Documentation only, ignored at runtime |
| `language` | `zh-CN` / `en-US` | UI language; the demo stores the user's choice in localStorage (`kwebdoc-locale`) and uses the local value on the next start |
| `readOnly` | boolean | Global read-only mode; viewing, navigation, import/export and language switching remain allowed, all other editing commands are disabled |
| `documentUrl` | string | Full URL of a `.docx` to open; takes precedence over `doc` and the local snapshot |
| `saveCallbackUrl` | string | Manual-save callback URL; auto-save does not trigger it; the full docx is submitted as an attachment |
| `saveCallbackField` | string | Attachment field name, defaults to `file` |
| `saveCallbackCredentials` / `documentUrlCredentials` | string | `same-origin` / `include` / `omit`, defaults to `same-origin` |
| `menus` | object | Menu availability rules, see below |

### Integration (open by URL / save callback)

Passing `documentUrl` in `config` automatically downloads and opens the remote document. With `saveCallbackUrl` configured, clicking **Save**, pressing `Ctrl/Cmd+S`, or calling the ref's `save()` submits the complete docx to the integration system as `multipart/form-data` (attachment field defaults to `file`); auto-save does not trigger it. The full URL can also be given as `#/editor?documentUrl=<full-url>`. The handle adds `openDocFromUrl()` / `setIntegrationConfig()`, and callback props add `onSaveCallbackStart/Done/Error`. See the [core integration guide](https://github.com/chairui/kwebdoc-core/blob/main/docs/集成接口-URL打开与保存回调-20261202.md) for the full HTTP contract and examples.

### Read-only mode

Set `readOnly` to `true` in `config.json` to enter view mode; it can also be toggled at runtime via the component ref's `setReadOnly(true)`, or overridden explicitly with the `readOnly` prop. In read-only mode user edits are blocked, while the host can still load documents with `setDoc()` / `importDocx()`. See [read-only mode in the core README](https://github.com/chairui/kwebdoc-core/blob/main/README.en.md#read-only-mode) for examples.

### `menus` rules

Keys in `menus` are menu ids; values are `{ "visible": boolean, "enabled": boolean }` and either field may be omitted. Menus not listed are enabled by default.

- `visible: false` or `enabled: false`: the core's `exec()` refuses to run that command
- Neither field, or both `true`: the command runs normally

> React toolbar buttons are rendered statically, so `menus` currently only blocks command execution — it does not automatically hide or grey out toolbar buttons. Undo/redo are the exception: their button state follows the undo/redo stacks (greyed out when empty, matching Kdocs).

### Available `menus` ids

The ids below match the `config.json` example, grouped by function:

| Group | id | Purpose |
|---|---|---|
| File | `save` | Save to browser local storage |
| | `import` | Import .docx |
| | `export` | Export as .docx |
| History | `undo` | Undo |
| | `redo` | Redo |
| | `format-painter` | Format painter |
| | `clear-format` | Clear formatting |
| Font | `font` | Font family |
| | `size` | Font size |
| | `fontsize-inc` / `fontsize-dec` | Increase / decrease font size |
| | `bold` / `italic` / `underline` / `strike` | Bold / italic / underline / strikethrough |
| | `highlight` / `color` | Highlight / font color |
| Paragraph | `heading` | Paragraph style (Heading 1/2/3) |
| | `bullet` / `numbering` | Bullets / numbering |
| | `spacing` | Line spacing |
| | `align` | Alignment |
| | `indent-inc` / `indent-dec` | Increase / decrease indent |
| Insert & view | `image` | Insert image |
| | `table` | Insert table (controls the insert command, not the floating table menu) |
| | `find` | Find & replace |
| | `pagesetup` | Page setup |
| | `outline` | Outline panel |
| | `zoom-in` / `zoom-out` | Zoom in / out |
| | `more` | More features |

> Sub-items of the floating table menu (for example `table-fit` "fit table to text width" and `table-distribute` "distribute column widths evenly") already have stable ids registered in the core menu registry, but are not yet wired into `config.json` in this version — setting them has no effect.

```json
{ "menus": { "export": { "visible": false }, "find": { "enabled": false } } }
```

## Package Docs & Publishing

Usage documentation for the library is in [`packages/react/README.en.md`](./packages/react/README.en.md). Versions are managed with changesets; pushing a release tag triggers publication to npm via GitHub Actions.

## License

[MIT](./LICENSE) © 2026 chairui <10525379@qq.com>
