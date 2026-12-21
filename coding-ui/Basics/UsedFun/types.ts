/** 业务类型：筛选 / 关闭 / 复制 / 帮助 / 刷新 / 删除 */
export type UsedFunType = 'filter' | 'close' | 'copy' | 'help' | 'refresh' | 'delete'

/** 尺寸：default 30×30 / small 24×24 */
export type UsedFunSize = 'default' | 'small'

/** 筛选项（type=filter） */
export interface UsedFunOption {
  /** 选项值（空串表示「全部 / 不限」） */
  value: string
  /** 展示文案 */
  label: string
}
