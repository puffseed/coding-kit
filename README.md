# agent-coding-kit · 普菲森德 2+1 编码套件

> **定位**：普菲森德 AI 生态自研的 **UI 组件库 + AI 编码规则 + AGENTS.md**，简称【**2+1 编码套件**】——
> `coding-ui`（Vue 3 + TS + SCSS 组件库）+ `coding-rules`（编码规范与 Token 底座）+ `AGENTS.md`（AI 按需加载入口），一套带走。
> 面向**普菲森德生态内各业务仓**与**开源开发者**双场景分发；技术栈专属 **Vue 3.5 + TypeScript 5 + SCSS / Nuxt 3**（可选腾讯云 CloudBase 插槽），不做 React / Next 等非 Vue 生态主规范。
> **版本与主线口径（2026-12-23 定稿）**：Vite 6 / TS 5 / Vue 3.5 / Tauri 2 / Rust 1.82+；**本仓以 Tauri 2 客户端构建为主**（SQLite 经 tauri-plugin-sql），网页端 `apps/` SPA 仅为开发态预览（同一渲染层产物既出网页预览也进桌面安装包）——权威说明见 [`docs/技术栈支持评估与长期重构方案.md`](./docs/技术栈支持评估与长期重构方案.md)。

| 资产 | 说明 |
|------|------|
| `coding-rules/` | 编码规则与 ui-variables Token 底座（Vue3 / Nuxt / 设计变量 / CloudBase / AI 接入，四插槽） |
| `coding-ui/` | Vue 3 / Nuxt + SCSS 组件库（根入口 `index.ts`，全量组件 + 文档速查） |
| `AGENTS.md` | AI 编码唯一入口：任务场景 → 最小加载矩阵 |
| `apps/` | 文档预览中心（网页端开发态 + 桌面客户端共用渲染层，随 `files` 发布配置排除） |
| `src-tauri/` | Tauri 2 桌面客户端壳（Rust 1.82+ · SQLite 经 tauri-plugin-sql，仅仓内开发使用） |

- 品牌约定：`senro` / `coding-ui` / 普菲森德开源；协作语言 `zh-CN`。
- 制品形态：**单包整仓发布**——`files` 携带 `AGENTS.md + coding-rules + coding-ui`（含 `bin` CLI），保持源码形态与相对路径完整，不预编译 `.vue`；包名非作用域 `agent-coding-kit`（对齐 `npm i element-ui` 的使用习惯）。
- 分发渠道：**当前发布至 CNB 制品库托管**（`npm.cnb.cool/puffseed/agent-coding-kit`），**规划后续发布 npm 官方源**——届时安装命令去掉 `--registry` 参数即可，消费代码零改动。

---

## 🚀 快速开始（业务仓消费制品）

### 1. 安装

**npm 官方源（已上线，推荐）**：

```bash
npm i agent-coding-kit
```

**当前（CNB 制品库）**：

```bash
npm i agent-coding-kit --registry=https://npm.cnb.cool/puffseed/agent-coding-kit/-/packages/
```

> 非作用域包名无法按 scope 固定 registry：本地调试可在业务仓 `.npmrc` 写
> `//npm.cnb.cool/puffseed/agent-coding-kit/-/packages/:_authToken=<令牌>`（勿入库）；
> **npm 官方源发布后**（规划中）：`npm i agent-coding-kit`，无需任何 registry 参数。

### 2. 安装钩子自动接入 AI 规则入口

postinstall 自动完成：

- 业务仓根**无 `AGENTS.md`** → 生成薄桩（指向制品内的调度表）；
- **已有 `AGENTS.md`** → 文末追加 `SENRO-KIT:BEGIN/END` 标记小节，**绝不覆盖原有正文**；
- 另生成 `.npmrc` 凭据模板（已存在则跳过）。

后续校验 / 修复：

```bash
npx agent-coding-kit init --force   # 重刷 AGENTS.md 中的 SENRO-KIT 小节（仅刷本节，不动其余正文）
npx agent-coding-kit doctor         # 校验：包安装 / 薄桩 / peer 依赖（vue；sass 锁 1.x）/ exports 可解析
```

### 3. UI 组件接入（Vue 3 + Vite）

