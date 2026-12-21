/**
 * 业务说明：预览应用宿主环境垫片
 * - Electron 桌面端标记（electron/preload.cjs 注入 window.desktop）
 * - Web 预览（vite dev 直开浏览器）无此桥，恒为 undefined，页面走降级分支
 */
interface Window {
  /** 桌面端桥（Electron preload 注入；纯 Web 环境为 undefined） */
  desktop?: {
    /** 桌面端标识（渲染端据此启用自定义标题栏 / 窗口控制） */
    isDesktop: true
    /** 最小化窗口 */
    minimize: () => Promise<void>
    /** 最大化 / 还原切换 */
    toggleMaximize: () => Promise<void>
    /** 关闭窗口 */
    close: () => Promise<void>
    /** 查询当前窗口是否处于最大化 */
    isMaximized: () => Promise<boolean>
    /** 品牌 LOGO data URL（electron/assets/icon.png 转 data URL） */
    getAppIcon: () => Promise<string | undefined>
    /** 订阅最大化状态变化（主进程 maximize/unmaximize 推送） */
    onMaximizedChange?: (callback: (value: boolean) => void) => void
  }
}
