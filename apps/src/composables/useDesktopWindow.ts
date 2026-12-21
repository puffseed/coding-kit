/**
 * 业务说明：桌面端窗口控制组合式函数（移植自 LocalOrator）
 * - 数据源 window.desktop（electron/preload.cjs 桥；纯 Web 环境不存在 → isDesktop false）
 * - 最大化状态：resize 事件 + isMaximized 查询刷新 + 主进程 maximize/unmaximize 推送
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useDesktopWindow() {
  const bridge = window.desktop
  /** 是否桌面端（Electron）：决定自定义标题栏与窗口控制的启用 */
  const isDesktop = Boolean(bridge)
  /** 当前窗口是否最大化（切换最大化 / 还原图标态） */
  const isMaximized = ref(false)

  async function refreshMaximized() {
    if (!bridge) return
    const next = await bridge.isMaximized()
    if (next !== isMaximized.value) isMaximized.value = next
  }

  if (bridge) {
    window.addEventListener('resize', refreshMaximized)
    bridge.onMaximizedChange?.((value) => {
      isMaximized.value = value
    })
    onBeforeUnmount(() => window.removeEventListener('resize', refreshMaximized))
    onMounted(refreshMaximized)
  }

  return {
    isDesktop,
    isMaximized,
    minimize: () => bridge?.minimize(),
    toggleMaximize: () => bridge?.toggleMaximize(),
    close: () => bridge?.close(),
  }
}

/** 标题栏拖拽区双击：默认最大化 / 还原切换 */
export function onTitleBarDblClick(event: MouseEvent, toggle: () => void) {
  const target = event.target as HTMLElement | null
  if (target?.closest('button, a, input')) return
  toggle()
}