```ts
// 方式 A · 全量根入口（自动引入外观初始化；样式另引一条聚合 CSS）
import codingUI from 'agent-coding-kit/coding-ui'
import 'agent-coding-kit/styles'
app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })

// 方式 B · 按需组合根：只 import 实际组件 + configureAppearance/useAppearance 手动编排
```

> **v0.0.2+ 制品形态**：默认消费预构建 `dist/`（ESM，`coding-ui/**` 子路径 1:1 镜像源码目录，
> `.vue` 子路径编译为 `*.vue.js`，`exports` 已配好通配映射，宿主零打包器专项配置）。
> 外观单例挂 `globalThis` 注册表，对打包器模块复制免疫。
> LargeModel 族宿主能力垫片：vite `resolve.alias` 将 `~/config/vendors` 等 `~/*` 路径指向宿主实现，
> 或指向包内兜底桩 `agent-coding-kit/shims-host/*`。
> workspace 链接共研开发时 `resolve.conditions` 加 `'development'` 走源码直出（HMR）。

Nuxt 可用插件 / `nuxt.config.ts` 的 `css` 数组等效接入 Token；组件可走自动导入（见 [`coding-ui/README.md`](./coding-ui/README.md)）。

### 4. 和 AI 一起写代码：按需加载（不要整库塞上下文）

```
定任务场景（Vue3 / Nuxt / CloudBase / UI …）
  → 打开 AGENTS.md，对照「场景 → 最小加载矩阵」
  → 只读「必载」列里的文件（通常 1～4 个）
  → 写代码 / 改 UI → 未命中的插槽一律不读
```

最常见起步组合：`AGENTS.md`（扫场景表）→ `code-rules/CodeConduct.md` → **Vue 3** 读 `Vue3.md` / **Nuxt** 读 `Nuxt.md` → 业务逻辑叠 `QualityBaseline.md` → 命中云能力叠 `cloudbase/CloudBase.md`。完整矩阵与禁载列表以 [`AGENTS.md`](./AGENTS.md) 为唯一权威入口。

### 5. 第一条业务页建议路径

1. `app.use(codingUI, …)` 已接入。
2. 页面使用 `<script setup lang="ts">` + `<style lang="scss" scoped>` + 已注册组件（见 `coding-ui/README.md` 速查表）。
3. 样式只用 Token：`var(--*)`；`--fs-*` 配 `--lh-*`。
4. 深浅色：运行时切换外观（`coding-ui` Appearances）验收。

### 6. 新手自检清单

- [ ] 目标栈是 Vue 3 + TS + SCSS 或 Nuxt（可选 CloudBase）
- [ ] 已按上面命令安装制品，`npx agent-coding-kit doctor` 通过
- [ ] 已 `app.use(codingUI, { appearanceStorageKey })`（或 Nuxt 等效接入）
- [ ] 改代码前先看 `AGENTS.md`，只加载 `Vue3.md` 或 `Nuxt.md`
- [ ] 新开源能力优先复用 `coding-ui` 与仓内已有实现，不重复造轮子

---

## 🖥️ 文档预览中心（apps/）

镜像 LocalOrator `/help` 页面的文档中心业务，三大差异点：

1. 经 CNB 制品库分发（npm 制品，见上文「快速开始」）；
2. 网页端 + 桌面客户端双端预览；
3. **开发者可下载客户端到本地，离线对照 coding-ui 组件与规范进行业务开发**。

```bash
pnpm install        # 包管理器：pnpm（packageManager 锁版本；Corepack 自动对齐）
pnpm run dev        # 网页端预览 http://localhost:8090
pnpm run typecheck  # vue-tsc
pnpm run build:web  # 构建预览静态产物（apps/dist）
```

- **内容**：使用指南（中心简介 / 快速上手）→ 开发文档（安装 / 开发规则四插槽）→ **视觉组件**（`coding-ui` 全量组件实装预览 + 外观主题切换换肤）
- **路由**：vue-router 全面路由化——`/` 首页 · `/doc?doc=<key>` 文档页 · `/component/:分类/:分节?` 组件分节路由页（Element 风格）
- **结构**：外壳在 `apps/src/layout/`，路由页在 `apps/src/views/`，预览构件在 `apps/src/views/previews/`（PreviewSection / PreviewGroup / PreviewDemo + 各分类分节）
- **实现说明**：视图与渲染器模块自 LocalOrator 拷贝适配；LargeModel 族组件因宿主 `~` 别名依赖以 `apps/src/shims-host` 空实现垫片接入（仅组件结构预览，不含模型业务）
- **质量保障**：源仓内置 Vitest 组件测试（`tests/`，出口完整性 + 组件行为用例，`pnpm test` 回归），升级制品前建议先跑一遍

