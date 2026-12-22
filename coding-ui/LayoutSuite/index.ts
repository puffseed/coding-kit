/**
 * 业务说明：LayoutSuite 分类桶导出（布局套件：页头 / 页脚 / 侧边栏）
 * 用法：import { SeedPageHeader } from 'coding-kit/coding-ui/LayoutSuite'
 * 全量插件接入仍走根入口 coding-kit/coding-ui（app.use）
 */
export { default as SeedPageHeader } from './PageHeader/index.vue'
export { default as SeedPageFooter } from './PageFooter/index.vue'
export { default as SeedSidebar } from './Sidebar/index.vue'
export type { PageFooterBeianItem } from './PageFooter/index.vue'
export type { SidebarActionItem } from './Sidebar/index.vue'
export type { HistoryRecordItem } from '../LargeModel/HistoryRecords/types'
