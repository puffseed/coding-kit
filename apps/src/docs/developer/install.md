# 📥 安装

`agent-coding-kit` 以**单包整仓 npm 制品**分发到 CNB npm 制品库：一个包携带 `AGENTS.md`（AI 编码入口）+ `coding-rules`（规则与 Token）+ `coding-ui`（Vue 3 组件库，源码形态）。

## 📦 安装制品（一条命令，装完即用）

```bash
npm i agent-coding-kit --registry=https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/
```

> ✅ **安装即接入**：包的 `postinstall` 钩子自动完成 AI 规则入口接入——业务仓根**无 `AGENTS.md`** 时生成薄桩；**已有开发者的 `AGENTS.md`** 时在文末追加 `SENRO-KIT:BEGIN/END` 标记小节，**绝不覆盖原有正文**（另生成 `.npmrc` 凭据模板，已存在则跳过）——无需再手动执行 init。
>
> 🔒 **锁定版本**：安装后 `package.json` 默认记录 `^0.x.y` 范围，`npm up` 类操作可能带入非兼容性更新。建议以精确版本锁定（二选一）：
>
> ```bash
> # 安装时直接精确锁定
> npm i agents-agent-coding-kit@0.1.0 --save-exact --registry=https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/
> # 或对已安装依赖收紧为精确版本（package.json 中去掉 ^ 前缀）
> npm pkg set dependencies.agent-coding-kit=0.1.0
> ```
>
> 配合仓库提交的 `package-lock.json`，`npm ci` 可复现完全一致的依赖树。升级由业务侧主动发起：核对 [CHANGELOG / 发版口径](#⬆️-升级) 后再改精确版本号执行安装。

非作用域包名无法按 scope 固定 registry：安装命令带 `--registry=...` 即可；本地调试可在业务仓根 `.npmrc` 写 authToken（令牌勿入库）：

```ini
//npm.cnb.cool/puffseed/ai-coding-kit/-/packages/:_authToken=<访问令牌>
```

## 🧩 前置依赖（peer）

| 依赖 | 说明 |
|---|---|
| `vue` | 3.x（peer 依赖，业务仓自备） |
| `sass` | 编译 `coding-ui` 的 `.scss`；**必须 1.x**（2.x 已移除 Vite 5 依赖的 legacy render API） |
| `@vitejs/plugin-vue` | 消费方构建器编译 `.vue` 源码组件 |

## 🤖 AI 规则入口（薄桩）

安装时 `postinstall` 已自动接入；升级后需重刷小节或薄桩被误删时手动执行：

```bash
npx agent-coding-kit init      # AGENTS.md 已含接入小节则跳过；--force 仅重刷 SENRO-KIT 小节，不动其余正文
npx agent-coding-kit doctor    # 校验：包安装 / 接入小节 / peer 依赖 / exports 可解析
```

- 薄桩指向包内真入口：`node_modules/agent-coding-kit/AGENTS.md`；
- AI 工具（CodeBuddy / Cursor 等）先读根桩，再按包内「场景 → 最小加载矩阵」加载规范；
- 包内相对链接（`./coding-rules/...`）一律解析到 `node_modules/agent-coding-kit/` 同名路径；
- **请勿手改薄桩与 `node_modules` 内资产**：升级走 `npm up agent-coding-kit`，改动一律回源仓。

## 🧱 UI 接入（Vue 3 + Vite）

**方式 A · 全量根入口**（组件全注册 + 五件套样式 + 外观初始化）：

```ts
import codingUI from 'agent-coding-kit/coding-ui'
app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })
```

**方式 B · 按需组合根**（无 `~` 宿主别名的仓）：

只 import 实际用到的组件 + 五件套 CSS（`coding-rules/ui-variables/`）+ `configureAppearance` / `useAppearance` 手动编排。

## 🟢 Nuxt 接入

> 组件为 `.vue` 源码形态，Nuxt 的 Vite 构建链直接编译（需自备 `sass` 1.x）；以下路径均以包内真实路径解析。

### 1️⃣ 样式五件套

`nuxt.config.ts` 的 `css` 数组引入 ui-variables 五件套（Token 底座，**顺序敏感**）：

```ts
export default defineNuxtConfig({
  css: [
    'agent-coding-kit/coding-rules/ui-variables/ThemeVariable.css',
    'agent-coding-kit/coding-rules/ui-variables/AppearanceVariable.css',
    'agent-coding-kit/coding-rules/ui-variables/SystemVariable.css',
    'agent-coding-kit/coding-rules/ui-variables/ProjectReset.css',
    'agent-coding-kit/coding-rules/ui-variables/Animation.css',
  ],
})
```

### 2️⃣ 组件接入

**方式一 · 自动导入（推荐，Nuxt 原生方式）**：`nuxt.config.ts` 注册包内组件目录（`pathPrefix: false` → 模板内直接用文件名调用，如 `<Button>` / `<SectionTitle>`）：

```ts
export default defineNuxtConfig({
  components: [
    {
      path: '~/node_modules/agents-agent-coding-kit/coding-ui',
      pathPrefix: false,
      extensions: ['.vue'],
    },
  ],
})
```

> ⚠️ **LargeModel 族剔除**：该族组件按宿主 `~` 别名引可选能力，业务仓无该上下文时会在构建期报错——自动导入清单需排除 `coding-ui/LargeModel/`（用 `ignore` 或改走方式二的按需组合根）。

**方式二 · 全量根入口**（`app.use` 一步完成组件注册 + 外观初始化编排）：新建 `plugins/coding-ui.client.ts`：

```ts
import codingUI from 'agent-coding-kit/coding-ui'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })
})
```

> 大模型族在无 `~` 别名的仓走**按需组合根**：只 import 实际用到的组件手动注册（docs-hub 已验证此路径）。

### 3️⃣ 外观初始化（方式一必配）

自动导入不含根入口的 `app.use` 编排，需在**客户端插件**（`plugins/coding-ui.client.ts`）手动初始化外观（切主题走右上角径向放大动效）：

```ts
import { configureAppearance, useAppearance } from 'agent-coding-kit/coding-ui/Others/Appearances'

export default defineNuxtPlugin(() => {
  configureAppearance({ storageKey: 'senro:<project>:appearance-mode' })
  const { initFromStorage } = useAppearance()
  initFromStorage()
})
```

### 4️⃣ SSR 注意事项

- 涉及 `window / document / Teleport` 的交互组件（Dialog / Drawer / Tooltip 浮层 / QrOverlay 等）在 SSR 渲染时如报 `window is not defined`，用 `<ClientOnly>` 包裹调用点；
- 全局监听类组件（ClickPop）建议在 `app.vue` 以 `<ClientOnly>` 挂载；
- 外观初始化插件一律 `.client.ts`（避免服务端读 localStorage）。

### 5️⃣ 常用配套

- **Toast**：根节点挂 `<Toast />`（一次），业务调用 `useToast().notify('文案')`；
- **Browser（另开标签）**：`configureBrowser({ routes })` 注入返回关标签路由，业务 `openBrowser(url)`；
- **类型引用**：`import type { ButtonSize } from 'agent-coding-kit/coding-ui/Basics/Button/index.vue'` 等按需引入。

### 6️⃣ 验收

```bash
pnpm typecheck npx nuxi typecheck && npm run build   # 0 错误 / 构建通过npx nuxi typecheck && npm run build   # 0 错误 / 构建通过 pnpm build   # 0 错误 / 构建通过（源仓包管理器为 pnpm）
```

运行时核对：组件渲染、外观切换（浅色 / 深色 / 特色主题）、Toast 与 Dialog 等交互正常。

### 7️⃣ 自动化测试（源仓）

源仓内置 Vitest + @vue/test-utils 组件测试（`tests/`，jsdom）：制品出口完整性（11 个分类桶 + 根入口全量导出可解析）+ 代表性组件行为用例（Button / Logo / Scrollbar / Checkbox / Badge / ClientDownload / LikeUnlike / HistoryRecords / PageHeader / PageFooter / Sidebar）。源仓执行 `pnpm test`（单次）/ `pnpm test:watch`（监听）即可回归；升级制品前建议先跑一遍确保 0 失败。

## ⬆️ 升级

```bash
npm up agent-coding-kit        # 版本随源仓 tag 语义化升级
npx agent-coding-kit doctor    # 升级后校验薄桩 / peer 依赖 / 可解析性
```

版本口径：`fix → patch`、新组件 / 新规范 → `minor`、目录结构 / props 移除等 → `major`。
