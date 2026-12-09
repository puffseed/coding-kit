<!--
  业务说明：coding-ui · 【文件预览】统一入口
  - 用途：按类型分发到 ImageViewer / PdfPreview / WordPreview / MediaPreview / FontPreview / TextPreview，覆盖网页 / 平板 / 移动端
  - 能力：type=auto 时按扩展名推断；显式 image / pdf / word / ppt / excel / audio / video / font / text；缺省态提示不支持的类型
  - 类型覆盖：图片 / PDF / Word / PPT / Excel（Office Online）/ 音频 / 视频 / 字体（FontFace）/ 文本与网页（fetch）
  - 约定：Word / PPT / Excel 经 Office Online 嵌入（需公网 HTTPS）；不引入第三方文档库；SSR 建议 ClientOnly

  ========== 使用示例 ==========
  <SenroFilePreview src="https://example.com/a.pdf" />
  <SenroFilePreview src="https://example.com/b.docx" type="word" title="简历模板" />
  <SenroFilePreview src="https://example.com/c.mp4" height="60dvh" @error="notify" />
  <ClientOnly>
    <SenroFilePreview :src="fileUrl" :type="fileType" height="70dvh" @error="notify" />
  </ClientOnly>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroFilePreview' })

import { computed, ref, watch } from 'vue'

/** 预览类型（excel 与 word 同走 Office Online 嵌入） */
export type SenroFilePreviewType =
  | 'auto'
  | 'image'
  | 'pdf'
  | 'word'
  | 'ppt'
  | 'excel'
  | 'audio'
  | 'video'
  | 'font'
  | 'text'
  | 'markdown'
  | 'html'

const props = withDefaults(
  defineProps<{
    /** 文件地址 */
    src: string
    /** 预览类型；auto 按扩展名推断 */
    type?: SenroFilePreviewType
    /**
     * 文件后缀（不含点；云存储 URL 常无后缀时用于 auto 推断）
     * 例：ttf / pdf / docx
     */
    ext?: string
    /** 标题（透传工具栏 / 卡片） */
    title?: string
    /** 预览区高度（CSS 值） */
    height?: string
    /** 是否展示工具栏（仅 pdf / office / media 分支支持） */
    showToolbar?: boolean
    /** 下载文件名 */
    downloadName?: string
  }>(),
  {
    type: 'auto',
    ext: '',
    title: '',
    height: '',
    showToolbar: true,
    downloadName: '',
  },
)

const emit = defineEmits<{
  load: []
  error: [message: string]
}>()

/** 扩展名分组（auto 推断用；与 Forms/FilesUpload 的支持类型保持同源口径） */
const EXT_GROUPS: Record<string, string[]> = {
  image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico', 'avif'],
  audio: ['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg', 'wma'],
  video: ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm', 'm4v'],
  font: ['ttf', 'otf', 'woff', 'woff2', 'eot', 'ttc', 'zip'],
  text: ['txt', 'csv', 'rtf'],
  markdown: ['md', 'markdown'],
  html: ['html', 'htm'],
  excel: ['xls', 'xlsx'],
}

/** 图片行内预览加载失败 */
const imageFailed = ref(false)

/** 图片新窗口查看原图 */
function openImageInNewTab() {
  if (props.src) window.open(props.src, '_blank', 'noopener')
}

watch(
  () => props.src,
  () => {
    imageFailed.value = false
  },
)

/** 从后缀推断类型（条目 ext 优先，适配无后缀云直链） */
function typeFromExt(raw: string): SenroFilePreviewType | '' {
  const e = String(raw || '')
    .toLowerCase()
    .replace(/^\./, '')
  if (!e) return ''
  if (e === 'pdf') return 'pdf'
  if (e === 'ppt' || e === 'pptx' || e === 'pptm') return 'ppt'
  if (e === 'doc' || e === 'docx' || e === 'docm') return 'word'
  for (const [type, exts] of Object.entries(EXT_GROUPS)) {
    if (exts.includes(e)) return type as SenroFilePreviewType
  }
  return ''
}

/** 从 URL 路径推断类型 */
function detectType(url: string): SenroFilePreviewType {
  let path = ''
  try {
    path = new URL(url, 'https://local.invalid').pathname.toLowerCase()
  } catch {
    path = url.toLowerCase().split('?')[0]
  }
  if (path.endsWith('.pdf')) return 'pdf'
  if (/\.(pptx?|pptm)$/.test(path)) return 'ppt'
  if (/\.(docx?|docm)$/.test(path)) return 'word'
  for (const [type, exts] of Object.entries(EXT_GROUPS)) {
    if (exts.some((ext) => path.endsWith(`.${ext}`))) return type as SenroFilePreviewType
  }
  return 'auto'
}

