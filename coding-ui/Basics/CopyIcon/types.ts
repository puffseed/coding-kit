/** 尺寸：default 30×30 / small 24×24 */
export type CopyIconSize = 'default' | 'small'

/** 复制文本到剪贴板，返回是否成功（Clipboard API 优先需 HTTPS / localhost，不可用时降级隐藏 textarea + execCommand） */
async function copyToClipboard(text: string): Promise<boolean> {
  /* Vite / Electron 无 Nuxt 的 import.meta.client；以 DOM 可用性判断客户端 */
  if (typeof document === 'undefined' || !text) return false

  try {
    if (window.isSecureContext && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* 权限被拒或浏览器限制：走降级方案 */
  }

  /* 降级方案：隐藏 textarea + execCommand（无论成功或抛错都移除临时节点，防 body 残留） */
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.top = '-9999px'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  try {
    textarea.select()
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    textarea.remove()
  }
}
