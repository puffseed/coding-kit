<a id="ovcr-lang"></a>

> **Language / 语言**：简体中文（本文件为唯一入口）

# 🧩 普菲森德开源 · AI 编码规则入口

本文件是 **普菲森德开源（senro）** 生态 AI 编码的**唯一入口与加载调度表**。

> **专属定位（本规则库定制范围）**  
> - **前端主栈**：**Vue 3 + TypeScript + SCSS**（`<script setup lang="ts">` · `<style lang="scss" scoped>`）  
> - **全栈 / SSR 主栈**：**Nuxt.js**（Nuxt 3/4，TS + SCSS 优先）  
> - **仓库主定位（2026-12-23 定稿）**：**以 Tauri 2 客户端构建为主**——Tauri 2 + Vue 3.5 + Vite 6 + TypeScript 5 + SCSS + Rust 1.82+ + SQLite（`src-tauri/` + 仓根 `apps/` 渲染层）；网页端 `apps/` SPA 仅为开发态预览。制品（2+1 资产）对下游业务仓仍支持各自的宿主栈选择（网页端 Vue3 / Nuxt、客户端 Electron / Tauri、数据大屏 → `code-rules/Vue3.md` / `Nuxt.md` / `Electron.md` / `DataScreen.md`，按场景表按需加载）；版本口径权威源：`docs/技术栈支持评估与长期重构方案.md`  
> - **云后端生态**：**腾讯云 CloudBase**（云函数 · 文档库 · PostgreSQL · 云存储 · Auth）  
> - **不做范围**：React / Next、其它后端语言主规范、非 Vue 生态组件体系——不在本库定制目标内。  
> - **兼容说明**：`Vanilla.md` 仅用于静态无框架碎片，**不是**本库主交付栈。

规则资产库说明见 [`coding-rules/README.md`](./coding-rules/README.md)（**插槽可拔插规则库**）。  
**原则：按场景最小加载，禁止一次性读完全部规范。** 冲突以目标业务仓库已定稿实现为准。

> ⚠️ **2（coding-rules、coding-ui）+ 1（AGENTS.md）资产（缺一不可）**
> - **两件套**：`coding-rules`（规则与 ui-variables Token 底座）、`coding-ui`（Vue 3 / Nuxt + SCSS 组件库 · 根入口 `index.ts`）——迁移新项目时两者**必须一同携带**。
> - **编码入口**：本文件 `AGENTS.md`（唯一入口与加载调度表）。  
> - **运行时接入**：`coding-ui/index.ts` 插件装载时**自动引入** `coding-rules/ui-variables` 五件套样式（含外观特色主题 `AppearanceVariable.css`）；Vue 3 业务仓 `main.ts` 仅需 `app.use(codingUI)`；Nuxt 可用插件 / `css` 数组等效接入。

协作语言：`zh-CN`。品牌：`senro` / `coding-ui` / 普菲森德开源。  
**Git 提交说明 / 右侧润色提交说明：必须简体中文**（见 `.cursor/rules/git-commit-zh.mdc`）。

---

## 📌 硬约束：按需加载（省 Token）

1. **先定场景**（下表）→ **只打开「必载」列文件**；「禁载」列本回合不要读入上下文。  
2. **code-rules 插槽只加载命中的框架文件**（默认 Vue3 → `Vue3.md`；Nuxt → `Nuxt.md`；仅静态无框架 → `Vanilla.md`），禁止通读插槽全部文件。  
3. **ui-variables 插槽**：改色值 / 间距时只读 `VariableRegistry.md` 对应表格节或相关 CSS，禁止整目录灌入；改值后 `npm run sync:vars` 同步。  
4. **`.cursor/rules` / `coding-rules/cloudbase/` / `coding-rules/ai-integration/`**：仅当任务命中该插槽时再加载（见场景表）。  
5. 简单问答 / 纯解释、不改代码：通常 **只读本文件摘要即可**。

### 🔹 场景 → 最小加载矩阵

