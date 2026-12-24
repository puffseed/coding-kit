# 🦀 桌面客户端构建（Tauri 2）

桌面壳位于 `src-tauri/`（Rust 1.82+ · Tauri 2），渲染层复用 `apps/` 的 Vite 构建产物，窗口控制经 `@tauri-apps/api`（`window.desktop` 桥）完成，无自定义 command。

## 前置环境

- **Rust 1.82+**（stable 工具链）：Windows 需 MSVC Build Tools + WebView2 运行时；macOS 需 Xcode Command Line Tools（系统 WKWebView）——**完整安装教程见 [`Rust工具链安装教程.md`](./Rust工具链安装教程.md)**
- Node 依赖：仓根 `pnpm install`（包管理器统一 pnpm，`packageManager` + `pnpm-lock.yaml` 锁定，依赖构建白名单见 `pnpm-workspace.yaml` 的 `allowBuilds`）

## 开发与打包

```bash
pnpm run tauri:dev     # 开发：先起 vite（127.0.0.1:8090，strictPort）再拉起桌面窗口；热更新与网页端一致
pnpm run tauri:build     # 打包：自动先执行 beforeBuildCommand（vite build → apps/dist），再编译 Rust 并出安装包（NSIS + MSI 双产物）
pnpm run tauri:build:msi # 仅出 MSI 安装包（--bundles msi；免 WiX 安装步骤，Tauri 自动下载 WiX Toolset）
```

产物路径：

| 平台 | 产物 |
|------|------|
| Windows | `src-tauri/target/release/bundle/nsis/*-setup.exe`（NSIS 简中向导） |
| Windows | `src-tauri/target/release/bundle/msi/*.msi`（MSI 企业部署格式，可用 msiexec / 组策略静默分发） |
| macOS | `src-tauri/target/release/bundle/dmg/*.dmg`（可加 `--target aarch64-apple-darwin` / `x86_64-apple-darwin` 分架构出包） |

> MSI 仅 Windows 本机构建（WiX Toolset 需 Windows 环境）；MSI 版本号须为三段纯数字（当前 0.0.1 合规，升级版本保持 `x.y.z` 纯数字即可）。

## 常用配置位置

| 需求 | 文件 |
|------|------|
| 窗口尺寸 / 标题 / 无框模式 / 背景色 | `src-tauri/tauri.conf.json` → `app.windows[0]` |
| 版本号 / 产品名 / identifier | `tauri.conf.json` 与 `src-tauri/Cargo.toml`（保持一致） |
| 安装包语言 / targets | `tauri.conf.json` → `bundle`（现为 `["nsis", "msi"]` + SimpChinese；mac 出 dmg 改 targets） |
| 应用图标 | `src-tauri/icons/` |
| 窗口控制权限 | `src-tauri/capabilities/default.json`（core:window 最小集，勿随意放开） |
| dev 端口 / 构建命令 | `tauri.conf.json` → `build`（devUrl 8090 与 `apps/vite.config.ts` 的 `server.port` 联动，改需同步） |

## 渲染端桥接说明

- `apps/src/utils/desktopBridge.ts`：检测 `__TAURI_INTERNALS__` → 动态加载 `@tauri-apps/api/window` → 挂载前注入 `window.desktop`（minimize / toggleMaximize / close / isMaximized / onMaximizedChange）
- `apps/src/components/DesktopTitleBar.vue`：自定义标题栏（`data-tauri-drag-region` 拖拽），仅桌面端渲染；纯 Web 环境无桥降级不渲染
- 业务统一走 `useDesktopWindow`，勿绕开直调 `@tauri-apps/api`

## 常见问题

- 首次 `tauri:dev` 编译慢（5–15 分钟）正常，之后增量秒级；crates 下载慢可配 rsproxy 镜像（见 Rust 教程 FAQ）
- `link.exe not found`（Win）/ `clang not found`（Mac）→ MSVC / Xcode CLT 未装好，回看 Rust 教程
- 改了 `tauri.conf.json` 后 dev 不生效 → 重启 `tauri:dev`（conf 与 capabilities 仅启动时加载）

## SQLite 持久层（客户端 A 线）

- Rust 侧 `tauri-plugin-sql`（features `sqlite`）已在 `src-tauri/` 注册，capabilities 含 `sql:default`；数据落 `app_data_dir/coding-kit.db`
- 前端统一走 `apps/src/utils/localDb.ts`（`localDbQuery` / `localDbExecute`，仅 Tauri 宿主内可用）

> 网页端开发态与桌面端共用同一渲染层产物；主线满足度与版本口径权威源：[`技术栈支持评估与长期重构方案.md`](./技术栈支持评估与长期重构方案.md)。
