# coding-kit · 普菲森德开源 2+1 编码资产

> **专属定位**：**Vue 3 + TypeScript + SCSS** · **Nuxt.js** · **腾讯云 CloudBase** 定制的 AI 编码规则与组件资产库。  
> 不做 React / Next 等非 Vue 生态主规范。

独立维护副本。业务仓（如 `OratorBuddy`、`LocalOrator`）内同名路径为使用副本；**在业务仓改动下列任一资产后，须同步回本目录**（OratorBuddy 见 `open/.cursor/rules/sync-coding-kit.mdc`；LocalOrator 见 `webseed/LocalOrator/.cursor/rules/sync-coding-kit.mdc`）。

| 路径 | 说明 |
|------|------|
| `coding-rules/` | 规则与 ui-variables Token 底座（含 CloudBase 插槽） |
| `coding-ui/` | Vue 3 / Nuxt + SCSS 组件库（根入口 `index.ts`） |
| `AGENTS.md` | 编码入口与按需加载调度表 |
| `apps/` | ★ 文档预览中心（业务新增，随 `files` 发布配置排除） |

协作语言：`zh-CN`。品牌：`senro` / `coding-ui` / 普菲森德开源。

---

## 🖥️ 文档预览中心（apps/）

镜像 LocalOrator `/help` 页面的文档中心业务。**项目定位**：①经 CNB 制品库分发（npm 制品，见「📦 制品发布与消费」章节）；②网页端 + 客户端双端预览；③与 Element 官网的核心区别——**开发者可下载客户端到本地，离线对照 coding-ui 组件与规范进行业务开发**：

```bash
cd coding-kit
npm install
npm run dev        # 网页端预览 http://localhost:5181
npm run typecheck  # vue-tsc
npm run build:web  # 构建预览静态产物（apps/dist）
npm run tauri:dev  # Tauri 2 客户端开发（先起 vite 再拉起桌面窗口）
npm run tauri:build  # 打包 Windows 客户端安装包（NSIS 简中向导，产物 src-tauri/target/release/bundle/）
```

- **使用指南**：中心简介 / 快速上手
- **开发文档**：开发教程（安装文档）→ 开发规则（`coding-rules` 四插槽资产，css 走源码预览）→ **视觉组件**（`coding-ui` 全量组件实装预览，支持外观主题切换换肤）
- **vue-router 全面路由化**：/ 首页（Home）· /doc?doc=<key> 文档页 · /component/:分类/:分节? 组件分节路由页（Element 风格）
- 结构骨架在 `apps/src/layout/`（外壳 + 侧栏 + 分类页布局），路由页面在 `apps/src/views/`（Home / DocPage / 9 个分类 Page），预览构件在 `apps/src/views/appss/`（PreviewSection / PreviewGroup / PreviewDemo + 各分类分节）
- **客户端打包（Tauri 2）**：`src-tauri/`（Rust 1.82+ · `tauri.conf.json` 无框窗口 + NSIS 简中向导）· `apps/src/utils/desktopBridge.ts`（渲染端注入 `window.desktop` 桥，复用 @tauri-apps/api）· `apps/src/components/DesktopTitleBar.vue`（自定义标题栏，`data-tauri-drag-region` 拖拽，Web 端不渲染）；离线可用——文档与组件示例全部随构建打包；依赖本地 Rust 1.82+ 工具链（**Windows / macOS 安装教程见 [`docs/Rust工具链安装教程.md`](./docs/Rust工具链安装教程.md)**）
- 实现说明：视图与渲染器模块自 LocalOrator 拷贝适配；LargeModel 族组件因宿主 `~` 别名依赖以 `apps/src/shims-host` 空实现垫片接入（仅组件结构预览，不含模型业务）

---

## 🦀 桌面客户端构建教程（Tauri 2）

