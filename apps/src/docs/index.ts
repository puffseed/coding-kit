/**
 * 业务说明：帮助文档注册表（唯一事实源；镜像 LocalOrator src/docs/index.ts）
 * - 文档正文维护在本目录 <分类>/ 下，经 ?raw 静态导入（vite 构建期打包）
 * - 侧栏 Tabs 分「使用指南 / 开发指南」两大区；侧栏按 mode 过滤分类
 * - 「开发规则」由 codingAssets.ts 扫描 coding-rules 仓库资产
 * - 「视觉组件」挂载 ComponentPreview（coding-ui 全量组件实装预览）
 */
import guideOverview from './guide/overview.md?raw'
import guideQuickStart from './guide/quick-start.md?raw'
import developerInstall from './developer/install.md?raw'
import { buildCodingRulesCategory } from './codingAssets'
import { componentSections } from './componentSections'
import type { HelpCategory, HelpDocMeta, HelpDocMode } from './types'

/** 分类概览正文：标题 + 简介 + 该分类下组件目录（分节链接直达预览，目录随预览源自动同步） */
function componentOverviewContent(categoryKey: string, title: string, intro: string): string {
  const sections = componentSections(`components/${categoryKey}`)
  const rows = sections
    .map((section) => `| [${section.title}](/component/${categoryKey}/${section.id}) | ${section.title} 分节示例（示例预览 / 参数说明 / 事件表） |`)
    .join('\n')
  return [
    `# ${title}`,
    '',
    intro,
    '',
    '## 组件目录',
    '',
    sections.length ? `| 组件分节 | 说明 |\n|------|------|\n${rows}` : '该分类暂无组件分节。',
  ].join('\n')
}

export type { HelpCategory, HelpDocGroup, HelpDocMeta, HelpDocMode } from './types'

/** 帮助文档分类清单（展示顺序；单一大区，全量展示） */
export const HELP_CATEGORIES: HelpCategory[] = [
  {
    key: 'developer',
    label: '🛠️ 开发指南',
    mode: 'dev',
    docs: [
      {
        key: 'developer/overview',
        title: '📌 中心简介',
        content: guideOverview,
        summary: 'agent-coding-kit 定位、2+1 资产构成与组件迭代工作流',
      },
      {
        key: 'developer/quick-start',
        title: '🚀 快速上手',
        content: guideQuickStart,
        summary: '启动文档预览、页面布局与外观主题验收',
      },
      {
        key: 'developer/install',
        title: '📥 安装',
        content: developerInstall,
        summary: '一条命令安装 coding-kit 制品、自动生成 AI 规则薄桩与 UI / AI 接入',
      },
    ],
  },
]

/* 开发规则（扫描 coding-rules 资产） */
HELP_CATEGORIES.push(buildCodingRulesCategory())

