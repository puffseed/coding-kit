<!--
  业务说明：coding-ui · 【Word / PPT 文件预览】组件（Office Online 嵌入）
  - 用途：网页 / 平板 / 移动端内嵌预览公网可访问的 Word（.doc / .docx）与 PPT（.ppt / .pptx）
  - 能力：Microsoft Office Online 嵌入预览（opt-in）、加载 / 失败缺省、工具栏（新窗口打开 / 下载）
  - 隐私：officeViewer 缺省 false（零外发）——Office Online 预览会把文档 URL 发给微软服务器，
    涉密 / 内网 / 隐私敏感文档勿开启；开启后文档地址随 iframe 请求外发，且源文件必须公网可访问；
    缺省态提供「新窗口打开（原始地址）/ 下载」兜底
  - 约定：不引入第三方 Office 解析库；样式走站点 Token；SSR 场景建议外层 ClientOnly

  ========== 使用示例 ==========
  <SeedWordPre src="https://example.com/resume.docx" title="个人简历" />
  <SeedWordPre src="https://example.com/deck.pptx" title="演示文稿" />
  <SeedWordPre :src="docxUrl" height="70dvh" @error="notify" />
-->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

defineOptions({ name: 'SeedWordPre' })


const props = withDefaults(
  defineProps<{
    /** Word / PPT 文件地址（必须公网可访问 HTTPS） */
    src: string
    /** 标题（工具栏展示） */
    title?: string
    /** 预览区高度（CSS 值；默认自适应三端视口） */
    height?: string
    /** 是否展示工具栏 */
    showToolbar?: boolean
    /** 下载文件名（缺省从 URL 推断） */
    downloadName?: string
    /**
     * 是否启用 Microsoft Office Online 远程预览（默认 false · 隐私安全缺省）
     * - true：文档 URL 会随 iframe 请求外发给微软服务器（view.officeapps.live.com），
     *   且 src 必须公网可访问 HTTPS；涉密 / 内网 / 隐私敏感文档勿开
     * - false（缺省）：零外发请求，预览区展示缺省态，工具栏「新窗口打开 / 下载」走原始地址兜底
     */
    officeViewer?: boolean
  }>(),
  {
    title: '文档预览',
    height: '',
    showToolbar: true,
    downloadName: '',
    officeViewer: false,
  },
)

const emit = defineEmits<{
  /** iframe 加载完成 */
  load: []
  /** 预览失败 / 无地址 */
  error: [message: string]
}>()

const loading = ref(false)
const failed = ref(false)

const hasSrc = computed(() => Boolean(props.src?.trim()))

const frameHeight = computed(
  () => props.height || 'clamp(360px, 70dvh, 800px)',
)

/** Office Online 嵌入地址（仅业务显式开启 officeViewer 时外发；URL 随 iframe 请求发给微软服务器） */
const embedSrc = computed(() => {
  if (!hasSrc.value || !props.officeViewer) return ''
  return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(props.src)}`
})

/** 新窗口完整预览：启用远程预览走 Office Online view 页，否则走原始地址 */
const newTabSrc = computed(() => {
  if (!hasSrc.value) return ''
  return props.officeViewer
    ? `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(props.src)}`
    : props.src
})

const fileName = computed(() => {
  if (props.downloadName) return props.downloadName
  try {
    const path = new URL(props.src, 'https://local.invalid').pathname
    const name = decodeURIComponent(path.split('/').pop() || '')
    return name || 'document.docx'
  } catch {
    return 'document.docx'
  }
})

watch(
  () => props.src,
  (url) => {
    failed.value = false
    loading.value = Boolean(url?.trim())
    if (!url?.trim()) emit('error', '未提供文档地址')
  },
  { immediate: true },
)

function handleLoad() {
  loading.value = false
  failed.value = false
  emit('load')
}

function handleFrameError() {
  loading.value = false
  failed.value = true
  emit('error', '文档预览加载失败')
}

function openInNewTab() {
  if (!newTabSrc.value) return
  window.open(newTabSrc.value, '_blank', 'noopener')
}

function handleDownload() {
  if (!hasSrc.value) return
  const anchor = document.createElement('a')
  anchor.href = props.src
  anchor.download = fileName.value
  anchor.target = '_blank'
  anchor.rel = 'noopener'
  anchor.click()
}
</script>

<template>
  <div class="senro-word-preview" role="region" :aria-label="title">
    <!-- 工具栏：标题 + 新窗口 / 下载 -->
    <div v-if="showToolbar" class="senro-word-preview__toolbar">
      <p class="senro-word-preview__title">{{ title }}</p>
      <div class="senro-word-preview__actions">
 <SeedButton type="secondary" size="small" variant="pearl" :disabled="!hasSrc" @click="openInNewTab">
          新窗口打开
        </SeedButton>
 <SeedButton type="primary" size="small" variant="pearl" :disabled="!hasSrc" @click="handleDownload">
          下载
        </SeedButton>
      </div>
    </div>

    <div class="senro-word-preview__body" :style="{ height: frameHeight }">
      <SeedEmpty v-if="!hasSrc" compact description="暂无文档可预览" />
      <SeedEmpty
        v-else-if="failed"
        compact
        description="文档预览失败（启用远程预览时需公网可访问地址），请尝试新窗口打开或下载"
      >
 <SeedButton type="primary" size="small" variant="pearl" @click="openInNewTab">新窗口打开</SeedButton>
      </SeedEmpty>
      <!-- 缺省（officeViewer=false · 零外发）：不发起远程预览请求，工具栏兜底打开 / 下载 -->
      <SeedEmpty
        v-else-if="!embedSrc"
        compact
        description="未启用 Office Online 远程预览（隐私缺省，零外发）；可下载后本地打开，或传 office-viewer 开启远程预览"
      >
 <SeedButton type="primary" size="small" variant="pearl" @click="openInNewTab">新窗口打开</SeedButton>
      </SeedEmpty>
      <template v-else>
        <div v-if="loading" class="senro-word-preview__loading" aria-live="polite">加载中…</div>
        <iframe
          class="senro-word-preview__frame"
          :src="embedSrc"
          :title="title || '文档预览'"
          loading="lazy"
          referrerpolicy="no-referrer"
          @load="handleLoad"
          @error="handleFrameError"
        />
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