桌面壳位于 `src-tauri/`（Rust 1.82+ · Tauri 2），渲染层复用 `apps/` 的 Vite 构建产物，窗口控制经 `@tauri-apps/api`（`window.desktop` 桥）完成，无自定义 command。

### 前置环境

- **Rust 1.82+**（stable 工具链）：Windows 需 MSVC Build Tools + WebView2 运行时；macOS 需 Xcode Command Line Tools（系统 WKWebView，无需额外运行时）——**完整安装教程见 [`docs/Rust工具链安装教程.md`](./docs/Rust工具链安装教程.md)**
- Node 依赖：仓根 `npm install`（`@tauri-apps/cli` / `@tauri-apps/api` 已登记）

### 开发与打包

```bash
npm run tauri:dev     # 开发：先起 vite（127.0.0.1:5181，strictPort）再拉起桌面窗口；热更新与网页端一致
npm run tauri:build   # 打包：自动先执行 beforeBuildCommand（vite build → apps/dist），再编译 Rust 并出安装包
```

产物路径（`tauri build` 后）：

| 平台 | 产物 |
|------|------|
| Windows | `src-tauri/target/release/bundle/nsis/*-setup.exe`（NSIS 简中向导） |
| macOS | `src-tauri/target/release/bundle/dmg/*.dmg`（可加 `--target aarch64-apple-darwin` / `x86_64-apple-darwin` 分架构出包） |

### 常用配置位置（改哪里）

| 需求 | 文件 |
|------|------|
| 窗口尺寸 / 标题 / 无框模式 / 背景色 | `src-tauri/tauri.conf.json` → `app.windows[0]` |
| 版本号 / 产品名 / identifier | `tauri.conf.json`（`version` / `productName` / `identifier`）与 `src-tauri/Cargo.toml`（保持一致） |
| 安装包语言 / targets | `tauri.conf.json` → `bundle`（现为 `["nsis"]` + SimpChinese；mac 出 dmg 改 `"targets": ["nsis", "dmg"]` 或按平台构建） |
| 应用图标 | `src-tauri/icons/`（`icon.ico` / `icon.png`） |
| 窗口控制权限 | `src-tauri/capabilities/default.json`（现为 core:window 最小集，勿随意放开） |
| dev 端口 / 构建命令 | `tauri.conf.json` → `build`（devUrl 5181 与 `apps/vite.config.ts` 的 `server.port` 联动，改需同步） |

### 渲染端桥接说明

- `apps/src/utils/desktopBridge.ts`：检测 `__TAURI_INTERNALS__` → 动态加载 `@tauri-apps/api/window` → 挂载前注入 `window.desktop`（minimize / toggleMaximize / close / isMaximized / onMaximizedChange）
- `apps/src/components/DesktopTitleBar.vue`：自定义标题栏（`data-tauri-drag-region` 拖拽），仅桌面端渲染
- 纯 Web 环境（vite dev 直开浏览器）无桥 → 降级不渲染标题栏；`useDesktopWindow` 为两环境共用的唯一窗口控制入口，业务勿绕开直调 `@tauri-apps/api`

### 常见问题

- 首次 `tauri:dev` 编译慢（5–15 分钟）是正常现象，之后增量编译秒级；crates 下载慢可配 rsproxy 镜像（见 Rust 教程 FAQ）
- 报 `link.exe not found`（Win）/ `clang not found`（Mac）→ MSVC / Xcode CLT 未装好，回看 Rust 教程
- 改了 `tauri.conf.json` 后 dev 不生效 → 重启 `tauri:dev`（conf 与 capabilities 仅启动时加载）

---

## 新手指引：从零用起来

### 1. 先搞清 2+1 资产各干什么

