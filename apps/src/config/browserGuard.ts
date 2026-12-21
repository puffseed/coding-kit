/**
 * 业务说明：浏览器行为守卫开关（唯一事实源）
 * - disableZoom：禁用浏览器放大与缩小（Ctrl+滚轮 / Ctrl±/0 快捷键 / 触屏双指捏合）
 * - antiCrawl：网站防爬机制开关（true / false，默认 false 关闭状态）——
 *   开启后禁用右键菜单、F12 / Ctrl+Shift+I·J·C / Ctrl+U 开发者工具快捷键，
 *   并周期性检测开发者工具（控制台）打开：检测命中即封锁页面并展示防爬提示
 * - 开关为部署侧配置常量，修改后需重新构建生效（非运行时可切换）
 */
export const BROWSER_GUARD = {
  /** 禁用浏览器放大与缩小（默认开启） */
  disableZoom: true,
  /** 网站防爬机制（含打开控制台也不允许；默认 false 关闭状态） */
  antiCrawl: false,
} as const