---

## 🦀 桌面客户端构建（Tauri 2）

桌面壳位于 `src-tauri/`（Rust 1.82+ · Tauri 2），渲染层复用 `apps/` 的 Vite 构建产物，窗口控制经 `@tauri-apps/api`（`window.desktop` 桥）完成，无自定义 command。

### 前置环境

- **Rust 1.82+**（stable 工具链）：Windows 需 MSVC Build Tools + WebView2 运行时；macOS 需 Xcode Command Line Tools（系统 WKWebView）——**完整安装教程见 [`docs/Rust工具链安装教程.md`](./docs/Rust工具链安装教程.md)**
- Node 依赖：仓根 `pnpm install`（包管理器统一 pnpm，`packageManager` + `pnpm-lock.yaml` 锁定，依赖构建白名单见 `pnpm-workspace.yaml` 的 `allowBuilds`）

### 开发与打包

```bash
pnpm run tauri:dev     # 开发：先起 vite（127.0.0.1:8090，strictPort）再拉起桌面窗口；热更新与网页端一致
pnpm run tauri:build   # 打包：自动先执行 beforeBuildCommand（vite build → apps/dist），再编译 Rust 并出安装包
```

产物路径：

| 平台 | 产物 |
|------|------|
| Windows | `src-tauri/target/release/bundle/nsis/*-setup.exe`（NSIS 简中向导） |
| macOS | `src-tauri/target/release/bundle/dmg/*.dmg`（可加 `--target aarch64-apple-darwin` / `x86_64-apple-darwin` 分架构出包） |

### 常用配置位置

| 需求 | 文件 |
|------|------|
| 窗口尺寸 / 标题 / 无框模式 / 背景色 | `src-tauri/tauri.conf.json` → `app.windows[0]` |
| 版本号 / 产品名 / identifier | `tauri.conf.json` 与 `src-tauri/Cargo.toml`（保持一致） |
| 安装包语言 / targets | `tauri.conf.json` → `bundle`（现为 `["nsis"]` + SimpChinese；mac 出 dmg 改 targets） |
| 应用图标 | `src-tauri/icons/` |
| 窗口控制权限 | `src-tauri/capabilities/default.json`（core:window 最小集，勿随意放开） |
| dev 端口 / 构建命令 | `tauri.conf.json` → `build`（devUrl 8090 与 `apps/vite.config.ts` 的 `server.port` 联动，改需同步） |

### 渲染端桥接说明

- `apps/src/utils/desktopBridge.ts`：检测 `__TAURI_INTERNALS__` → 动态加载 `@tauri-apps/api/window` → 挂载前注入 `window.desktop`（minimize / toggleMaximize / close / isMaximized / onMaximizedChange）
- `apps/src/components/DesktopTitleBar.vue`：自定义标题栏（`data-tauri-drag-region` 拖拽），仅桌面端渲染；纯 Web 环境无桥降级不渲染
- 业务统一走 `useDesktopWindow`，勿绕开直调 `@tauri-apps/api`

### 常见问题

- 首次 `tauri:dev` 编译慢（5–15 分钟）正常，之后增量秒级；crates 下载慢可配 rsproxy 镜像（见 Rust 教程 FAQ）
- `link.exe not found`（Win）/ `clang not found`（Mac）→ MSVC / Xcode CLT 未装好，回看 Rust 教程
- 改了 `tauri.conf.json` 后 dev 不生效 → 重启 `tauri:dev`（conf 与 capabilities 仅启动时加载）

### SQLite 持久层（客户端 A 线）

- Rust 侧 `tauri-plugin-sql`（features `sqlite`）已在 `src-tauri/` 注册，capabilities 含 `sql:default`；数据落 `app_data_dir/coding-kit.db`
- 前端统一走 `apps/src/utils/localDb.ts`（`localDbQuery` / `localDbExecute`，仅 Tauri 宿主内可用）