| 场景 | 必载（按序） | 禁载 / 勿全文 |
|------|-------------|---------------|
| 任意改代码起步 | 本文件（扫场景表）→ `code-rules/CodeConduct.md` | Design、无关插槽 |
| **Vue 3 + TS 业务逻辑**（非纯样式） | + `code-rules/QualityBaseline.md` + `code-rules/Vue3.md` | Vanilla、未命中的 Nuxt 全文；无云任务不载 cloudbase |
| **Nuxt.js 业务逻辑**（SSR / SEO / 路由） | + `code-rules/QualityBaseline.md` + `code-rules/Nuxt.md`（Vue3 通用约定仍适用） | Vanilla；无云任务不载 cloudbase |
| **客户端**（Electron / Tauri 桌面壳；网页端壳能力） | + `code-rules/Electron.md` + 渲染层框架文件（**Vue3.md 或 Nuxt.md**）+ QualityBaseline；改壳层（主进程 / preload / Rust）只载 Electron.md 相关节 | 无壳信号不载；未改壳层不读打包节 |
| **数据大屏**（驾驶舱 / 可视化墙 / 全屏展示页） | + `code-rules/DataScreen.md` + 渲染层框架文件（**Vue3.md 或 Nuxt.md**） | 非大屏任务不载；ECharts 只读 useChart 封装节 |
| **CloudBase**（接入 / 云函数 / 文档库 / PostgreSQL / 云存储 / Auth） | + `coding-rules/cloudbase/CloudBase.md` + 同插槽 `ResourceSaving.md`（资源点节省，**必载**）；写业务再叠 QualityBaseline + **Vue3.md 或 Nuxt.md**；**凡改动 `cloudfunctions/**` 再叠 `CloudFunctionDeploy.md`（确认部署，**必载**）** | Design、ui-variables；勿通读官方 skill 全文除非正在排障接入 |
| 仅 UI / 样式 / Token | + `code-rules/Design.md` + `ui-variables/VariableRegistry.md` 对应节（或相关 CSS）；改值后 `npm run sync:vars` | QualityBaseline 全文可略 |
| 改 / 新增 coding-ui 组件 | + `coding-ui/COMPONENTS.md`（含 §6.2 script 顶序 / 类型门禁）+ `code-rules/Vue3.md` §1 + `code-rules/Design.md` + 相关 Token；收尾 `pnpm typecheck`；**同回合同步参数说明：`apps/src/json/<分节>.json` 参数 / 事件表 + `apps/src/views/previews/<分节>.vue` 示例（与组件真实 props / emits / slots 一致，见 `code-rules/Components.md` §一.7）** | 业务页全文 |
| 查组件怎么用 | + `coding-ui/README.md`（速查）+ `code-rules/Components.md`（接入标准） | COMPONENTS 全文可后补 |
| **站点外观 / 主题**（切换弹窗 · 新增主题 · 组件 Token 外观接入） | + `coding-ui/Others/Appearances/`（弹窗 + useAppearance / appearance 主题登记）+ `ui-variables/AppearanceVariable.md 或 AppearanceVariable.css 对应节`（特色主题覆写） | 业务页面全文；勿通读五件套 CSS |
| 本仓：删云文件 / 换图清旧 | + `.cursor/rules/storage-cleanup.mdc`（可叠 `cloudbase/CloudBase.md` §3.4） | 无关权限文档 |
| 本仓：改后台菜单 / 路由权限 | + `.cursor/rules/roles-permission.mdc` + `docs/deploy/roles.md` | 无关存储清理 |
| **API Key 密钥业务**（跨项目） | + `coding-rules/ai-integration/API-Key.md`；**A · CloudBase** 再叠 `cloudbase/`（改云函数叠 `CloudFunctionDeploy.md`）；**B · 纯端侧（Key 仅浏览器持久化，主动清缓存才清空）** 只叠 Vue3 / Nuxt 框架文件 | 先定 A/B，禁止混用；掩码；Key 不进 Git / `*_PUBLIC_*` / `NUXT_PUBLIC_*` 密钥 |
| 本仓：后台管理 admin | + `coding-rules/cloudbase/`（改云函数叠 CloudFunctionDeploy.md）；易变插槽 `api/admin/`；云函数 `admin-core`（鉴权/落库/清理） | 新增业务先 ROUTES 再 defineAdminSlot；`api/relay/*Api` 仅薄转发 |
| 深浅色 / Token 视觉验收 | 运行时切换外观（`coding-ui` Appearances）或打开帮助「视觉组件」预览 | 勿通读 Token CSS 全文 |
| 界面变量改动收尾 | 运行 `npm run sync:vars`（或 `-- --check` 验漂移）+ 运行时切换浅 / 深色与特色外观验收 | — |
| 只问答不改代码 | 本文件（可选 CodeConduct） | 其余规范默认不加载 |
| 静态预览 / 无框架碎片（罕见） | + `code-rules/Vanilla.md`（仅此时） | 勿把 Vanilla 当默认栈 |

