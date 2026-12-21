/**
 * 业务说明：本页目录（大纲）组合式函数
 * - md 文档：由 h2/h3 解析（utils/markdown.ts parseMarkdownOutline），与渲染锚点 id 同规则
 * - 视觉组件预览：扫描 .cp-section[id]（PreviewSection 标题锚点）生成目录
 * - 点击跳转：容器内显式 scrollTo；滚动高亮：内容区 72px 线以上最近标题（rAF 节流）
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { parseMarkdownOutline, type MarkdownOutlineItem } from '@/utils/markdown'
import type { HelpDocMeta } from '@/docs'

/** 页顶锚点：大纲首位，点击置顶；内容区滚动到首个章节之前时高亮 */
export const OUTLINE_OVERVIEW_ID = 'overview'

export function useDocOutline(
  currentDoc: Ref<HelpDocMeta | undefined>,
  contentRef: Ref<HTMLElement | null>,
  /** 是否视觉组件预览（?doc=components/*，非 overview） */
  isComponentPreview: Ref<boolean> = ref(false),
) {
  /** 当前文档大纲：页顶项 + 章节 */
  const outline = ref<MarkdownOutlineItem[]>([])

  /** 当前高亮章节（滚动 spy / 点击即时高亮共用） */
  const activeAnchorId = ref(OUTLINE_OVERVIEW_ID)

  let spyRaf = 0
  let spySuppressed = false
  let spySuppressTimer = 0

  /** 页顶目录文案：分类 overview 文档用其 title；其余默认「概览」 */
  function topOutlineLabel(): string {
    const doc = currentDoc.value
    if (doc?.key.endsWith('/overview') && doc.title) return doc.title
    return '概览'
  }

  function suppressSpyUntilSettled() {
    spySuppressed = true
    window.clearTimeout(spySuppressTimer)
    spySuppressTimer = window.setTimeout(() => {
      spySuppressed = false
    }, 800)
  }

  /** 从 DOM 采集组件预览区块大纲 */
  function collectComponentOutline(): MarkdownOutlineItem[] {
    const container = contentRef.value
    const top = { id: OUTLINE_OVERVIEW_ID, text: topOutlineLabel(), level: 2 as const }
    if (!container) return [top]
    const sections = Array.from(container.querySelectorAll<HTMLElement>('.cp-section[id]'))
    const seen = new Map<string, number>()
    const items: MarkdownOutlineItem[] = sections.map((el) => {
      const base = el.id
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      const id = count ? `${base}-${count}` : base
      if (id !== el.id) el.id = id
      const text =
        el.querySelector('.cp-section__title')?.textContent?.trim() || el.id
      return { id, text, level: 2 as const }
    })
    return [top, ...items]
  }

  /** 从 md 标题解析大纲（非 md 资产不生成目录） */
  function collectMarkdownOutline(): MarkdownOutlineItem[] {
    if (!currentDoc.value) return []
    if ((currentDoc.value.format || 'md') !== 'md') return []
    return [
      { id: OUTLINE_OVERVIEW_ID, text: topOutlineLabel(), level: 2 },
      ...parseMarkdownOutline(currentDoc.value.content),
    ]
  }

  function refreshOutline() {
    outline.value = isComponentPreview.value
      ? collectComponentOutline()
      : collectMarkdownOutline()
  }

  /** 滚动高亮：取内容区 72px 线以上最近的标题；首个章节之前停留在页顶项 */
  function onContentScroll() {
    if (spySuppressed) return
    if (spyRaf) return
    spyRaf = requestAnimationFrame(() => {
      spyRaf = 0
      const container = contentRef.value
      if (!container) return
      const line = 72
      let current = OUTLINE_OVERVIEW_ID
      for (const item of outline.value) {
        if (item.id === OUTLINE_OVERVIEW_ID) continue
        const el = container.querySelector(`#${CSS.escape(item.id)}`)
        if (el && el.getBoundingClientRect().top <= line) current = item.id
      }
      activeAnchorId.value = current
    })
  }

  /** 点击大纲条目：容器内平滑滚动至对应标题；页顶项置顶 */
  function scrollToAnchor(id: string) {
    const container = contentRef.value
    if (!container) return
    if (id === OUTLINE_OVERVIEW_ID) {
      container.scrollTo({ top: 0, behavior: 'smooth' })
      activeAnchorId.value = id
      suppressSpyUntilSettled()
      return
    }
    const el = container.querySelector(`#${CSS.escape(id)}`)
    if (!el) return
    const top =
      el.getBoundingClientRect().top -
      container.getBoundingClientRect().top +
      container.scrollTop -
      24
    container.scrollTo({ top, behavior: 'smooth' })
    activeAnchorId.value = id
    suppressSpyUntilSettled()
  }

  /** 切换文档：回顶 + 重建大纲 + 重置高亮（组件预览需等子树挂载后再扫 DOM） */
  function resetOutlineState() {
    activeAnchorId.value = OUTLINE_OVERVIEW_ID
    nextTick(() => {
      contentRef.value?.scrollTo({ top: 0 })
      nextTick(() => {
        refreshOutline()
        onContentScroll()
      })
    })
  }

  onMounted(() => {
    contentRef.value?.addEventListener('scroll', onContentScroll, { passive: true })
    nextTick(() => {
      nextTick(refreshOutline)
    })
  })

  onBeforeUnmount(() => {
    contentRef.value?.removeEventListener('scroll', onContentScroll)
    if (spyRaf) cancelAnimationFrame(spyRaf)
    window.clearTimeout(spySuppressTimer)
  })

  watch([currentDoc, isComponentPreview], resetOutlineState)

  return { outline, activeAnchorId, scrollToAnchor, refreshOutline }
}
