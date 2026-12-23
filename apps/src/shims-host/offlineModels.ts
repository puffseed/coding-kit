/**
 * 业务说明：宿主能力垫片（预览应用专用）
 * - coding-ui LargeModel 族按宿主仓（Nuxt）约定引用 `~` 别名的可选宿主能力；
 *   预览应用无该宿主上下文，此处提供空实现兜底
 */

/** 离线模型条目（消费方仅读取 id；演示空集） */
export interface ShimOfflineModel {
  id: string
}

/** 离线模型清单（空集：模型徽章下拉为空，不影响组件结构预览） */
export const OFFLINE_MODELS: ShimOfflineModel[] = []

export function getActiveOfflineModelId(): string {
  return ''
}

export function isLocalModelActive(): boolean {
  return false
}

/** 读取本机模型路径（演示空实现；签名对齐消费方 readOfflineModelPath(id)） */
export function readOfflineModelPath(_id: string): string {
  return ''
}

/** 激活本机模型（演示空实现；签名对齐消费方 setActiveOfflineModel(id)） */
export function setActiveOfflineModel(_id: string): void {}
