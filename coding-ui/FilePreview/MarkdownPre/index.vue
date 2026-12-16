<!--
  业务说明：coding-ui · 【Markdown 文件在线预览】组件
  - 用途：md / markdown 文件内嵌在线预览——渲染后的排版效果（标题 / 列表 / 表格 / 代码块 / 引用），非源码文本
  - 能力：fetch 拉取 Markdown 文本（上限 5MB）→ md-editor-v3 MdPreview 渲染（github 预览主题，
    深浅色跟随站点 html[data-theme]）；加载 / 失败缺省；失败兜底新窗口在线打开
  - 约定：src 须允许跨域拉取（同源或 CORS 放行）；不引入第三方解析库（复用站内 md-editor-v3）

  ========== 使用示例 ==========
  <SeedMarkdownPre src="https://cdn.example.com/README.md" title="主题规范" />
  <ClientOnly>
    <SeedMarkdownPre :src="fileUrl" height="60dvh" @error="notify" />
  </ClientOnly>
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MdPreview } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import 'md-editor-v3/lib/preview.css'

defineOptions({ name: 'SeedMarkdownPre' })


/** 拉取上限（超过直接判失败，防内存与卡顿） */
const MAX_BYTES = 5 * 1024 * 1024

const props = withDefaults(
  defineProps<{
    /** 文件地址（须可跨域拉取） */
    src: string
    /** 标题 */
    title?: string
    /** 预览区高度（CSS 值） */
    height?: string
  }>(),
  {
    title: '',
    height: '',
  },
)

const emit = defineEmits<{
  /** Markdown 拉取渲染成功 */
  load: []
  /** 预览失败 / 无地址 */
  error: [message: string]
}>()

const hasSrc = computed(() => Boolean(props.src?.trim()))

const resolvedTitle = computed(() => props.title || 'Markdown 预览')

const boxHeight = computed(() => props.height || 'clamp(320px, 56dvh, 680px)')

/** 渲染主题跟随站点外观（html[data-theme]），实时监听切换 */
const theme = ref<'light' | 'dark'>('light')
let themeObserver: MutationObserver | undefined

function syncTheme() {
  theme.value = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

onMounted(() => {
  syncTheme()
  themeObserver = new MutationObserver(syncTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})

onBeforeUnmount(() => themeObserver?.disconnect())

type LoadStatus = 'loading' | 'ok' | 'fail'

const status = ref<LoadStatus>('loading')
/** Markdown 源文本（MdPreview 渲染用） */
const text = ref('')

async function fetchMarkdown() {
  if (!hasSrc.value) {
    status.value = 'fail'
    emit('error', '未提供文件地址')
    return
  }
  status.value = 'loading'
  text.value = ''
  try {
    const res = await fetch(props.src, { credentials: 'omit' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const length = Number(res.headers.get('content-length') || 0)
    if (length > MAX_BYTES) throw new Error('文件过大')
    const body = await res.text()
    if (body.length > MAX_BYTES) throw new Error('文件过大')
    text.value = body
    status.value = 'ok'
    emit('load')
  } catch {
    status.value = 'fail'
    text.value = ''
    emit('error', 'Markdown 加载失败（地址无效、跨域受限或文件过大）')
  }
}

watch(
  () => props.src,
  () => {
    void fetchMarkdown()
  },
  { immediate: true },
)

/** 失败兜底：新窗口在线打开（浏览器直显文本，不触发下载） */
function openInNewTab() {
  if (!hasSrc.value) return
  const blobUrl = URL.createObjectURL(new Blob([text.value || ''], { type: 'text/markdown;charset=utf-8' }))
  window.open(blobUrl, '_blank', 'noopener')
  setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000)
}
</script>

<template>
  <div class="senro-md-preview" :style="{ height: boxHeight }">
    <!-- 渲染态：md-editor-v3 MdPreview（github 预览主题，深浅色跟随站点外观） -->
    <div v-if="status === 'ok'" class="senro-md-preview__body">
      <MdPreview :model-value="text" :theme="theme" preview-theme="github" @load="emit('load')" />
    </div>

    <!-- 加载中 -->
    <div v-else-if="status === 'loading'" class="senro-md-preview__fallback" role="status" aria-busy="true">
      <SeedLoading size="small" />
    </div>

    <!-- 失败 / 无地址缺省 -->
    <div v-else class="senro-md-preview__fallback" role="status">
      <SeedEmpty compact description="Markdown 加载失败（地址无效、跨域受限或文件过大）" />
      <button v-if="text" type="button" class="senro-md-preview__retry" @click="openInNewTab">在新窗口打开</button>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
