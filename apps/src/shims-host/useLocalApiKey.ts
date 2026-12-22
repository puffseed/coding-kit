/**
 * 业务说明：宿主能力垫片（预览应用专用）
 * - coding-ui LargeModel 族按宿主仓（Nuxt）约定引用 `~` 别名的可选宿主能力；
 *   预览应用无该宿主上下文，此处提供空实现兜底，使「视觉组件」预览可全量注册，
 *   LargeModel 组件仅在被访问的预览页渲染时才会触达这些桩
 * - ⚠️ 返回字段须与消费方解构对齐（PromptBar: items/activeId/select；
 *   ModelManager: items/activeId/add/update/remove/clearAll/maskedKey）——
 *   历史垫片字段名错位导致 `items.value` 读取 undefined 报错（2026-12-22 修复）
 */

import { ref } from 'vue'

/** 密钥条目（演示空集；字段为消费方实际读取的最小集） */
export interface ShimLocalApiKey {
  id: string
  vendorId: string
  model: string
  baseUrl: string
  apiKey: string
}

/** 供应商标签（空集：模型徽章下拉为空，不影响组件结构预览） */
export const AI_VENDORS: unknown[] = []

export function findVendor(): undefined {
  return undefined
}

/** 跨组件活跃模型信号（预览无消费方，空实现） */
export const AI_ACTIVE_CHANGED_EVENT = 'ai-active-changed'

export function setActiveOfflineModel(): void {
  /* 预览无离线模型面板，空实现 */
}

/* 模块级单例（组件按共享状态消费；空数据 + 无操作） */
const items = ref<ShimLocalApiKey[]>([])
const activeId = ref('')

/** 脱敏展示（演示原样返回空串） */
function maskedKey(raw: string): string {
  return raw || ''
}

export function useLocalApiKey(): {
  items: typeof items
  activeId: typeof activeId
  select: (id: string) => void
  add: (key: Omit<ShimLocalApiKey, 'id'>) => void
  update: (id: string, key: Partial<ShimLocalApiKey>) => void
  remove: (id: string) => void
  clearAll: () => void
  maskedKey: (raw: string) => string
} {
  return {
    items,
    activeId,
    select: () => {},
    add: () => {},
    update: () => {},
    remove: () => {},
    clearAll: () => {},
    maskedKey,
  }
}