| 资产 | 一句话 | 你什么时候碰它 |
|------|--------|----------------|
| **`AGENTS.md`** | **唯一入口**：告诉 AI「这个任务该读哪些规范」 | 每次改代码前扫一眼场景表；不要通读整库 |
| **`coding-rules/`** | Vue3/TS/SCSS · Nuxt 怎么写；Token；CloudBase / API Key | 改业务逻辑、样式、云能力时按场景打开对应文件 |
| **`coding-ui/`** | Vue 3 / Nuxt + SCSS 可复用组件 + 自动挂 Token | 页面里用按钮/弹窗/表单等；`main.ts` 一次 `app.use` |

**硬原则**：`coding-rules` + `coding-ui` + `AGENTS.md`（2+1）必须**整套携带**；只拷其中一个无法开箱使用。

---

### 2. 拷进新项目（5 分钟）

1. 从本目录（或已同步的业务仓）复制这三项到 **Vue 3 + TS + SCSS** 或 **Nuxt** 目标仓库：
   - `coding-rules/`
   - `coding-ui/`
   - `AGENTS.md`
2. Vue 3 业务仓在 `main.ts` 接入组件库（会自动引入 `ui-variables` 五件套样式与外观初始化）：

```ts
import codingUI from '@/coding-ui' // 路径按你仓内实际位置调整

app.use(codingUI, {
  appearanceStorageKey: 'senro:<project>:appearance-mode',
})
```

3. Nuxt 可用插件 / `nuxt.config.ts` 的 `css` 数组等效接入 Token；组件可走自动导入（见 `coding-ui/README.md`）。  
4. 若使用 **腾讯云 CloudBase**，任务命中时再按 `AGENTS.md` 加载 `coding-rules/cloudbase/`。  
5. 改色 / 间距先改 `coding-rules/ui-variables/VariableRegistry.md`，再执行 `npm run sync:vars`（若该仓已接入同步脚本）。

更细的组件清单与示例见 [`coding-ui/README.md`](./coding-ui/README.md)。

---

### 3. 和 AI 一起写代码时怎么「按需加载」

不要把整个 `coding-kit` 塞进上下文。正确流程：

```
定任务场景（Vue3 / Nuxt / CloudBase / UI …）
  → 打开 AGENTS.md，对照「场景 → 最小加载矩阵」
  → 只读「必载」列里的文件（通常 1～4 个）
  → 写代码 / 改 UI
  → 未命中的插槽一律不读
```

**最常见起步组合**：

1. `AGENTS.md`（扫场景表）  
2. `coding-rules/code-rules/CodeConduct.md`  
3. **Vue 3** → `Vue3.md`；**Nuxt** → `Nuxt.md`（不要默认打开 `Vanilla.md`）  
4. 写业务逻辑再叠 `QualityBaseline.md`  
5. 命中云能力再叠 `cloudbase/CloudBase.md` + `ResourceSaving.md`（改云函数再叠 `CloudFunctionDeploy.md`）

**只改 UI / Token**：`Design.md` + `ui-variables/VariableRegistry.md` 对应节（改完跑 `sync:vars`）。  
**查组件怎么用**：`coding-ui/README.md` + `coding-rules/code-rules/Components.md`。  
**要接新开源库**：优先复用 `coding-ui` 与仓内已有实现，不重复造轮子。

完整矩阵与禁载列表以 [`AGENTS.md`](./AGENTS.md) 为准。

---

### 4. 各目录里新手先认这些文件

#### `AGENTS.md`

- 专属定位：Vue3+TS+SCSS / Nuxt / CloudBase  
- 场景表：任务类型 → 必载 / 禁载  
- 技术识别表：看仓库信号选 `Vue3.md` 或 `Nuxt.md`  

#### `coding-rules/`

| 插槽 | 目录 | 新手何时打开 |
|------|------|--------------|
| 代码规则 | `code-rules/` | Vue3 / Nuxt 写改代码 |
| 界面变量 | `ui-variables/` | 改色、间距、字号、动效、外观 |
| CloudBase | `cloudbase/` | 云函数 / 文档库 / PG / 存储 / Auth |
| 接入 AI | `ai-integration/` | API Key 录入与调用 |

