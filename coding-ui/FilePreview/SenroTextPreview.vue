<!--
  业务说明：coding-ui · 【文本文件预览】组件
  - 用途：txt / csv / rtf 文本内嵌预览（网页 · 平板 · 移动端）；md 走同目录 MarkdownPreview、html / htm 走 HtmlPreview
  - 能力：fetch 拉取文本渲染（等宽字体换行展示）；加载 / 失败缺省；新窗口打开兜底
  - 约定：src 须允许跨域拉取（同源或 CORS 放行）；上限 2MB（防大文件卡顿）；不引入第三方解析库；样式走站点 Token

  ========== 使用示例 ==========
  <SenroTextPreview src="https://example.com/README.md" title="README" />
  <SenroTextPreview src="https://example.com/page.html" height="60dvh" @error="notify" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroTextPreview' })

import { computed, ref, watch } from 'vue'

/** 拉取上限（超过直接判失败，防内存与卡顿） */
const MAX_BYTES = 2 * 1024 * 1024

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
  /** 文本拉取成功 */
  load: []
  /** 预览失败 / 无地址 */
  error: [message: string]
}>()

/** 从 URL 推断扩展名 */
const ext = computed(() => {
  try {
    const path = new URL(props.src, 'https://local.invalid').pathname.toLowerCase()
    return path.split('.').pop() || ''
  } catch {
    return (props.src.toLowerCase().split('?')[0].split('.').pop() || '')
  }
})

/** html / htm 走 iframe 隔离渲染，其余按纯文本展示 */
const isHtml = computed(() => ext.value === 'html' || ext.value === 'htm')

const hasSrc = computed(() => Boolean(props.src?.trim()))

const resolvedTitle = computed(() => props.title || (isHtml.value ? '网页预览' : '文本预览'))

const boxHeight = computed(() => props.height || 'clamp(320px, 56dvh, 680px)')

type LoadStatus = 'loading' | 'ok' | 'fail'

const status = ref<LoadStatus>('loading')
const text = ref('')

async function fetchText() {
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
    emit('error', '文本加载失败（地址无效、跨域受限或文件过大）')
  }
}

watch(
  () => props.src,
  () => {
    void fetchText()
  },
  { immediate: true },
)

/** 新窗口打开兜底 */
function openInNewTab() {
  if (hasSrc.value) window.open(props.src, '_blank', 'noopener')
}
</script>

<template>
  <div class="senro-text-preview" :style="{ height: boxHeight }">
    <!-- html：iframe sandbox 隔离渲染（禁脚本，安全展示静态结构） -->
    <iframe
      v-if="isHtml && status === 'ok'"
      class="senro-text-preview__frame"
      :srcdoc="text"
      :title="resolvedTitle"
      sandbox=""
      @load="emit('load')"
    />

    <!-- 纯文本：等宽字体 + 保留换行 -->
    <pre v-else-if="!isHtml && status === 'ok'" class="senro-text-preview__text" role="status">{{ text }}</pre>

    <!-- 加载中 -->
    <div v-else-if="status === 'loading'" class="senro-text-preview__fallback" role="status" aria-busy="true">
      <SenroLoading size="small" />
    </div>

    <!-- 失败 / 无地址缺省 -->
    <div v-else class="senro-text-preview__fallback" role="status">
      <SenroEmpty compact description="文本加载失败（地址无效、跨域受限或文件过大）" />
      <button v-if="hasSrc" type="button" class="senro-text-preview__retry" @click="openInNewTab">在新窗口打开</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-text-preview {
  min-width: 0;
}

.senro-text-preview__frame {
  display: block;
  width: 100%;
  height: 100%;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: #ffffff;
}

.senro-text-preview__text {
  margin: 0;
  height: 100%;
  overflow: auto;
  padding: var(--size-16);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  color: var(--title);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  white-space: pre-wrap;
  word-break: break-all;
}

.senro-text-preview__fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--size-12);
  height: 100%;
  padding: var(--size-32) var(--size-24);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.senro-text-preview__retry {
  padding: var(--size-6) var(--size-16);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--fill);
  color: var(--title);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  cursor: pointer;
  transition: background var(--dur-fast) ease, border-color var(--dur-fast) ease;

  &:hover {
    border-color: var(--primary-border);
    background: var(--primary-bg);
    color: var(--primary);
  }
}
</style>
