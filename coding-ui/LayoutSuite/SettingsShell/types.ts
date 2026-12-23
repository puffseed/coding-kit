/**
 * 业务说明：SettingsShell 设置壳 · 设置项类型（左侧导航一项 = 右侧一个内容页签）
 */
export interface SettingsShellPane {
  /** 页签唯一 key（内容经 #pane-<key> 插槽承接） */
  key: string
  /** 导航文案 */
  label: string
  /** 分组标题（基础 / 状态 / 功能…；相邻同名分组只渲染一次标题） */
  group?: string
  /** 导航图标（内联 SVG 字符串，viewBox 24 · stroke 2 · 14px 与全站 AppIcon 同形） */
  icon?: string
}

/**
 * 资源监控采样快照（resource-sample 回调返回；桌面端宿主经 preload 桥采样系统内存 / CPU / 进程分组）。
 * 缺省（未传 sample）时资源面板降级为网页 JS 堆内存采样（performance.memory，Chromium 系可用）。
 */
export interface SettingsResourceSample {
  /** 应用名（如品牌名；缺省「当前应用」） */
  appName?: string
  /** 应用工作集内存（字节） */
  memoryBytes?: number
  /** 应用 CPU 占用百分比 */
  cpuPercent?: number
  /** 系统内存（桌面端采样；提供后渲染 系统 / 应用 / 可用 三段占比条，缺省仅渲染应用内存卡） */
  system?: { usedBytes: number; freeBytes: number; totalBytes: number }
  /** 模块 / 进程分组明细（模块表） */
  modules?: Array<{ label: string; count?: number; memoryBytes?: number; cpuPercent?: number | null }>
}
