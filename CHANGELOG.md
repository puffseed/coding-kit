# Changelog

本包遵循 [语义化版本](https://semver.org/lang/zh-CN/)。发布方式：CNB tag / 网页双发布按钮（流水线自动执行 typecheck → test → build:package → smoke 质量闸门，任一失败阻断发布）。破坏性变更（删类型 / 改 props / exports 调整）必须升 minor / major，不得以 patch 悄悄发布。

## [未发布]

### AI 规则入口自动同步（Fix · 根治「安装后 AI 不守规则 / 自定义主题变量」）

- **根因**：包内 `AGENTS.md` 位于 `node_modules` 两跳之外，各 AI 工具自动加载的是自己的规则入口
  （Cursor 读 `.cursor/rules/`、Claude Code 读 `CLAUDE.md`、Copilot 读 `.github/copilot-instructions.md`），
  不会主动追读业务仓 AGENTS.md 指针 → 规则链路断裂，AI 手绘组件 / 自定义主题变量。
- **薄桩升级为自足硬规则**：业务仓 `AGENTS.md` 的 SENRO-KIT 小节内联「硬规则摘要」
  （组件选用铁律 / Token 铁律（禁自定义主题变量）/ 业务注入铁律 / 技术栈约定 / 加载调度），
  不再是纯指针——AI 只读到业务仓根即可拿到铁律；
- **多工具规则入口同步**：新增 `bin/lib/rules-sync.mjs`——init / postinstall 时幂等写入
  `.cursor/rules/senro-kit.mdc`（alwaysApply 全托管）、`CLAUDE.md` / `.github/copilot-instructions.md`
  （文末标记小节），已有内容只追加 / 重刷标记段绝不覆盖；硬规则摘要共用一份文本资产
  （`constants.mjs` `HARD_RULES_MD`），改文案只动一处；
- **doctor 增规则入口校验**：Cursor / CLAUDE.md / copilot-instructions.md 缺失或无标记段 → 报问题并指引重跑 init。

### init 自动宿主垫片（Fix · 根治新建仓 `Failed to resolve import "~/*"`）

- **init 自动垫片**：新增 `bin/lib/shim.mjs`——init 时扫描包内组件全部 `~/xxx` 导入
  （权威清单 5 条：`~/api/aiClient`、`~/composables/useLocalApiKey`、`~/config/offlineModels`、
  `~/config/pendingSignals`、`~/config/vendors`，随组件演进自动更新，不硬编码），
  自动写入 vite.config / nuxt.config 的 `SENRO-KIT:SHIM` 标记段（幂等可重跑；锚点不安全时
  降级手动指引，绝不强插）；全新 Vue 仓无构建配置时创建含垫片的标准 vite.config.ts；
  已接入旧仓重跑 `npx agent-coding-kit init` 即可补齐；
- **doctor 增垫片校验**：UI 已接入但构建配置缺 `SENRO-KIT:SHIM` 标记段 → doctor 报问题；
- **文档权威清单**：README / AGENTS.md 薄桩文案将「`~/config/vendors` 等 `~/*` 路径」的
  含糊表述替换为逐条清单，并明确 **alias 必须指向真实磁盘路径**
  `node_modules/agent-coding-kit/apps/src/shims-host/<末段>`，exports 别名路径
  `agent-coding-kit/shims-host/*` 经 Vite alias 替换后因无扩展名解析失败、不可用。

## [0.0.2] - 2026-12-23

### 制品形态（Breaking · 消费端默认改走 dist）

- **coding-ui 预构建 dist**：`vite.lib.config.ts`（lib mode · ESM · 逐文件入口）产出 `dist/**` 与
  `coding-ui/` 目录 1:1 镜像（`.ts→.js`、`.vue→.vue.js`），`package.json exports` 全量切换——
  默认条件走 dist，`development` 条件保留源码直出（workspace 链接共研 HMR）；
- **聚合样式入口** `agent-coding-kit/styles`：ui-variables 五件套 + 全部组件样式编译为单 CSS，
  消费端引一条即可（dist 形态下 JS 不再内联样式导入）；
- **类型声明随包分发**：`vue-tsc --project tsconfig.lib.json` 产出 `dist/types/coding-ui/**`，
  `exports.types` 条件接入；`Window.desktop` 桥接口声明收编进 `coding-ui/env.d.ts`（包内自带）；
- **宿主垫片随包发布**：新增 `./shims-host/*` 导出（`apps/src/shims-host` 兜底桩），
  宿主 vite alias `~/*` 一行指向包内桩即可完成 LargeModel 族接入。

### 外观业务抗双实例加固（Fix · 根治主题持久化分裂）

- `appearance.ts` / `useAppearance.ts` / `switchAppearance.ts` 的模块级单例
  （存储键配置、mode/appearance 响应态、监听清单、动效互斥标记）全部迁移至
  `globalThis` 注册表（`Symbol.for('senro.coding-ui.appearance.*')`）——
  打包器把模块复制成多份（Vite 预打包裸入口 + 子路径源码直出等场景）时，
  多份副本仍共享同一状态与配置，主题持久化恢复全路由一致，
  **宿主无需再配置 `optimizeDeps.exclude`**；
- `Others/index.ts` 与 `Others/Appearances/index.ts` 补导出 `getAppearanceStorageKey`。

### 工程与发布（CI · 阶段二闸门）

- **发布前质量闸门**：CNB 流水线三条发布链路（tag / 网页单发 / 网页双发）统一前置
  `typecheck → vitest → build:package → smoke`，任一失败阻断发布；
- **宿主消费冒烟** `pnpm smoke`（tests/smoke/consumer-smoke.mjs）：npm pack → 临时宿主工程
  file: 安装 → vite build 最小消费工程 → 断言 dist 产物齐全 / 子路径解析 / 外观注册表跨路径共享；
- AGENTS.md SENRO-KIT 接入小节与 README 接入说明更新至 dist 消费语义。

## [0.0.1] - 2026-12（初始版本）

- 三件套资产：`AGENTS.md`（场景 → 最小加载矩阵）+ `coding-rules`（编码规则与 ui-variables Token 底座）+
  `coding-ui`（Seed* 组件库，源码形态发布）；
- CNB 制品库 + npmjs 官方源双发布流水线（tag 推送 / 网页手动双发 / npmjs 补发按钮）；
- `bin/agent-coding-kit.mjs` init / doctor 接入工具与 postinstall 自动接入。