/** 视觉组件 md 概览与分类索引（非 overview 键由 ComponentPreview 实装渲染） */
const COMPONENT_DOCS: HelpDocMeta[] = [
  {
    key: 'components/overview',
    title: '📌 概览',
    content: [
      '# 视觉组件',
      '',
      'coding-ui 可复用 Vue 组件库预览入口。按分类浏览类型示例，便于开发对照效果；**不写入业务逻辑**。',
      '',
      '## 分类索引',
      '',
      '| 分类 | 说明 |',
      '|------|------|',
      '| [过渡动画](?doc=components/animation) | BlurWipe |',
      '| [基础元素](?doc=components/basics) | Button / Link / SectionTitle / Grid / 图标原子 / ClickPop 等 |',
      '| [概念元素](?doc=components/conceptual-ele) | Robot / Time / Background |',
      '| [数据展示](?doc=components/datas) | Tag / Badge / Avatar / Tree / Table / Cards / Pagination / Skeleton / AudioPlayer 等 |',
      '| [文件预览](?doc=components/file-preview) | FilePre 家族（PDF / Office / 媒体等） |',
      '| [表单录入](?doc=components/forms) | Input / Textarea / Search / Select / Slider / Counter / Datetime / ColorPicker / Upload / Form 等 |',
      '| [模型套件](?doc=components/large-model) | AnswerLoading / LikeUnlike / HistoryRecords / PromptBar / ModelManager |',
      '| [布局套件](?doc=components/layoutsuite) | PageHeader / PageFooter / Sidebar |',
      '| [导航](?doc=components/navigations) | Tabs / Steps / Breadcrumb / Tabbar / Dropdown / NavMenu 等 |',
      '| [反馈提示](?doc=components/notices) | Tooltip / Message / ConfirmBox / Loading / Toast 等 |',
      '| [组合交互](?doc=components/others) | Divider / Dialog / Drawer / Timeline / Calendar / ZoomSlider 等 |',
      '',
      '## 使用约定',
      '',
      '- 模板内直接写全局名（如 `<SeedButton>`），类型从组件文件 `export type` 引用',
      '- 尺寸三档统一：`large` 36px / `default` 30px / `small` 24px',
      '- 样式只引用 `coding-rules/ui-variables` Token，禁止硬编码色板',
    ].join('\n'),
    summary: 'coding-ui 视觉组件说明与分类索引',
    format: 'md',
  },
  {
    key: 'components/animation',
    title: '🎞️ 过渡动画',
    content: componentOverviewContent('animation', '过渡动画', 'coding-ui 过渡动画组件预览。'),
    summary: 'BlurWipe 等过渡动画',
  },
  {
    key: 'components/basics',
    title: '🧱 基础元素',
    content: componentOverviewContent('basics', '基础元素', 'coding-ui 基础元素预览。'),
    summary: 'Button / Link / SectionTitle / Grid / 图标原子 / ClickPop 等',
  },
  {
    key: 'components/conceptual-ele',
    title: '🎪 概念元素',
    content: componentOverviewContent('conceptual-ele', '概念元素', 'coding-ui 概念元素预览：Robot（机器人 IP）、Time（时间云卡）、Background（背景纹）。'),
    summary: 'Robot / Time / Background 等概念装饰',
  },
  {
    key: 'components/datas',
    title: '📊 数据展示',
    content: componentOverviewContent('datas', '数据展示', 'coding-ui 数据展示组件预览。'),
    summary:
      'Tag / Badge / Banner / ColorCard / Terminal / Avatar / ProgressBar / Statistic / Empty / CornerMark / Tree / Cards / Table / Pagination / Skeleton / AudioPlayer / LazyLoad / CodeBlock / Marquee / LayoutSwitch / DragSort / ActionBar 等',
  },
  {
    key: 'components/file-preview',
    title: '📄 文件预览',
    content: componentOverviewContent('file-preview', '文件预览', 'coding-ui 文件预览组件说明。'),
    summary: 'PDF / Office / 媒体预览入口',
  },
  {
    key: 'components/forms',
    title: '🖊️ 表单录入',
    content: componentOverviewContent('forms', '表单录入', 'coding-ui 表单组件预览。'),
    summary:
      'Input / Textarea / Search / Select / Slider / Switch / Checkbox / Radio / Counter / Datetime / ColorPicker / Upload / Rate / Transfer / Form 等',
  },
  {
    key: 'components/large-model',
    title: '🤖 模型套件',
    content: componentOverviewContent('large-model', '模型套件', 'coding-ui 大模型组件预览（宿主能力经 shims-host 垫片）。'),
    summary: 'AnswerLoading / LikeUnlike / HistoryRecords / PromptBar / ModelManager',
  },
  {
    key: 'components/layoutsuite',
    title: '🧱 布局套件',
    content: componentOverviewContent('layoutsuite', '布局套件', 'coding-ui 布局套件组件预览：页头 / 页脚 / 侧边栏等开箱即用的页面骨架组合。'),
    summary: 'PageHeader / PageFooter / Sidebar',
  },
  {
    key: 'components/navigations',
    title: '🧭 导航',
    content: componentOverviewContent('navigations', '导航', 'coding-ui 导航组件预览。'),
    summary: 'Tabs / Steps / Breadcrumb / Dropdown / Tabbar / SidebarMenu · NavMenu',
  },
  {
    key: 'components/notices',
    title: '💬 反馈提示',
    content: componentOverviewContent('notices', '反馈提示', 'coding-ui 反馈组件预览。'),
    summary: 'Tooltip / Message / ConfirmBox / Toast / Loading 等',
  },
  {
    key: 'components/others',
    title: '🧲 组合交互',
    content: componentOverviewContent('others', '组合交互', 'coding-ui 组合交互组件预览。'),
    summary:
      'Divider / Dialog / Drawer / Timeline / Calendar / Image / BackToTop / DeleteConfirm / VisitNotice / CoverCurtain / Captcha / QrOverlay / SkillItem / Keyboard / SiteIntro / Clock / Appearances 等',
  },
]

HELP_CATEGORIES.push({
  key: 'components',
  label: '🧩 视觉组件',
  mode: 'dev',
  badge: '速查',
  docs: COMPONENT_DOCS,
})

/** 全部文档平铺索引（key → meta），供 ?doc= 直达解析 */
export const HELP_DOC_INDEX: ReadonlyMap<string, HelpDocMeta> = new Map(
  HELP_CATEGORIES.flatMap((category) => category.docs.map((doc) => [doc.key, doc] as const)),
)

/** 默认文档 */
export const DEFAULT_HELP_DOC_KEY = 'developer/overview'

/** 开发指南大区默认文档 */
export const DEFAULT_DEV_DOC_KEY = 'developer/install'

/** 按文档键推断所属大区 */
export function resolveHelpMode(docKey: string): HelpDocMode {
  const category = HELP_CATEGORIES.find((item) => item.docs.some((doc) => doc.key === docKey))
  return category?.mode === 'dev' ? 'dev' : 'help'
}

/** 指定大区下的分类列表 */
export function categoriesForMode(mode: HelpDocMode): HelpCategory[] {
  return HELP_CATEGORIES.filter((item) => (item.mode || 'help') === mode)
}

/** 大区默认文档键 */
export function defaultDocKeyForMode(mode: HelpDocMode): string {
  return mode === 'dev' ? DEFAULT_DEV_DOC_KEY : DEFAULT_HELP_DOC_KEY
}