**叠加规则**：同一任务命中多行时取并集，但仍遵守「只读命中框架文件 / 对应表格节」。

---

## 🧩 规范资产索引（需要时再打开）

| 资产 | 路径 | 何时打开 |
|------|------|---------|
| **规则库说明（插槽注册表）** | `coding-rules/README.md` | 了解插槽划分与硬约束摘要 |
| **插槽一 · 代码规则** | `coding-rules/code-rules/` | 行为准则 / 质量基线 / **Vue3 · Nuxt** 框架规范 / **客户端（Electron·Tauri）· 数据大屏** / 设计 / 组件接入 |
| **插槽二 · 前端界面变量** | `coding-rules/ui-variables/` | 改色、间距、字号、动效、外观；权威源 `VariableRegistry.md` + `npm run sync:vars` |
| **插槽三 · CloudBase 生态** | `coding-rules/cloudbase/` | 接入 / 云函数 / 文档库 / PostgreSQL / 云存储 / Auth；**涉及调用次数 / 实时订阅 / 用量必叠 ResourceSaving**；**改动云函数必叠 CloudFunctionDeploy（确认 → CLI 部署）** |
| **插槽四 · 接入AI** | `coding-rules/ai-integration/API-Key.md` | A：CloudBase 托管；B：网页/平板/移动仅浏览器持久化（主动清缓存才清空） |
| 组件库规则 | `coding-ui/COMPONENTS.md` | 改可复用组件 |
| 组件速查 | `coding-ui/README.md` | 选用已有组件 |
| **根入口（插件接入）** | `coding-ui/index.ts`（Vue 插件 install：组件注册 + 五件套样式 + 外观初始化；选项 `appearanceStorageKey` / `appearanceAutoCalibrate`） | 业务仓接入 / 调整全局注册清单 |
| **外观业务（弹窗 + 共享状态）** | `coding-ui/Others/Appearances/`（index.ts 出口 / appearance.ts 登记 / useAppearance.ts / AppearanceThemeDialog.vue） | 外观接入 / 新增主题 / 存储键配置 |
| 官方 CloudBase Skill | https://docs.cloudbase.net/skill.md | 安装 Plugin·MCP·CLI、登录选环境（按需打开） |

---

## 🧩 技术识别（开发前 30 秒，不加载规范正文）

用仓库信号判断技术后，**只加载对应框架文件**（本库默认落在 Vue3 / Nuxt）：

| 信号 | 加载文件 |
|------|---------|
| `*.vue` · `<script setup lang="ts">` · Vite + Vue | `code-rules/Vue3.md` |
| `nuxt.config.*` · `app/` 或 `pages/` | `code-rules/Nuxt.md`（Vue3 通用约定仍适用） |
| `electron/` · `electron-builder.yml` · `src-tauri/` · `tauri.conf.json` | + `code-rules/Electron.md`（渲染层仍按上两行选载；壳层持久化走 `@tauri-apps/plugin-sql` 经 `apps/src/utils/localDb.ts`） |
| 大屏 / 驾驶舱 / 可视化墙信号（全屏 scale 页、ECharts 密集页） | + `code-rules/DataScreen.md`（渲染层仍按上两行选载） |
| `cloudfunctions/` · `cloudbaserc.*` · `@cloudbase/*` | + `cloudbase/CloudBase.md`（改云函数叠 `CloudFunctionDeploy.md`；资源点敏感路径叠 `ResourceSaving.md`） |
| 仅 `index.html` + 无框架 JS（静态碎片） | `code-rules/Vanilla.md`（兼容，非主栈） |

