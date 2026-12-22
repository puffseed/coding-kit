/**
 * 业务说明：ClientDownload 客户端下载卡片 · 数据类型
 */

/** 下载卡单项 */
export interface ClientDownloadItem {
  /** 唯一键（与 current 匹配标记「当前系统」） */
  key: string
  /** 平台标题，如「Windows」 */
  title: string
  /** 版本行，如「版本 0.4.14」 */
  version?: string
  /** 系统要求 / 说明行（逐行居中呈现） */
  requirements?: string[]
  /** 主按钮文案；缺省「下载 {title} 版」 */
  buttonLabel?: string
  /** 内置操作系统品牌图标（monochrome，随文字色；#icon 插槽 > icon 图片 > platform > 首字符兜底） */
  platform?: 'windows' | 'mac' | 'linux'
  /** 图标图片地址（svg / png；圆形浅底呈现） */
  icon?: string
  /** 下载直链（点击按钮时经隐藏锚点触发；@download 同步派发由业务接管） */
  href?: string
  /** 禁用按钮 */
  disabled?: boolean
  /** 按钮加载态 */
  loading?: boolean
}
