/**
 * 业务说明：Tauri 2 桌面端桥（渲染端注入 window.desktop）
 * - Tauri 环境检测（window.__TAURI_INTERNALS__）→ 动态加载 @tauri-apps/api/window，
 *   按 window.desktop 契约注入；useDesktopWindow / DesktopTitleBar 据此工作
 * - 纯 Web 环境（vite dev 直开浏览器）不注入，恒走降级分支
 */
type MaximizedCallback = (value: boolean) => void

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

/** Tauri 环境下注入 window.desktop 桥（须在应用挂载前调用） */
export async function installDesktopBridge(): Promise<void> {
  if (!isTauriRuntime() || window.desktop) return
  const { getCurrentWindow } = await import('@tauri-apps/api/window')
  const appWindow = getCurrentWindow()

  const listeners = new Set<MaximizedCallback>()
  let maximized = await appWindow.isMaximized()
  const notify = () => listeners.forEach((cb) => cb(maximized))

  await appWindow.onResized(async () => {
    const next = await appWindow.isMaximized()
    if (next !== maximized) {
      maximized = next
      notify()
    }
  })

  window.desktop = {
    isDesktop: true,
    minimize: () => appWindow.minimize(),
    toggleMaximize: () => appWindow.toggleMaximize(),
    close: () => appWindow.close(),
    isMaximized: () => appWindow.isMaximized(),
    onMaximizedChange: (callback) => {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },
  }
}
