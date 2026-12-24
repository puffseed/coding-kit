# agent-coding-kit · 普菲森德 2+1 编码套件

> 普菲森德 AI 生态自研的编码套件制品：`coding-ui`（Vue 3 + TS + SCSS 组件库）+ `coding-rules`（编码规范与 Token 底座）+ `AGENTS.md`（AI 按需加载入口）。本 README 仅介绍开发者如何在业务仓中消费该制品。

## 1. 安装

```bash
npm i agent-coding-kit
```

> 安装自 npm 官方源，无需任何 registry 参数或 `.npmrc` 凭据配置。

## 2. 安装钩子与 UI 自动接入

postinstall 自动完成（pnpm 等阻断 install 脚本的环境拿不到提示，属尽力而为）：

- 业务仓根**无 `AGENTS.md`** → 生成薄桩（含**自足硬规则摘要**：组件选用铁律 / Token 铁律（禁自定义主题变量）/ 业务注入铁律 / 加载调度——不再只是指针，AI 首回合即可拿到铁律）；
- **已有 `AGENTS.md`** → 文末追加 `SENRO-KIT:BEGIN/END` 标记小节，**绝不覆盖原有正文**；
- **AI 工具规则入口同步**：幂等写入 `.cursor/rules/senro-kit.mdc`（alwaysApply）、`CLAUDE.md`、`.github/copilot-instructions.md`——各 AI 工具真正自动加载的入口，确保规则链路不断裂；已有文件只追加 / 重刷标记段，不覆盖开发者正文；
- 打印下一步提示 → 运行 `npx agent-coding-kit init` 完成 UI 组件接入。

**UI 组件接入（`npx agent-coding-kit init`，交互选择方式 A / B）**：

- 检测业务仓形态（Vue 3 / Nuxt）与入口文件 → 选择接入方式 → 自动接入；
- **方式 A · 全量根入口**：入口文件已有则在 `SENRO-KIT:UI` 标记段内新增（原代码不覆盖），全新空仓则创建标准 `src/main.ts` + `src/App.vue`；Nuxt 创建 `plugins/coding-ui.client.ts` 并在 `nuxt.config` 的 `css` 数组追加聚合样式；
- **方式 B · 按需组合根**：生成 `coding-ui.setup.example.ts` 参考模板（不参与构建），开发者按需 import 实际组件 + `configureAppearance`/`useAppearance` 手动编排；
- 接入状态从代码标记段推导（单一事实源），幂等可重跑；已手动接入的仓自动跳过防双重注册；找不到安全插入锚点时降级为手动指引，绝不强插。

```bash
npx agent-coding-kit init            # 交互选择方式 A / B 并自动接入
npx agent-coding-kit init --mode=a   # CI / 无 TTY 直传方式
npx agent-coding-kit init --force    # 重刷 AGENTS.md 中的 SENRO-KIT 小节与各 AI 规则入口（不动 UI 接入段）
npx agent-coding-kit doctor          # 校验：包安装 / 薄桩 / AI 规则入口同步 / UI 接入状态 / peer 依赖（vue；sass 锁 1.x）/ exports 可解析
```

## 3. UI 组件接入（Vue 3 + Vite）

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
> LargeModel 族宿主能力垫片：组件内引用宿主实现路径 `~/*`，**权威清单共 5 条**
> （`~/api/aiClient`、`~/composables/useLocalApiKey`、`~/config/offlineModels`、
> `~/config/pendingSignals`、`~/config/vendors`）。
> `npx agent-coding-kit init` 会自动扫描包内导入并把 alias 写入 vite/nuxt 配置的
> `SENRO-KIT:SHIM` 标记段（幂等可重跑）；手动配置时 alias 一律指向真实磁盘路径
> `node_modules/agent-coding-kit/apps/src/shims-host/<末段>`——**不可**用 exports 别名路径
> `agent-coding-kit/shims-host/*`（Vite alias 替换后因无扩展名解析失败）。
> workspace 链接共研开发时 `resolve.conditions` 加 `'development'` 走源码直出（HMR）。

Nuxt 可用插件 / `nuxt.config.ts` 的 `css` 数组等效接入 Token；组件可走自动导入（见 [`coding-ui/README.md`](./coding-ui/README.md)）。

## 4. 和 AI 一起写代码：按需加载（不要整库塞上下文）

```
定任务场景（Vue3 / Nuxt / CloudBase / UI …）
  → 打开 AGENTS.md，对照「场景 → 最小加载矩阵」
  → 只读「必载」列里的文件（通常 1～4 个）
  → 写代码 / 改 UI → 未命中的插槽一律不读
```

最常见起步组合：`AGENTS.md`（扫场景表）→ `code-rules/CodeConduct.md` → **Vue 3** 读 `Vue3.md` / **Nuxt** 读 `Nuxt.md` → 业务逻辑叠 `QualityBaseline.md` → 命中云能力叠 `cloudbase/CloudBase.md`。完整矩阵与禁载列表以 [`AGENTS.md`](./AGENTS.md) 为唯一权威入口。

## 5. 第一条业务页建议路径

1. `app.use(codingUI, …)` 已接入。
2. 页面使用 `<script setup lang="ts">` + `<style lang="scss" scoped>` + 已注册组件（见 `coding-ui/README.md` 速查表）。
3. 样式只用 Token：`var(--*)`；`--fs-*` 配 `--lh-*`。
4. 深浅色：运行时切换外观（`coding-ui` Appearances）验收。

## 6. 新手自检清单

- [ ] 目标栈是 Vue 3 + TS + SCSS 或 Nuxt（可选 CloudBase）
- [ ] 已按上面命令安装制品，`npx agent-coding-kit doctor` 通过
- [ ] 已 `app.use(codingUI, { appearanceStorageKey })`（或 Nuxt 等效接入）
- [ ] 改代码前先看 `AGENTS.md`，只加载 `Vue3.md` 或 `Nuxt.md`
- [ ] 新开源能力优先复用 `coding-ui` 与仓内已有实现，不重复造轮子
