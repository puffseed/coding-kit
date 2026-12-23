# 🖥️ 客户端规范（Electron / Tauri）

> **定位**：Vue 3 / Nuxt 渲染层 + 桌面壳（Electron 或 Tauri）的客户端业务规范。
> **何时加载**：仓库含 `electron/`、`electron-builder.yml`、`src-tauri/`、`tauri.conf.json` 或任务明确「客户端 / 桌面端」时。
> **衔接**：渲染层规范仍以 `Vue3.md` / `Nuxt.md` 为准；本文件只管「壳」与两层之间的边界。

---

## 1. 技术选型（先定型再动工）

| 维度 | Electron | Tauri |
|------|----------|-------|
| 渲染层 | Chromium + Node 主进程 | 系统 WebView + Rust 核心 |
| 体积 / 内存 | 大（内嵌 Chromium） | 小（复用系统 WebView） |
| 适用 | 需要 Node 生态（本地文件系统、原生模块）的存量客户端 | 追求体积 / 内存 / 安全（agent-coding-kit 文档中心客户端即 Tauri 2） |
| 决策原则 | **本生态（普菲森德 AI 底座）默认 Tauri 2**；仅存量 Electron 资产维持不动，禁止无必要迁移 | |

## 2. 进程 / 层次分工（硬约束）

```
渲染层（Vue 3 / Nuxt SSG 产物）   —— 只做界面与交互，遵守 Vue3.md / Nuxt.md
      │  contextBridge 白名单桥
主进程 / Rust 核心               —— 文件系统、窗口、托盘、自动更新、原生能力
```

- **渲染层禁止**：直接 `import` Node 模块 / Tauri API 透传任意命令；密钥、路径拼接、shell 调用一律在主进程（Rust 侧）。
- **preload /桥 层只暴露白名单方法**（`window.desktop.xxx` 风格），禁止 `ipcRenderer` 整体透传、禁止 `executeJavaScript` 拼接业务字符串。
- 主进程 / Rust 侧方法命名与渲染层调用收敛到一个桥文件（如 `electron/preload.cjs`），**禁止组件里散落 IPC 调用**。

## 3. 安全基线（必检）

- Electron：`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`（无充分理由不开倒车）；远程内容禁加载本地 Node 能力。
- 窗口导航拦截：禁 `window.open` 逃逸出壳；外链走系统浏览器（`shell.openExternal` / Tauri opener）。
- 下载 / 文件读写路径必须收敛在用户可见目录，禁任意路径写。
- 自动更新：更新源固定且校验签名；客户端密钥**永不**打进渲染层产物（同 `API-Key.md` B 类端侧约束）。

## 4. 工程与打包

- 入口分层：Tauri 壳收敛在 `src-tauri/`（`src/lib.rs` + `tauri.conf.json` + `capabilities/`），窗口控制优先走 @tauri-apps/api core:window 权限、不写自定义 command；渲染层即业务仓构建产物（Vite / Nuxt）。
- 打包：`tauri build`（NSIS 向导等 targets 配置在 `tauri.conf.json` bundle 节，产物入 `src-tauri/target/release/bundle/`）；签名密钥不进仓库。
- 版本策略：壳版本与渲染层版本独立语义化；发版流水线打 tag 触发，产物随 Release 归档。
- 离线优先：文案与静态资源随构建打包（无网络也可用核心功能）；在线数据走显式刷新，禁后台常驻轮询（资源意识同 cloudbase `ResourceSaving.md`）。

## 5. 与 Nuxt 渲染层衔接

- 客户端壳加载的是**静态构建产物**（`nuxi generate` / SSG），禁依赖 SSR 服务端进程常驻。
- Nuxt 渲染层检测客户端环境：`window.desktop?.xxx` 存在性判断（fail-soft，网页端优雅降级），禁硬依赖壳能力。

## 6. 自检清单（提交前）

- [ ] 渲染层零 Node / Rust 直接依赖；桥为白名单方法
- [ ] Electron 安全三开关未倒退；外链走系统浏览器
- [ ] 密钥 / 敏感路径逻辑全部在主进程 / Rust 侧
- [ ] 打包产物可离线启动；卸载清理（定时器 / IPC 监听）齐备
- [ ] 渲染层代码仍通过 `Vue3.md` / `Nuxt.md` 门禁（vue-tsc / ESLint）

---

*普菲森德开源 · code-rules 插槽 · 客户端（Electron / Tauri）· 2026-12-22*
