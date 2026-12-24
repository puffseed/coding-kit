/**
 * 业务说明：CLI 文本与常量资产（纯文本，改文案只动本文件）
 * - 包名 / 制品库地址 / 三组标记常量（AGENTS.md 薄桩段、UI 接入段）
 * - AGENTS.md 薄桩小节模板、.npmrc 凭据模板、手动接入指引、方式 B 参考模板
 */
export const PKG_NAME = 'agent-coding-kit'
export const REGISTRY = 'https://npm.cnb.cool/puffseed/agent-coding-kit/-/packages/'
export const MARK_BEGIN = '<!-- SENRO-KIT:BEGIN（agent-coding-kit 自动接入小节；请勿手改，升级包后重跑 npx agent-coding-kit init --force 刷新本节） -->'
export const MARK_END = '<!-- SENRO-KIT:END -->'
export const UI_MARK_BEGIN = '// SENRO-KIT:UI:BEGIN（agent-coding-kit 自动接入段，请勿手改；重跑 npx agent-coding-kit init 刷新）'
export const UI_MARK_END = '// SENRO-KIT:UI:END'

export const STUB_SECTION = `${MARK_BEGIN}
# 🧩 AI 编码规则入口（coding-kit）

本仓编码规则唯一入口：\`node_modules/${PKG_NAME}/AGENTS.md\`。
- AI 工具先读本节，再按包内 AGENTS.md 的「场景 → 最小加载矩阵」加载规范；
- 包内 AGENTS.md 中的相对链接（\`./coding-rules/...\`、\`coding-ui/...\`）一律解析到
  \`node_modules/${PKG_NAME}/\` 包内同名路径；
- 版本随 npm 包升级（\`npm up ${PKG_NAME}\`），业务仓不镜像资产正文。

**运行时消费（v0.0.2+ 默认 dist 制品）**：
- \`import codingUI from '${PKG_NAME}'\` 走预构建 dist（ESM），样式引
  \`${PKG_NAME}/styles\`（聚合 CSS，含 ui-variables 五件套 + 组件样式）；
- LargeModel 族宿主能力垫片：vite \`resolve.alias\` 将 \`~/config/vendors\` 等
  \`~/*\` 路径指向宿主实现，或指向包内兜底桩 \`${PKG_NAME}/shims-host/*\`；
- 外观主题存储键：\`app.use(codingUI, { appearanceStorageKey: 'senro:<project>:appearance-mode' })\`
  （v0.0.2+ 外观单例挂 globalThis 注册表，对打包器模块复制免疫，无需 optimizeDeps.exclude）；
- workspace 链接共研开发时 \`resolve.conditions\` 加 \`'development'\` 走源码直出（HMR）。
${MARK_END}`

export const STUB_TEMPLATE = `${STUB_SECTION}
`

export const NPMRC_HINT = [
  `# ${PKG_NAME} 制品库（本地调试凭据；本文件请勿入库，访问令牌见 CNB 控制台）`,
  `# 安装：npm i ${PKG_NAME} --registry=${REGISTRY}`,
  `${REGISTRY}:_authToken=<访问令牌>`,
].join('\n')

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
