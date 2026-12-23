/**
 * 业务说明：Notices 分类桶导出（element-plus 风格按需引入）
 * 用法：import { SeedConfirmBox } from 'agent-coding-kit/coding-ui/Notices'
 * 全量插件接入仍走根入口 agent-coding-kit/coding-ui（app.use）
 */
export { default as SeedConfirmBox } from './ConfirmBox/index.vue'
export { default as SeedDeviceHint } from './DeviceHint/index.vue'
export { default as SeedLoading } from './Loading/Loading.vue'
export { default as SeedMessage } from './Message/index.vue'
export { default as SeedToast } from './Toast/index.vue'
export { default as SeedTooltip } from './Tooltip/index.vue'
export { useToast } from './Toast/index.vue'
export type { ToastPosition } from './Toast/index.vue'
export { resolveLoadingTiming, LOADING_DRAW_DELAY_MS, LOADING_TARGET_MS } from './Loading'
export type { LoadingTiming } from './Loading'
