/**
 * 业务说明：HistoryRecords 历史记录卡片 · 数据类型
 */

/** 历史记录单项 */
export interface HistoryRecordItem {
  /** 唯一键 */
  id: string
  /** 标题（超长省略号截断） */
  title: string
  /** 时间行文案（如「2026-12-22 18:32」；缺省不渲染） */
  time?: string
  /** 置顶（卡片标题前图钉角标；菜单项随之切换「取消置顶」） */
  pinned?: boolean
}
