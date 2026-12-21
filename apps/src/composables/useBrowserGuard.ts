/**
 * 业务说明：浏览器行为守卫（useBrowserGuard）——按 config/browserGuard.ts 开关安装全局守卫
 *
 * 禁用放大缩小（disableZoom）：
 * - Ctrl+滚轮缩放：wheel 事件捕获 ctrlKey 即 preventDefault（passive: false）
 * - 缩放快捷键：window capture 阶段按 e.code 白名单拦截（Ctrl±/0 / 小键盘 / Shift 变体）
 * - 兜底：Chrome 部分版本缩放快捷键属浏览器层行为无法由页面取消——监听 devicePixelRatio
 *   变化对根元素施加反向 CSS zoom，把视觉尺寸锁回基准（Ctrl+0 恢复时同步清除补偿）
 * - 触屏双指捏合：touchmove 双指及以上拦截（iOS / Windows 平板触屏）
 *
 * 网站防爬（antiCrawl，默认关闭）：
 * - 禁用右键菜单（contextmenu）与拖拽（dragstart，防拖出图片 / 文本）
 * - 拦截开发者工具快捷键：F12、Ctrl+Shift+I·J·C（元素 / 控制台 / 检查）、Ctrl+U（查看源码）
 * - 开发者工具打开检测：1s 周期轮询窗口内外尺寸差（阈值 160px，控制台停靠 / 独立放大均可命中），
 *   命中即封锁页面并展示防爬提示
 */
import { BROWSER_GUARD } from '@/config/browserGuard'

/** 开发者工具打开检测阈值（窗口内外尺寸差，px；低于该差的差异视为正常浏览器 UI 波动） */
const DEVTOOLS_SIZE_THRESHOLD = 160
/** 开发者工具打开检测轮询周期（ms） */
const DEVTOOLS_POLL_INTERVAL = 1000

/** 缩放快捷键键位白名单（e.code 判定，键盘布局无关）：Ctrl+= / Ctrl+- / Ctrl+0 / 小键盘加减与 0 */
const ZOOM_KEY_CODES = ['Equal', 'Minus', 'Digit0', 'NumpadAdd', 'NumpadSubtract', 'Numpad0']

/** Ctrl / Cmd + 缩放键判定（Shift 变体 Ctrl+Shift+= / Ctrl+Shift+- 由 code 归一覆盖） */
function isZoomShortcut(event: KeyboardEvent): boolean {
  return (event.ctrlKey || event.metaKey) && !event.altKey && ZOOM_KEY_CODES.includes(event.code)
}

/** 开发者工具快捷键判定：F12 / Ctrl+Shift+I·J·C / Ctrl+U */
function isDevtoolsShortcut(event: KeyboardEvent): boolean {
  if (event.key === 'F12') return true
  const key = event.key.toUpperCase()
  if ((event.ctrlKey || event.metaKey) && event.shiftKey && !event.altKey && ['I', 'J', 'C'].includes(key)) return true
  if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && key === 'U') return true
  return false
}

/**
 * 将守卫安装到指定文档：禁用缩放（Ctrl+滚轮 / 缩放快捷键 / 触屏双指捏合）+
 * 防爬（右键菜单 / 拖拽 / 开发者工具快捷键）。监听随文档销毁自动释放。
 */
export function installBrowserGuardToDocument(doc: Document): void {
  /* ===== 禁用浏览器放大与缩小 ===== */
  if (BROWSER_GUARD.disableZoom) {
    // Ctrl + 滚轮缩放
    doc.addEventListener(
      'wheel',
      (event) => {
        if (event.ctrlKey) event.preventDefault()
      },
      { passive: false },
    )

    // 缩放快捷键：capture 阶段（Chrome 缩放默认行为前置，冒泡阶段拦截存在不生效风险）
    doc.addEventListener(
      'keydown',
      (event) => {
        if (isZoomShortcut(event)) event.preventDefault()
      },
      { capture: true },
    )

    // 触屏双指捏合缩放
    doc.addEventListener(
      'touchmove',
      (event) => {
        if (event.touches.length > 1) event.preventDefault()
      },
      { passive: false },
    )
  }

  /* ===== 网站防爬机制（含打开控制台也不允许） ===== */
  if (BROWSER_GUARD.antiCrawl) {
    // 右键菜单与拖拽
    doc.addEventListener('contextmenu', (event) => event.preventDefault())
    doc.addEventListener('dragstart', (event) => event.preventDefault())

    // 开发者工具快捷键：F12 / Ctrl+Shift+I·J·C / Ctrl+U
    doc.addEventListener(
      'keydown',
      (event) => {
        if (isDevtoolsShortcut(event)) event.preventDefault()
      },
      { capture: true },
    )
  }
}

/** 应用根级守卫安装（根组件一次性调用）：主文档安装 + 防爬轮询检测 + 缩放兜底补偿 */
export function useBrowserGuard(): () => void {
  const cleanups: Array<() => void> = []

  installBrowserGuardToDocument(document)

  /* ===== 网站防爬：开发者工具打开检测 + 封锁 ===== */
  if (BROWSER_GUARD.antiCrawl) {
    let blocked = false

    /** 开发者工具命中 / 触发封锁：替换文档为防爬提示（单次触发后不再恢复） */
    const blockPage = () => {
      if (blocked) return
      blocked = true
      document.documentElement.innerHTML =
        '<body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh;background:#1f2329;color:#e8e8e8;font-family:sans-serif"><div style="text-align:center"><h1>访问受限</h1><p>检测到开发者工具已打开，页面访问已被禁止</p></div></body>'
    }

    // 开发者工具打开检测：周期轮询窗口内外尺寸差，命中即封锁
    const pollTimer = window.setInterval(() => {
      if (blocked) {
        window.clearInterval(pollTimer)
        return
      }
      const widthDiff = window.outerWidth - window.innerWidth
      const heightDiff = window.outerHeight - window.innerHeight
      if (widthDiff > DEVTOOLS_SIZE_THRESHOLD || heightDiff > DEVTOOLS_SIZE_THRESHOLD) {
        blockPage()
      }
    }, DEVTOOLS_POLL_INTERVAL)
    cleanups.push(() => window.clearInterval(pollTimer))
  }

  /* ===== 禁用缩放兜底：Chrome 部分版本缩放快捷键属浏览器层行为无法由页面取消——
   * 监听 devicePixelRatio 变化（浏览器缩放唯一改变 dpr，窗口缩放不影响），
   * 对根元素施加反向 CSS zoom 把视觉尺寸锁回基准；Ctrl+0 恢复基准时同步清除补偿 */
  if (BROWSER_GUARD.disableZoom) {
    const baseDpr = window.devicePixelRatio
    const compensateZoom = () => {
      const dpr = window.devicePixelRatio
      if (Math.abs(dpr - baseDpr) < 0.01) {
        document.documentElement.style.zoom = ''
        return
      }
      document.documentElement.style.zoom = String(baseDpr / dpr)
    }
    window.addEventListener('resize', compensateZoom)
    cleanups.push(() => window.removeEventListener('resize', compensateZoom))
  }

  return () => {
    cleanups.forEach((cleanup) => cleanup())
    cleanups.length = 0
  }
}
