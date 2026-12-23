/** 样式表副作用导入声明（index.ts 引 ../coding-rules/ui-variables 五件套；单开本文件时 IDE 独立工程同样生效） */
declare module '*.css'

/** Tauri 2 桌面端桥（宿主渲染端在挂载前注入 window.desktop；纯 Web 环境为 undefined，组件走降级分支） */
interface Window {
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
    /** 订阅最大化状态变化（Tauri resize 事件驱动） */
    onMaximizedChange?: (callback: (value: boolean) => void) => void
  }
}