**TypeScript + SCSS**：Vue3 / Nuxt 业务与组件默认 `lang="ts"`；样式默认 `lang="scss" scoped`；类型检查走 `vue-tsc` / 仓库既有 `tsc`；禁止无故退回无类型 `any` 堆砌。

---

## 📌 极简共性（免重复加载时可直接用）

- **前端（Vue3 / Nuxt）**：TypeScript 优先；`<script setup lang="ts">`；样式默认 `<style lang="scss" scoped>` + ui-variables Token（`--fs-*` 必配 `--lh-*`）；业务 `handle*`；**Dialog 正文区默认四边 `padding: 16px`**（业务勿再叠同值边距；需贴边时显式 `padding: 0`——详见 `code-rules/Components.md` Dialog 条）；**注释默认不写**，仅安全 / 权限、非直观业务规则、兼容 workaround、技术债四类关键处（`CodeConduct.md` §5），`senro：` 前缀仅顺带使用  
- **Nuxt**：浏览器 API 放客户端边界（`onMounted` / `<ClientOnly>`）；密钥永不进 `NUXT_PUBLIC_*`  
- **接口**：统一信封 / 错误码；写操作幂等；密钥不进仓库  
- **CloudBase**：先定国内/国际站；禁默认 `tcb deploy`、禁编造 envId；文档库整包更新用 `_.set`；PG 经 JSON 行通道注意布尔 / 大整数序列化出口归一化；删文件走清理链路；前端调用与 Vue3 / Nuxt 生命周期对齐（SSR 勿在服务端初始化仅浏览器 SDK）  
- **资源点**：禁 watch 实时订阅；公开数据「进入页面拉取 + 手动刷新 + storage 信号」；冷启动幂等种子版本化  
- **云函数部署**：改动后提示「确认提交"xx"云函数更新部署吗？」；用户「确认」→ CLI 推送；未确认 → 挂账并**在每一次任务收尾（含不改云函数的任务）原样重复提示，直至用户答复「确认」，不得只提示一次**  
- **API Key**：先定 A（CloudBase）或 B（纯端侧浏览器持久化，不清缓存一直保留）；禁止同产品线混用  
- **Token**：Theme → Appearance → System → Reset → Animation → 业务；禁止业务重复定义核心 Token；改值先改 `VariableRegistry.md` 再 `npm run sync:vars`
- **2+1 资产分发（npm 制品化）**：本仓即 `agent-coding-kit` 制品源仓——改动 `AGENTS.md` / `coding-rules/` / `coding-ui/` 一律在源仓内完成，评审合入后打 tag（`v0.x.y`）由流水线发布 npm 制品，各业务仓 `npm up` 升级（过渡期镜像双轨，业务仓迁移完成后镜像规则退役）。详见 `coding-kit-npm制品化-需求文档.md`

细节仍以按需打开的规范文件为准。

---

## 🧩 提交前自检（按已加载规范勾选）

- [ ] 仅按场景表加载了必要文件（未通读全库规范）
- [ ] 已识别为 Vue3 或 Nuxt（或明确的 Vanilla 兼容场景）并只加载对应框架文件
- [ ] CodeConduct 已遵守（若改了代码）
- [ ] 门禁 / 分层 / 接口文档 / `vue-tsc`（若改了业务代码）
- [ ] UI 任务：Token 档位合法；coding-ui 未写死业务；变量改动已同步（`sync:vars`）且登记表一致
- [ ] `coding-rules` / `coding-ui` / `AGENTS.md` 变更仅在源仓完成；如已发版：版本号与变更语义一致（fix→patch / feature→minor / breaking→major）（过渡期镜像双轨另行核对）
- [ ] 本仓专项（存储 / 权限）若相关已同步
- [ ] CloudBase 任务已载 `cloudbase/` 插槽（编码规范 + 资源点节省；改云函数含部署确认规则）；接入步骤以官方 skill 为准
- [ ] 云函数有改动：已提示确认部署；若已确认则已 CLI 推送并验证；未确认则已挂账且本轮收尾已重复提示（每轮持续，直至确认）
- [ ] 若引入开源能力：优先复用 `coding-ui` 与本仓已有实现，不重复造轮子

---

*普菲森德开源 · senro · Vue3+TS+SCSS / Nuxt / CloudBase 专属 · 按需加载优先 · 2026-12-09*
