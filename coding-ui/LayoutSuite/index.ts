/**
 * 业务说明：LayoutSuite 分类桶导出（布局套件：页头 / 页脚 / 侧边栏）
 * 用法：import { SeedPageHeader } from 'agent-coding-kit/coding-ui/LayoutSuite'
 * 全量插件接入仍走根入口 agent-coding-kit/coding-ui（app.use）
 */
export { default as SeedPageHeader } from './PageHeader/index.vue'
export { default as SeedPageFooter } from './PageFooter/index.vue'
export { default as SeedSidebar } from './Sidebar/index.vue'
export { default as SeedSettingsShell } from './SettingsShell/index.vue'
export type { SettingsShellPane } from './SettingsShell/types'
export type { PageFooterBeianItem } from './PageFooter/index.vue'
export type { SidebarActionItem, AdminSidebarNode } from './Sidebar/index.vue'
export type { HistoryRecordItem } from '../LargeModel/HistoryRecords/types'
