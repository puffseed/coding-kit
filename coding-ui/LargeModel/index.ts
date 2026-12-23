/**
 * 业务说明：LargeModel 分类桶导出（element-plus 风格按需引入）
 * 用法：import { SeedAnswerLoading } from 'agent-coding-kit/coding-ui/LargeModel'
 * 全量插件接入仍走根入口 agent-coding-kit/coding-ui（app.use）
 */
export { default as SeedAnswerLoading } from './AnswerLoading/index.vue'
export { default as SeedHistoryRecords } from './HistoryRecords/index.vue'
export { default as SeedLikeUnlike } from './LikeUnlike/index.vue'
export { default as SeedPromptBar } from './PromptBar/index.vue'
export { default as SeedModelManager } from './ModelManager/index.vue'
export type { HistoryRecordItem } from './HistoryRecords/types'