> 网页端开发态与桌面端共用同一渲染层产物；主线满足度与版本口径权威源：[`docs/技术栈支持评估与长期重构方案.md`](./docs/技术栈支持评估与长期重构方案.md)。

---

## 📦 制品发布（维护者）

发布链路：**CNB 制品库（主仓库，直发）+ npm 官方源（Staged Publishing 暂存 → 网页 2FA 审核转公开）**。三种触发方式（tag 自动双发 / 「双发布到 npm」按钮 / 「补发 npmjs」半失败补救）与完整从 0 到 1 教程（npmjs stage-only 令牌申请、暂存审核操作、FAQ）见 [`docs/CNB主仓&npm双发布教程.md`](./docs/CNB主仓&npm双发布教程.md)：

### 方式 A · tag 触发自动双发

1. 密钥仓库（`puffseed/secrets`）一次性配置两个文件：

   ```yaml
   # npm-publish.yml：CNB 个人设置 → 访问令牌（场景「制品库」，范围 puffseed/coding-kit，授权「读写」）——注意不是只读的部署令牌
   NPM_TOKEN: <访问令牌>
   NPM_TOKEN_USER_NAME: <令牌用户名>

   # npmjs-token.yml：npm 官方源 Staged Publishing 暂存（stage-only Granular Token，不勾 Bypass 2FA，90 天轮换）
   NPMJS_USER: <npm 用户名>
   NPMJS_TOKEN: npm_xxxx
   NPMJS_EMAIL: <维护者邮箱>
   ```

2. 打语义化 tag（`v0.x.y`）→ 流水线自动对齐版本：**CNB 直发（tencentcom/npm 插件）→ npmjs 暂存（`npm stage publish`）**；`fail_on_version_conflict: true` 防重复版本。

### 方式 B · 网页按钮手动双发（本地零令牌）

1. 确认根 `package.json` 的 `version`（按钮填一致版本号；一致则版本对齐自动跳过）；
2. CNB 仓库 →「代码」→「分支」→ main 分支详情页 → 按钮 **「双发布到 npm」**（定义见 `.cnb/web_trigger.yml`，流水线 `web_trigger_dual_publish` 配置在 `.cnb.yml`）；半失败（仅 npmjs 暂存失败）用「**补发 npmjs 官方源**」按钮重跑；
3. **npmjs 暂存审核转公开**：npmjs.com 包页对暂存版本 Review & approve（2FA）——详见教程第三章第 4 步；
4. 验证双源：https://cnb.cool/puffseed/agent-coding-kit 与 `npm view agent-coding-kit@<版本> --registry https://registry.npmjs.org/`。

**常见问题**：详见教程 FAQ（`npm: command not found` → 脚本 stage 需 node 镜像；`Version not changed` → 版本一致自动跳过；401/403 → 令牌过期或包范围；版本冲突 → 递增版本）。令牌全程经密钥仓库注入 CI，不落本仓、不落本地。

**升级业务仓**：

```bash
npm up agent-coding-kit --registry=https://npm.cnb.cool/puffseed/agent-coding-kit/-/packages/
npx agent-coding-kit doctor    # 升级后校验薄桩 / peer 依赖 / 可解析性
```

> npm 官方源已上线（Staged Publishing）：业务仓安装走 `npm i agent-coding-kit --registry=https://registry.npmjs.org/` 或配置官方 registry；公开版本以 npmjs 包页审核状态为准。

---

## 🔄 维护与同步（源仓 ↔ 业务仓）

- 本仓为编码资产的**独立维护源**；业务仓（如 `OratorBuddy`、`LocalOrator`）内同名路径为使用副本。
- 在业务仓改动 `coding-rules/` / `coding-ui/` / `AGENTS.md` 任一资产后，**必须镜像同步回本仓**（OratorBuddy 见 `open/.cursor/rules/sync-coding-kit.mdc`；LocalOrator 见 `webseed/LocalOrator/.cursor/rules/sync-coding-kit.mdc`）。
- `node_modules` 内的制品**禁止手改**——改动资产一律回本源仓完成，打 tag 发版后各仓升级。
- 本地开发仓（pnpm）：改完跑 `pnpm typecheck`（vue-tsc）+ `pnpm test`（组件测试）再提交。
