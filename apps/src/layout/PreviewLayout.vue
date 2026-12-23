<!--
  业务说明：视觉组件分类页通用布局（分节过滤 provide + 路由回顶）
  - 无分类 hero 头：各组件类型页面统一，仅分节内容
  - 右侧「本页目录」两级形态：
    · 全览态（无分节）：概览 + 各组件分节，点击走路由切换分节
    · 分节态：概览 + 当前分节 + 分节内各小组锚点（锚点 id 由 PreviewGroup 渲染输出，点击页内滚动）
  - 选中分节路由时，右侧高亮对应锚点（与左侧树选中联动）
-->
<script setup lang="ts">
import { computed, nextTick, onMounted, provide, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BackToTop from '@coding-ui/Others/BackToTop/index.vue'
import HelpDocContent from '../views/doc/HelpDocContent.vue'
import HelpOutline from '../views/HelpOutline.vue'
import { renderMarkdown } from '@/utils/markdown'
import readmeRaw from '../../../coding-ui/README.md?raw'
import type { HelpDocMeta } from '@/docs'
import { componentSections } from '@/docs/componentSections'
import { getComponentApi } from '@/docs/componentApi'
import type { MarkdownOutlineItem } from '@/utils/markdown'

const props = defineProps<{
  /** 分类文档键（components/<x>） */
  docKey: string
}>()

const route = useRoute()
const router = useRouter()

/** 当前分节 id（路由参数；空 = 全部分节） */
const sectionId = computed(() => String(route.params.section || ''))

/** 分节过滤经 provide 下发到 PreviewSection */
provide('cp-active-section', sectionId)

/** 组件 API 参数表（json 数据源，PreviewSection 按分节 id 查表渲染） */
provide('cp-api-map', computed(() => getComponentApi(props.docKey)))

const contentRef = ref<HTMLElement | null>(null)

/** 挂载信号：触发目录条目的首次 DOM 收集 */
const domReady = ref(0)
onMounted(() => {
  domReady.value++
})

/** 点击分节后命中的组级锚点（用于目录高亮；路由变化时重置） */
const activeGroupId = ref('')

/** 概览态：路由分节为 overview 时渲染分类速查文档（coding-ui README），不渲染组件分节 */
const isOverview = computed(() => sectionId.value === 'overview')

/** 概览文档元信息（复用 HelpDocContent 承接 md-* 排版与文档链拦截） */
const overviewDoc = computed<HelpDocMeta>(() => ({
  key: `${props.docKey}/overview`,
  title: '概览',
  content: readmeRaw,
}))

/** 概览正文（renderMarkdown 产出 md-* 结构） */
const overviewHtml = computed(() => renderMarkdown(readmeRaw))

/**
 * 右侧本页目录条目：
 * - 概览态：仅「概览」（README 文档单页）
 * - 全览态（无分节）：概览 + 各组件分节
 * - 分节态：概览 + 分节内各小组锚点（组件类型锚点，来自 PreviewGroup 渲染输出）
 */
const outlineItems = computed<MarkdownOutlineItem[]>(() => {
  void domReady.value
  if (isOverview.value) {
    return [{ id: 'overview', text: '概览', level: 2 as const }]
  }
  const sections = componentSections(props.docKey).map((section) => ({
    id: section.id,
    text: section.title,
    level: 2 as const,
  }))
  if (!sectionId.value) {
    return [{ id: 'overview', text: '概览', level: 2 as const }, ...sections]
  }
  return [{ id: 'overview', text: '概览', level: 2 as const }, ...collectGroupItems()]
})

/** 从渲染后的 DOM 收集当前分节内的锚点（组标题 + 参数说明 / 事件块），供右侧目录使用 */
function collectGroupItems(): MarkdownOutlineItem[] {
  const root = contentRef.value
  if (!root || !sectionId.value) return []
  const owner = root.querySelector(`.cp-section[id="${CSS.escape(sectionId.value)}"]`)
  if (!owner) return []
  const nodes = [
    ...Array.from(owner.querySelectorAll<HTMLElement>('.cp-group[id]')),
    ...Array.from(owner.querySelectorAll<HTMLElement>('.cp-api-block[id]')),
  ]
  return nodes
    .map((el) => {
      /* 组标题 = head 内首个元素（SectionTitle，避免 desc 并入）；API 块标题 = 参数说明 / 事件 */
      const isApiBlock = el.classList.contains('cp-api-block')
      const title = isApiBlock
        ? (el.querySelector<HTMLElement>('.cp-section__api-title')?.textContent || '')
        : (el.querySelector<HTMLElement>('.cp-group__head')?.firstElementChild?.textContent || '')
      return { id: el.id, text: title.trim(), level: 3 as const }
    })
    .filter((item) => item.text)
}

/** 当前高亮章节：点击的组锚点 > 「概览」（全览态 / 进入分节未点组锚点时均高亮概览） */
const activeId = computed(() => {
  if (activeGroupId.value) return activeGroupId.value
  return 'overview'
})

/** 大纲点击：组锚点为页内滚动；概览仅回顶（不切路由进全览态，避免目录/侧栏退回全部分节清单） */
function jumpToSection(id: string) {
  const isGroup = sectionId.value !== '' && id.includes('--')
  if (isGroup) {
    activeGroupId.value = id
    const target = contentRef.value?.querySelector(
      `.cp-group[id="${CSS.escape(id)}"], .cp-api-block[id="${CSS.escape(id)}"]`,
    )
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }
  if (id === 'overview') {
    activeGroupId.value = ''
    contentRef.value?.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const category = props.docKey.replace(/^components\//, '')
  void router.push(`/component/${encodeURIComponent(category)}/${encodeURIComponent(id)}`)
}

/** 路由切换回顶 + 重置组级高亮（组锚点清单随分节刷新） */
watch(
  () => route.fullPath,
  async () => {
    activeGroupId.value = ''
    await nextTick()
    contentRef.value?.scrollTo({ top: 0, behavior: 'auto' })
  },
)

/** 目录自身无可滚内容时，把滚轮转交给中间栏 */
function onOutlineWheelPassthrough(deltaY: number) {
  contentRef.value?.scrollBy({ top: deltaY })
}

/** 概览目录链接拦截：/component/... 站内链改走 SPA 路由（不开新窗口 / 不整页刷新） */
function onOverviewClick(event: MouseEvent) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const target = event.target
  if (!(target instanceof Element)) return
  const link = target.closest('a[href^="/component/"]')
  if (!(link instanceof HTMLAnchorElement)) return
  event.preventDefault()
  void router.push(new URL(link.getAttribute('href') || '', window.location.origin).pathname)
}
</script>

<template>
  <!-- 概览态：渲染分类速查文档（coding-ui README；复用帮助文档内容区的 md 排版）。
       目录链接（/component/...）经点击拦截走 SPA 路由，避免整页刷新 / 新开窗口 -->
  <div v-if="isOverview" class="help__body help__body--overview" @click="onOverviewClick">
    <HelpDocContent :doc="overviewDoc" :content="overviewHtml" />
  </div>

  <main v-else ref="contentRef" class="help__body">
    <article class="cp">
      <slot />
      <BackToTop :target="contentRef" :right="outlineItems.length > 1 ? '280px' : '40px'" />
    </article>
  </main>

  <!-- 右侧「本页目录」：外壳 flex 行的独立右列（不随内容滚动） -->
  <HelpOutline
    v-if="outlineItems.length > 1"
    :items="outlineItems"
    :active-id="activeId"
    @jump="jumpToSection"
    @wheel-passthrough="onOutlineWheelPassthrough"
  />
</template>

<style lang="scss" scoped>
.help__body {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--surface);
}

.cp {
  flex: 1;
  min-width: 0;
  max-width: 960px;
  margin: 0;
  padding: 28px 36px 56px;
  box-sizing: border-box;
}
</style>
