# 🦀 Rust 工具链安装教程（Tauri 2 前置）

> 适用：`agent-coding-kit` 文档预览客户端（`src-tauri/`）的桌面开发与打包。
> 覆盖 **Windows** 与 **macOS**；版本要求 **Rust 1.82+**（stable 工具链）。

---

## 🪟 Windows

### 1. 安装 Visual Studio C++ 构建工具（MSVC，必装）

Rust 在 Windows 上的默认工具链是 `stable-x86_64-pc-windows-msvc`，需要 MSVC 链接器。

- 下载 **Visual Studio Build Tools**：https://visualstudio.microsoft.com/visual-cpp-build-tools/
- 安装器中勾选 **「使用 C++ 的桌面开发」** 工作负载（自动带上 MSVC v143 + Windows 11/10 SDK）
- 约 6–8 GB 磁盘空间

### 2. 安装 rustup（Rust 官方安装器）

下载运行：https://win.rustup.rs/x86_64 （`rustup-init.exe`），或：

```powershell
winget install Rustlang.Rustup
```

安装中直接回车选默认（stable / msvc）。装完**新开终端**验证：

```powershell
rustc --version   # 应输出 rustc 1.8x.x
cargo --version
```

### 3. 确认 WebView2 运行时（Tauri 前置）

Windows 11 自带；Windows 10 缺失时安装 Evergreen Runtime：

- https://developer.microsoft.com/microsoft-edge/webview2/ 下载「Evergreen Standalone Installer」
- 或 `winget install Microsoft.EdgeWebView2Runtime`

---

## 🍎 macOS

### 1. 安装 Xcode Command Line Tools（必装）

Rust 需要 clang 链接器，macOS 侧由 Apple 的命令行工具提供：

```bash
xcode-select --install
```

弹出安装向导确认即可（约 1–2 GB）。已装过会提示，无需处理。
验证：`clang --version`。

> 不需要装完整 Xcode IDE；但首次真机调试 / 打包签名时系统可能提示补装组件，按提示装即可。

### 2. 安装 rustup（任选其一）

**方式 A · 官方脚本（推荐）**：

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

安装中选 `1) Proceed with standard installation`（默认 stable）。装完执行：

```bash
source "$HOME/.cargo/env"   # 或重开终端让 PATH 生效
```

**方式 B · Homebrew**（已用 brew 管理工具链时）：

```bash
brew install rustup
rustup default stable
```

验证：

```bash
rustc --version   # 应输出 rustc 1.8x.x
cargo --version
```

### 3. 芯片架构说明（Apple Silicon / Intel）

- Apple Silicon（M1/M2/M3/M4）：默认工具链 `stable-aarch64-apple-darwin`，直接可用
- Intel：默认 `stable-x86_64-apple-darwin`，直接可用
- 交叉编译另一架构（可选）：`rustup target add x86_64-apple-darwin`（或 `aarch64-apple-darwin`）

macOS 上 Tauri 渲染走系统 WKWebView，**无需额外装 WebView 运行时**。

---

## ✅ 验证（两平台通用）

```bash
cd coding-kit
npm install          # 确认 @tauri-apps/cli 就位
npm run tauri:dev    # 首次编译 Rust 依赖约 5–15 分钟，之后增量很快
npm run tauri:build  # 打包：Windows → src-tauri/target/release/bundle/nsis/；macOS → bundle/dmg/
```

---

## 🔧 常见问题

| 现象 | 平台 | 处理 |
|------|------|------|
| `link.exe not found` | Win | 未装 MSVC：装 Build Tools 勾「使用 C++ 的桌面开发」 |
| `xcode-select: error` / clang 缺失 | Mac | 重跑 `xcode-select --install`；系统升级后可能需重装 |
| crates.io 下载慢 | 双端 | `~/.cargo/config.toml`（Win 为 `C:\Users\<你>\.cargo\`）写入：`[source.crates-io]` + `replace-with = 'rsproxy'` + `[source.rsproxy]` + `registry = "sparse+https://rsproxy.cn/index/"` |
| `tauri: command not found` / 找不到 tauri | 双端 | 仓根先 `npm install`（`@tauri-apps/cli` 是 devDependency） |
| 升级 Rust | 双端 | `rustup update stable` |
| 杀毒 / Gatekeeper 拦截 | 双端 | Win：`src-tauri\target` 加白名单；Mac：未签名 dmg 首次打开右键 → 打开 |

---

*普菲森德开源 · agent-coding-kit · Tauri 2 桌面壳前置环境 · 2026-12-22*