#### `coding-ui/`

| 文件 | 用途 |
|------|------|
| `index.ts` | Vue 插件：注册组件 + 引入 Token + 外观 |
| `README.md` | 组件速查 / 用法 |
| `COMPONENTS.md` | 改组件实现时的规范 |
| `Others/Appearances/` | 主题切换弹窗与外观状态 |

---

### 5. 第一条业务页建议路径（Vue 3 + TS + SCSS）

1. `app.use(codingUI, …)` 已接入。  
2. 页面使用 `<script setup lang="ts">` + `<style lang="scss" scoped>` + 已注册组件（`SenroButton` 等，见 `coding-ui/README.md`）。  
3. 样式只用 Token：`var(--*)`；`--fs-*` 配 `--lh-*`。  
4. 弹窗正文自带四边内边距（见 `Components.md` SenroDialog）。  
5. 若接 CloudBase：调用收敛到 `api/` / composable；SDK 勿在 SSR 顶层裸初始化。  
6. 深浅色：运行时切换外观（`coding-ui` Appearances）验收。

---

### 6. 维护与同步（本 kit ↔ 业务仓）

| 动作 | 约定 |
|------|------|
| 在本目录演进规范 / 组件 | 独立维护源；合并进业务仓时整套覆盖同名路径 |
| 在 `OratorBuddy` 改了编码资产或 `AGENTS.md` | 必须镜像同步回本目录（见 `open/.cursor/rules/sync-coding-kit.mdc`） |
| 在 `LocalOrator` 改了编码资产或 `AGENTS.md` | 必须镜像同步回本目录（见 `webseed/LocalOrator/.cursor/rules/sync-coding-kit.mdc`） |
| Issue 修复 | 默认**不要**为修业务 Issue 改编码资产 / `AGENTS.md` |

---

### 7. 新手自检清单

- [ ] 目标栈是 Vue 3 + TS + SCSS 或 Nuxt（可选 CloudBase）  
- [ ] 2+1 资产齐全：`coding-rules` + `coding-ui` + `AGENTS.md`  
- [ ] 已 `app.use(codingUI, { appearanceStorageKey })`（或 Nuxt 等效接入）  
- [ ] 改代码前先看 `AGENTS.md`，只加载 `Vue3.md` 或 `Nuxt.md`  
- [ ] 改 Token 走 `VariableRegistry.md` → `sync:vars`  
- [ ] CloudBase 任务已叠 cloudbase 必载文件  
- [ ] 新开源能力优先复用 `coding-ui` 与仓内已有实现  

更细的调度与硬约束：**始终以 [`AGENTS.md`](./AGENTS.md) 为唯一权威入口。**

---

## 📦 制品发布与消费（NPM 制品化）

本仓整体作为**单包整仓制品**发布到 CNB npm 制品库（方案 A · 单包整仓发布）：`files` 携带 `AGENTS.md + coding-rules + coding-ui`（含 `bin` CLI），保持源码形态与相对路径完整；不预编译 `.vue`。包名为非作用域 `coding-kit`（对齐 `npm i element-ui` 的使用习惯）。

### 发布（维护者）

1. npm 制品库（puffseed/ai-coding-kit，组织级）已创建，registry 地址：`https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/`；
2. **密钥仓库配置**（一次性）：在 `puffseed/secrets` 仓根新增 `npm-publish.yml` 并提交：

   ```yaml
   # CNB 个人设置 → 访问令牌（场景「制品库」，范围 puffseed/coding-kit，授权「读写」）——注意不是只读的部署令牌
   NPM_TOKEN: <访问令牌>
   NPM_TOKEN_USER_NAME: <令牌用户名>
   ```

