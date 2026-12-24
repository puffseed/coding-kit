/**
 * 业务说明：CLI 文本与常量资产（纯文本，改文案只动本文件）
 * - 包名 / 制品库地址 / 三组标记常量（AGENTS.md 薄桩段、UI 接入段）
 * - AGENTS.md 薄桩小节模板、手动接入指引、方式 B 参考模板
 */
export const PKG_NAME = 'agent-coding-kit'
export const MARK_BEGIN = '<!-- SENRO-KIT:BEGIN（agent-coding-kit 自动接入小节；请勿手改，升级包后重跑 npx agent-coding-kit init --force 刷新本节） -->'
export const MARK_END = '<!-- SENRO-KIT:END -->'
export const UI_MARK_BEGIN = '// SENRO-KIT:UI:BEGIN（agent-coding-kit 自动接入段，请勿手改；重跑 npx agent-coding-kit init 刷新）'
export const UI_MARK_END = '// SENRO-KIT:UI:END'

/**
 * 硬规则摘要（自足呈现 · 各 AI 规则入口共用正文）
 * 设计动机：包内 AGENTS.md 位于 node_modules 两跳之外，AI 工具通常不会主动追进去读——
 * 因此各规则入口（业务仓 AGENTS.md / .cursor/rules/*.mdc / CLAUDE.md / copilot-instructions.md）
 * 必须内联本摘要，让 AI 首回合编码前就拿到铁律；细节再按需读包内 AGENTS.md 场景表。
 */
export const HARD_RULES_MD = (pkgName) => `## 🔒 agent-coding-kit 编码硬规则（每回合编码前必守）

本仓已安装 \`node_modules/${pkgName}/\`（senro 编码套件：AGENTS.md + coding-rules + coding-ui）。
**唯一权威入口 = \`node_modules/${pkgName}/AGENTS.md\`**（含「场景 → 最小加载矩阵」，按场景按需加载规范文件，禁止通读全库）。

1. **组件选用铁律**：标签 / 徽章 / 按钮 / 输入框 / 弹窗 / 表格等常见 UI 元素，**必须先查 \`node_modules/${pkgName}/coding-ui/README.md\` 速查表选用现成组件**（Seed* 组件已含规范内边距 / 语义色 / 尺寸档），严禁手绘 span + 业务样式重复造轮子；组件能力不足先查 \`coding-ui/COMPONENTS.md\`。
2. **样式 Token 铁律**：颜色 / 字号 / 间距 / 圆角 / 动效一律使用 ui-variables Token \`var(--*)\`；**禁止硬编码色值、禁止自定义主题变量、禁止档位外裸写 px**——深浅色适配由 Token 层自动完成。
3. **业务注入铁律**：品牌 / 文案 / 路由 / 存储键等业务信息一律经 props / configure 注入，不改组件内默认业务；**禁止手改 \`node_modules/${pkgName}/\` 包内任何文件**，需求回源仓提出、随包升级下发。
4. **技术栈约定**：\`<script setup lang="ts">\` + \`<style lang="scss" scoped">\`；\`--fs-*\` 必配 \`--lh-*\`；Dialog 正文由业务容器自带四边 padding（底部至少 \`var(--size-16)\` 级间距）；注释默认不写。
5. **加载调度**：先在包内 AGENTS.md 场景表定位本任务（Vue3 → \`code-rules/Vue3.md\`；Nuxt → \`code-rules/Nuxt.md\`；页面 UI → \`coding-ui/README.md\` + \`code-rules/Components.md\`；CloudBase → \`cloudbase/\`…），只打开命中文件。`

/** Cursor .mdc 全托管文件正文（frontmatter 由 rules-sync 层拼接） */
export const CURSOR_RULE_BODY = (pkgName) => `${HARD_RULES_MD(pkgName)}`

