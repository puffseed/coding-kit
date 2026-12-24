# agent-coding-kit · 普菲森德 2+1 编码套件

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

本仓的文档预览中心：面向开发者提供 coding-ui 组件与编码规范的使用指南与实装预览，经 CNB 制品库分发、网页端 + 桌面客户端双端预览、支持下载客户端离线对照开发。完整说明见 [`docs/文档预览中心.md`](./docs/文档预览中心.md)。

---

## 🦀 桌面客户端构建（Tauri 2）

桌面壳位于 `src-tauri/`（Rust 1.82+ · Tauri 2），渲染层复用 `apps/` 的 Vite 构建产物。前置环境、开发打包、配置位置、桥接说明、SQLite 持久层等详见 [`docs/桌面客户端构建Tauri2.md`](./docs/桌面客户端构建Tauri2.md)。

---

## 📦 制品发布（维护者）

发布链路：**CNB 制品库（主仓库，直发）+ npm 官方源（Staged Publishing）**；tag 自动双发 / 网页按钮手动双发 / 补发 npmjs 三种触发方式与完整教程见 [`docs/CNB主仓&npm双发布教程.md`](./docs/CNB主仓&npm双发布教程.md)，发布操作与升级业务仓详见 [`docs/制品发布维护者.md`](./docs/制品发布维护者.md)。

---

## 🔄 维护与同步（源仓 ↔ 业务仓）

本仓为编码资产的独立维护源，业务仓内包内资产为唯一权威源；维护与同步约定详见 [`docs/维护与同步.md`](./docs/维护与同步.md)。