3. 打 tag（`v0.x.y`，语义化）→ 流水线 `tag_push` job（`tencentcom/npm` 插件）自动 `npm version $CNB_BRANCH` 对齐版本并发布，`fail_on_version_conflict: true` 防重复版本；
4. CI 凭证经 `imports` 从密钥仓库 `npm-publish.yml` 注入（`$NPM_TOKEN` / `$NPM_TOKEN_USER_NAME`），令牌不落本仓、不落本地。

### 消费（业务仓）

**一条命令安装即用**（对齐 `npm i element-ui -S` 的使用习惯）：

```bash
npm i coding-kit --registry=https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/
```

安装钩子（postinstall）会自动完成 AI 规则入口接入：业务仓根**无 `AGENTS.md`** 时生成薄桩；**已有开发者的 `AGENTS.md`** 时在文末追加 `SENRO-KIT:BEGIN/END` 标记小节——**绝不覆盖原有正文**（另生成 `.npmrc` 凭据模板，已存在则跳过）。

后续校验 / 修复：

```bash
npx coding-kit init --force   # 重刷 AGENTS.md 中的 SENRO-KIT 小节（仅刷本节，不动其余正文；薄桩被误删时补齐）
npx coding-kit doctor         # 校验：包安装 / 薄桩 / peer 依赖（vue；sass 锁 1.x）/ exports 可解析
```

UI 接入（Vue 3 + Vite）：

```ts
// 方式 A · 全量根入口
import codingUI from 'coding-kit/coding-ui'
app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })
// 方式 B · 按需组合根：只 import 实际组件 + 五件套 CSS + configureAppearance/useAppearance 手动编排
```

> 非作用域包名 `coding-kit` 无法按 scope 固定 registry：本地调试可在 `.npmrc` 写
> `//npm.cnb.cool/puffseed/ai-coding-kit/-/packages/:_authToken=<令牌>`（勿入库），
> 安装命令带 `--registry=...` 即可；改动资产一律回源仓完成（`node_modules` 内禁止手改），
> 打 tag 发版后各仓 `npm up coding-kit --registry=...` 升级。

### 手动发布教程（网页触发 · 本地零令牌）

> 适用：不打 tag、临时发布一次当前版本。令牌仅经密钥仓库注入 CI 运行时，**本地与命令行全程不出现令牌明文**。

**第 1 步 · 确认版本**

检查根 `package.json` 的 `version` 即本次发布版本；需要改版本号时直接修改并提交（手动触发不做 `npm version` 对齐）。

**第 2 步 · 网页触发**

打开 CNB 仓库 → 顶部「代码」→「分支」→ 点开 **main** 分支详情页 → 右侧自定义按钮 **「发布 npm 制品」**（分组「制品发布」）→ 点击运行。

> 按钮定义在 `.cnb/web_trigger.yml`（仅在 `main` 分支详情页显示）；触发的事件流水线 `web_trigger_publish` 配置在 `.cnb.yml`（分支模式 `"**"` 下）。

流水线行为：`tencentcom/npm` 插件把当前分支 `package.json` 版本发布到 `https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/`，凭据经密钥仓库 `npm-publish.yml` 注入（`$NPM_TOKEN` / `$NPM_TOKEN_USER_NAME`），`fail_on_version_conflict: true` 防重复版本。

**第 3 步 · 验证**

构建日志显示发布成功后，刷新制品页：https://cnb.cool/puffseed/ai-coding-kit —— 应看到 `coding-kit@<版本号>`。

**第 4 步 · 升级业务仓（可选）**

```bash
npm up coding-kit --registry=https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/
npx coding-kit doctor    # 升级后校验薄桩 / peer 依赖 / 可解析性
```

**常见问题**：构建报 401/403 → 密钥仓库 `npm-publish.yml` 中的令牌过期或场景/授权不对（重新生成访问令牌并更新该文件后重跑）；报版本冲突 → 该版本已存在，改 `package.json` 的 `version` 递增后重跑；本地脚本 `scripts/publish-manual.ps1` 已移除（令牌明文不落本地）。