export const STUB_SECTION = `${MARK_BEGIN}
# 🧩 AI 编码规则入口（coding-kit）

本仓编码规则唯一入口：\`node_modules/${PKG_NAME}/AGENTS.md\`。
- AI 工具先读本节，再按包内 AGENTS.md 的「场景 → 最小加载矩阵」加载规范；
- 包内 AGENTS.md 中的相对链接（\`./coding-rules/...\`、\`coding-ui/...\`）一律解析到
  \`node_modules/${PKG_NAME}/\` 包内同名路径；
- 版本随 npm 包升级（\`npm up ${PKG_NAME}\`），业务仓不镜像资产正文。

${HARD_RULES_MD(PKG_NAME)}

**运行时消费（v0.0.2+ 默认 dist 制品）**：
- \`import codingUI from '${PKG_NAME}'\` 走预构建 dist（ESM），样式引
  \`${PKG_NAME}/styles\`（聚合 CSS，含 ui-variables 五件套 + 组件样式）；
- LargeModel 族宿主能力垫片：组件内引用宿主实现路径 \`~/*\`（权威清单共 5 条：
  \`~/api/aiClient\`、\`~/composables/useLocalApiKey\`、\`~/config/offlineModels\`、
  \`~/config/pendingSignals\`、\`~/config/vendors\`）。init 时自动扫描包内导入并写入
  vite/nuxt 配置的 \`SENRO-KIT:SHIM\` 标记段；手动配置时 alias 一律指向真实磁盘路径
  \`node_modules/${PKG_NAME}/apps/src/shims-host/<末段>\`——**不可**用 exports 别名路径
  \`${PKG_NAME}/shims-host/*\`（Vite alias 替换后无扩展名解析失败）。
- 外观主题存储键：\`app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })\`
  （v0.0.2+ 外观单例挂 globalThis 注册表，对打包器模块复制免疫，无需 optimizeDeps.exclude）；
- workspace 链接共研开发时 \`resolve.conditions\` 加 \`'development'\` 走源码直出（HMR）。
${MARK_END}`

export const STUB_TEMPLATE = `${STUB_SECTION}
`

export const MANUAL_GUIDE_A = [
  '  —— 手动接入指引（方式 A · 全量根入口）——',
  `  import codingUI from '${PKG_NAME}/coding-ui'`,
  `  import '${PKG_NAME}/styles'`,
  `  app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })  // createApp 之后、mount 之前`,
].join('\n')

/** 方式 B 参考模板（storageKey 由调用方经 detect.storageKeyFor 传入，避免常量层反向依赖 detect） */
export const MODE_B_EXAMPLE = (pkgName, storageKey) => `/**
 * SENRO-KIT · 方式 B · 按需组合根（参考模板，.example 后缀不参与构建）
 *
 * 使用步骤：
 * 1. 将本文件重命名/复制为业务实际接入文件（如 src/plugins/coding-ui.ts 或入口 import 处）；
 * 2. 只 import 实际用到的组件（分类桶导出，Seed* 具名导出）；
 * 3. 手动编排外观初始化（configureAppearance / useAppearance）；
 * 4. 五件套 Token CSS 需自行引入（全量插件接入才自动包含）。
 *
 * 组件分类清单：Animation / Basics / ConceptualEle / Datas / FilePreview / Forms /
 *               LargeModel / LayoutSuite / Navigations / Notices / Others
 */

// —— 分类桶按需引入（示例，按实际需要增删）——
// import { SeedButton, SeedSectionTitle } from '${pkgName}/coding-ui/Basics'
// import { SeedTag, SeedTable, SeedCards } from '${pkgName}/coding-ui/Datas'
// import { SeedDialog, configureAppearance, useAppearance } from '${pkgName}/coding-ui/Others'
// import { useToast } from '${pkgName}/coding-ui/Notices'

// —— 五件套 Token CSS（手动引入；Nuxt 项目加入 nuxt.config 的 css 数组）——
// import '${pkgName}/coding-rules/ui-variables/ThemeVariable.css'
// import '${pkgName}/coding-rules/ui-variables/AppearanceVariable.css'
// import '${pkgName}/coding-rules/ui-variables/SystemVariable.css'
// import '${pkgName}/coding-rules/ui-variables/ProjectReset.css'
// import '${pkgName}/coding-rules/ui-variables/Animation.css'

// —— 外观初始化编排（示例）——
// configureAppearance({ storageKey: '${storageKey}' })

// —— Vue 应用注册（示例）——
// app.use(...) // 按需逐个注册，或经分类桶循环注册
`
