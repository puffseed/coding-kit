/**
 * 业务说明：桌面端预加载桥（主进程 ⇄ 渲染进程）
 * - contextIsolation 开启，仅暴露白名单 API（window.desktop）
 * - 渲染端据其存在与否降级：桌面端启用自定义标题栏 / 窗口控制；纯 Web 环境无此桥
 */
const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  /** 桌面端标识（渲染端据此启用自定义标题栏 / 窗口控制） */
  isDesktop: true,
  /** 最小化窗口 */
  minimize: () => ipcRenderer.invoke('desktop:minimize'),
  /** 最大化 / 还原切换 */
  toggleMaximize: () => ipcRenderer.invoke('desktop:maximize-toggle'),
  /** 关闭窗口 */
  close: () => ipcRenderer.invoke('desktop:close'),
  /** 查询当前窗口是否处于最大化 */
  isMaximized: () => ipcRenderer.invoke('desktop:is-maximized'),
  /** 品牌 LOGO data URL（electron/assets/icon.png 转 data URL） */
  getAppIcon: () => ipcRenderer.invoke('desktop:app-icon'),
  /** 订阅最大化状态变化（主进程 maximize/unmaximize 推送） */
  onMaximizedChange: (callback) => {
    ipcRenderer.on('desktop:maximized-changed', (_event, value) => callback(value))
  },
})
