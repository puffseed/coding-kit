/** 宿主垫片（见 useLocalApiKey.ts 说明）：供应商标签空集 */
export interface ShimAiVendor {
  id: string
  name: string
  baseUrl: string
  defaultModel: string
  recommend?: boolean
}

/** 服务商清单（空集：模型管理新增表单无预设厂商，不影响组件结构预览） */
export const AI_VENDORS: ShimAiVendor[] = []

export function findVendor(id?: string): ShimAiVendor | undefined {
  return AI_VENDORS.find((vendor) => vendor.id === id)
}