const resolvedType = computed<SenroFilePreviewType | ''>(() => {
  if (props.type !== 'auto') return props.type
  // puffseed：业务传入的 ext 优先于 URL 后缀（云存储对象键常无扩展名）
  return typeFromExt(props.ext) || detectType(props.src)
})

/** Office 系（Word / PPT / Excel）统一走 WordPreview 嵌入 */
const isOfficeDoc = computed(
  () => resolvedType.value === 'word' || resolvedType.value === 'ppt' || resolvedType.value === 'excel',
)

const resolvedTitle = computed(() => {
  if (props.title) return props.title
  const titles: Partial<Record<SenroFilePreviewType, string>> = {
    image: '图片预览',
    pdf: 'PDF 预览',
    ppt: 'PPT 预览',
    word: 'Word 预览',
    excel: 'Excel 预览',
    audio: '音频预览',
    video: '视频预览',
    font: '字体预览',
    text: '文本预览',
    markdown: 'Markdown 预览',
    html: '网页预览',
  }
  return (resolvedType.value && titles[resolvedType.value]) || '文件预览'
})
</script>

<template>
  <!-- 图片：行内自适应预览（点击新窗口查看原图）；传入 height 时容器与图片充满该高度（object-fit contain） -->
  <div
    v-if="resolvedType === 'image'"
    class="senro-file-preview senro-file-preview--image"
    :class="{ 'senro-file-preview--image-fill': Boolean(height) }"
    :style="height ? { height } : undefined"
    role="status"
  >
    <img
      v-if="!imageFailed"
      class="senro-file-preview__img"
      :class="{ 'senro-file-preview__img--fill': Boolean(height) }"
      :src="src"
      :alt="resolvedTitle"
      :title="resolvedTitle"
      @load="emit('load')"
      @error="imageFailed = true; emit('error', '图片加载失败，请稍后重试')"
    >
    <div v-else class="senro-file-preview__fallback">
      <SenroEmpty compact description="图片加载失败，请稍后重试" />
      <button v-if="src" type="button" class="senro-file-preview__retry" @click="openImageInNewTab">在新窗口打开</button>
    </div>
  </div>

  <SenroPdfPreview
    v-else-if="resolvedType === 'pdf'"
    :src="src"
    :title="resolvedTitle"
    :height="height || undefined"
    :show-toolbar="showToolbar"
    :download-name="downloadName || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <SenroWordPreview
    v-else-if="isOfficeDoc"
    :src="src"
    :title="resolvedTitle"
    :height="height || undefined"
    :show-toolbar="showToolbar"
    :download-name="downloadName || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <SenroMediaPreview
    v-else-if="resolvedType === 'audio' || resolvedType === 'video'"
    :src="src"
    :kind="resolvedType === 'audio' ? 'audio' : 'video'"
    :title="resolvedTitle"
    :height="height || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <SenroFontPreview
    v-else-if="resolvedType === 'font'"
    :src="src"
    :ext="ext || undefined"
    :title="resolvedTitle"
    :height="height || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <SenroHtmlPreview
    v-else-if="resolvedType === 'html'"
    :src="src"
    :title="resolvedTitle"
    :height="height || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <SenroMarkdownPreview
    v-else-if="resolvedType === 'markdown'"
    :src="src"
    :title="resolvedTitle"
    :height="height || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <SenroTextPreview
    v-else-if="resolvedType === 'text'"
    :src="src"
    :title="resolvedTitle"
    :height="height || undefined"
    @load="emit('load')"
    @error="emit('error', $event)"
  />
  <div v-else class="senro-file-preview senro-file-preview--unsupported" role="status">
    <SenroEmpty compact description="暂不支持该文件类型预览（支持图片 / PDF / Office / 音视频 / 字体 / 文本 / Markdown / 网页）" />
  </div>
</template>

<style lang="scss" scoped>
.senro-file-preview {
  width: 100%;
}

.senro-file-preview--image {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 240px;
  padding: var(--size-12);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--fill);

  /* 显式 height 场景（分享页全屏舞台）：去边距贴边充满 */
  &--image-fill {
    min-height: 0;
    padding: 0;
    border: none;
    border-radius: 0;
  }
}

.senro-file-preview__img {
  display: block;
  max-width: 100%;
  max-height: clamp(240px, 52dvh, 640px);
  border-radius: var(--radius-md);
  object-fit: contain;

  /* 显式 height 场景（分享页全屏舞台）：充满容器高度，比例裁剪居中 */
  &--fill {
    width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
  }
}

.senro-file-preview__fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-12);
  padding: var(--size-24);
}

.senro-file-preview__retry {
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

.senro-file-preview--unsupported {
  padding: var(--size-24);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
}
</style>
