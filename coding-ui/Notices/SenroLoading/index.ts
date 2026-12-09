/**
 * SenroLoading 组件目录出口（与 Appearances 同构）
 * - 默认导出：加载组件
 * - 具名导出：站名勾勒时效纯函数（业务收层可复用，勿深路径旁挂旧文件）
 */
export { default } from './SenroLoading.vue'
export {
  resolveSenroLoadingTiming,
  SENRO_LOADING_DRAW_DELAY_MS,
  SENRO_LOADING_TARGET_MS,
} from './senroLoadingTiming'
export type { SenroLoadingTiming } from './senroLoadingTiming'
