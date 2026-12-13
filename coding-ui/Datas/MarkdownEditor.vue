<!--
  业务说明：coding-ui · 全局【Markdown 编辑器】组件（md-editor-v3 封装）
  - 形态：顶部模式条（Tabs segmented：编辑 / 对比 / 预览）+ 编辑器 / 预览主体
  - 三态：编辑 = 仅内容区；对比 = 左编辑右实时预览；预览 = 单独预览区（MdPreview）
  - 工具栏：格式 / 列表 / 插入 / 保存 / 撤销重做 / 预览 + 自定义导入 / 导出小图标（defToolbars）
  - 快捷键：md-editor-v3 内置（Ctrl+B 加粗 / Ctrl+I 斜体 / Ctrl+1~6 标题 /
    Ctrl+Shift+S 删除线 / Ctrl+U 无序列表 / Ctrl+O 有序列表 / Ctrl+S 保存 等）
  - 删除线：空选时内置会插入 ~~~~，CommonMark 会把 ≥3 个连续 ~ 解析成代码围栏；
    本组件用自定义工具栏 + 禁 ~ 围栏，保证预览为删除线而非代码块
  - 预览链接：点击后另开浏览器窗口（target=_blank + rel=noopener noreferrer）
  - 图片下拉三态：添加链接（URL 插图弹窗）/ 上传图片 / 裁剪上传（本地 cropperjs）；
    后两者经 uploadImage prop 直传云存储，2MB 上限；失败 / 超限 / 未配置经 upload-error 提示
  - 云端联动：v-model 双向绑定内容（由业务经云函数落文档型数据库），save 事件供业务提交落库
  - 深浅色：优先 props.theme；未传则读 html[data-theme] / prefers-color-scheme（无业务 composable 依赖）
  - 约定：SSR 场景由业务经 ClientOnly 挂载（编辑器依赖 DOM）

  ========== 使用示例 ==========
  <MarkdownEditor v-model="content" placeholder="请输入…" :height="420" :upload-image="uploadImage" @save="onSave" @upload-error="notify" />
  <MarkdownEditor v-model="content" theme="dark" class="page__editor" />
-->
<script lang="ts">
/**
 * md-editor-v3 全局配置（内联于本组件普通 <script> 块，模块加载时执行一次）
 * - 禁 ~ 代码围栏：避免空删除线 ~~~~ 被解析成代码块（块级代码仍用 ```）
 * - 预览区链接：另开浏览器窗口（target=_blank + noopener）
 * - 裁剪上传：本地 cropperjs，避免默认 unpkg CDN 加载失败导致「Cropper is undefined」
 * 注：LargeModel/Editor.vue（独立封装 MdEditor）持有同款内联配置，
 * 两份刻意保持一致——各自单文件自包含、互不依赖
 */
import Cropper from 'cropperjs'
import { config } from 'md-editor-v3'
import type markdownit from 'markdown-it'
import 'cropperjs/dist/cropper.css'

/** 预览链接统一新窗口打开 */
function patchPreviewLinks(md: markdownit) {
  const defaultOpen =
    md.renderer.rules.link_open ||
    ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx]
    const targetIdx = token.attrIndex('target')
    if (targetIdx < 0) token.attrPush(['target', '_blank'])
    else token.attrs![targetIdx][1] = '_blank'

    const relIdx = token.attrIndex('rel')
    const relValue = 'noopener noreferrer'
    if (relIdx < 0) token.attrPush(['rel', relValue])
    else token.attrs![relIdx][1] = relValue

    return defaultOpen(tokens, idx, options, env, self)
  }
}

config({
  editorExtensions: {
    cropper: {
      instance: Cropper,
    },
  },
  markdownItConfig(md) {
    patchPreviewLinks(md)

    const rules = (
      md.block.ruler as unknown as { __rules__: Array<{ name: string; fn: (...args: never[]) => boolean }> }
    ).__rules__
    const fence = rules?.find((rule) => rule.name === 'fence')
    if (!fence) return
    const originalFence = fence.fn
    md.block.ruler.at('fence', (state, startLine, endLine, silent) => {
      const pos = state.bMarks[startLine] + state.tShift[startLine]
      if (pos < state.eMarks[startLine] && state.src.charCodeAt(pos) === 0x7e) return false
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (originalFence as any)(state, startLine, endLine, silent)
    })
  },
})
</script>

<script setup lang="ts">
import Tabs from '../Navigations/Tabs.vue'
defineOptions({ name: 'MarkdownEditor' })

import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { MdEditor, MdPreview, NormalToolbar } from 'md-editor-v3'
import type { ExposeParam, ToolbarNames } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import 'md-editor-v3/lib/preview.css'

/** 内容（Markdown 源文本；存量 HTML 内容可正常预览渲染，编辑建议重写为 Markdown） */
const content = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 占位提示 */
    placeholder?: string
    /**
     * 编辑器高度（px）；不传则撑满父容器（需父级有明确高度，如 flex:1）
     */
    height?: number
    /**
     * 图片上传业务链路（云存储直传，返回公网可读 URL）
     * 未传时工具栏保留图片按钮但不执行上传（由业务决定是否传入）
     */
    uploadImage?: (file: File) => Promise<string>
    /** 编辑器主题；不传则跟随 html[data-theme] / 系统偏好 */
    theme?: 'light' | 'dark'
  }>(),
  {
    placeholder: '请输入内容…（支持 Markdown 语法与快捷键）',
    height: undefined,
    uploadImage: undefined,
    theme: undefined,
  },
)

/** 固定高度用 px；未传 height 时不写内联高度，由 --fill 的 flex 撑满 */
const editorBodyStyle = computed(() =>
  props.height != null ? { height: `${props.height}px` } : undefined,
)

const emit = defineEmits<{
  /** 工具栏保存按钮 / Ctrl+S（业务提交落库） */
  save: []
  /** 图片上传失败 / 超限（业务 toast 提示） */
  'upload-error': [message: string]
}>()

/* ===== 编辑 / 对比 / 预览 三态（Tabs segmented） ===== */
type MarkdownViewMode = 'edit' | 'compare' | 'preview'

const viewMode = ref<MarkdownViewMode>('compare')

const viewModeOptions = [
  { value: 'edit', label: '编辑' },
  { value: 'compare', label: '对比' },
  { value: 'preview', label: '预览' },
]

/**
 * md-editor 的 preview prop 仅作初始值，切换不生效；
 * 对比态需调实例 togglePreview(true) 激活工具栏「预览」并打开右侧实时预览
 */
const editorRef = ref<ExposeParam>()

async function syncComparePreview(mode: MarkdownViewMode) {
  await nextTick()
  const editor = editorRef.value
  if (!editor) return
  editor.toggleHtmlPreview(false)
  editor.togglePreview(mode === 'compare')
}

watch(viewMode, (mode) => {
  void syncComparePreview(mode)
})

onMounted(async () => {
  await nextTick()
  void syncComparePreview(viewMode.value)
  // 工具栏「预览」眼睛与分类按钮双向同步：点眼睛开/关 ↔ 对比 / 编辑
  editorRef.value?.on('preview', (status: boolean) => {
    if (status && viewMode.value !== 'compare') viewMode.value = 'compare'
    else if (!status && viewMode.value === 'compare') viewMode.value = 'edit'
  })
})

/* ===== 工具栏（格式 / 列表 / 代码 / 插入 / 保存 / 撤销重做 / 预览 + 导入0 / 导出1 / 删除线2） ===== */
const toolbarItems: ToolbarNames[] = [
  'bold',
  'italic',
  'title',
  2,
  '-',
  'quote',
  'unorderedList',
  'orderedList',
  'task',
  '-',
  'codeRow',
  'code',
  '-',
  'link',
  'image',
  'table',
  '-',
  'save',
  'revoke',
  'next',
  '-',
  'preview',
  0,
  1,
]

/** 自定义删除线：空选插入 ~~文本~~（选中「文本」），避免内置 ~~~~ 被解析成代码围栏 */
function handleStrikeThrough() {
  editorRef.value?.insert((selectedText) => {
    const body = selectedText || '文本'
    return {
      targetValue: `~~${body}~~`,
      select: true,
      deviationStart: 2,
      deviationEnd: -2,
    }
  })
}

/* ===== 深浅色：优先 props.theme；否则读 html[data-theme] / 系统偏好 ===== */
function readDomTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'dark' || attr === 'light') return attr
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const autoTheme = ref<'light' | 'dark'>('light')
let themeObserver: MutationObserver | null = null

onMounted(() => {
  autoTheme.value = readDomTheme()
  if (typeof document === 'undefined') return
  themeObserver = new MutationObserver(() => {
    autoTheme.value = readDomTheme()
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  themeObserver = null
})

const editorTheme = computed(() => props.theme ?? autoTheme.value)

/* ===== 导入 / 导出（纯前端文本流，内容仍由业务落库） ===== */
const importInput = ref<HTMLInputElement | null>(null)

function triggerImport() {
  importInput.value?.click()
}

async function handleImportFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // 重置以便连续导入同一文件
  input.value = ''
  if (!file) return
  content.value = await file.text()
}

function handleExport() {
  const blob = new Blob([content.value], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${new Date().toISOString().slice(0, 10)}.md`
  anchor.click()
  URL.revokeObjectURL(url)
}

/* ===== 图片上传：2MB 上限 + 业务云存储链路 ===== */
const IMAGE_SIZE_LIMIT = 2 * 1024 * 1024

async function handleUploadImg(files: File[], callback: (urls: string[]) => void) {
  const urls: string[] = []
  if (!props.uploadImage) {
    emit('upload-error', '当前未配置图片上传，请使用「添加链接」插入图片地址')
    callback(urls)
    return
  }
  for (const file of files) {
    if (file.size > IMAGE_SIZE_LIMIT) {
      emit('upload-error', `图片 ${file.name} 超过 2MB，已跳过`)
      continue
    }
    try {
      const url = await props.uploadImage(file)
      if (url) urls.push(url)
    } catch (err) {
      console.error('[MarkdownEditor] 图片上传失败：', err)
      const message = err instanceof Error && err.message ? err.message : `图片 ${file.name} 上传失败，已跳过`
      emit('upload-error', message)
    }
  }
  callback(urls)
}
</script>

<template>
  <div class="senro-md-editor" :class="{ 'senro-md-editor--fill': height == null }">
    <!-- 模式条：分类按钮切换编辑 / 对比 / 预览 -->
    <div class="senro-md-editor__bar">
      <Tabs
        v-model="viewMode"
        variant="segmented"
        size="small"
        aria-label="编辑器视图模式"
        :items="viewModeOptions"
      />
      <!-- 隐藏文件选择：由工具栏「导入」图标触发 -->
      <input ref="importInput" type="file" accept=".md,.markdown,.txt" hidden @change="handleImportFile" />
    </div>

    <!-- 编辑 / 对比：md-editor 主体（对比态经 togglePreview 激活右侧实时预览；v-show 保留编辑态） -->
    <MdEditor
      ref="editorRef"
      v-show="viewMode !== 'preview'"
      v-model="content"
      class="senro-md-editor__body"
      :theme="editorTheme"
      :preview="false"
      :html-preview="false"
      :toolbars="toolbarItems"
      :footers="['markdownTotal']"
      :placeholder="placeholder"
      :no-prettier="true"
      :style="editorBodyStyle"
      @on-upload-img="handleUploadImg"
      @on-save="emit('save')"
    >
      <!-- 自定义工具栏：0=导入、1=导出、2=删除线（避免内置空选 ~~~~ → 代码围栏） -->
      <template #defToolbars>
        <NormalToolbar title="导入" @onClick="triggerImport">
          <svg class="md-editor-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3v10m0 0 3.5-3.5M12 13 8.5 9.5M5 17.5v1A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-1"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </NormalToolbar>
        <NormalToolbar title="导出" @onClick="handleExport">
          <svg class="md-editor-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 14V4m0 0 3.5 3.5M12 4 8.5 7.5M5 17.5v1A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5v-1"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </NormalToolbar>
        <NormalToolbar title="删除线" @onClick="handleStrikeThrough">
          <svg class="md-editor-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path d="M4 12h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
          </svg>
        </NormalToolbar>
      </template>
    </MdEditor>

    <!-- 预览：单独预览区（仅渲染，无编辑工具栏） -->
    <div
      v-show="viewMode === 'preview'"
      class="senro-md-editor__preview"
      :style="editorBodyStyle"
    >
      <MdPreview :model-value="content" :theme="editorTheme" preview-theme="github" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-md-editor {
  /* 对齐站点 Token：编辑器底色 / 主题色随深浅色外观联动 */
  --md-bk-color: var(--surface);

  display: flex;
  flex-direction: column;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;

  /* 撑满父容器：模式条占位后，主体 flex 吃掉剩余高度 */
  &--fill {
    height: 100%;
    min-height: 0;

    .senro-md-editor__body,
    .senro-md-editor__preview {
      flex: 1 1 0;
      min-height: 0;
    }
  }

  &__bar {
    display: flex;
    align-items: center;
    gap: var(--size-12);
    padding: var(--size-8) var(--size-12);
    background: var(--surface);
    border-bottom: var(--border-1) solid var(--border);
  }

  &__body {
    flex: 1;
    min-height: 0;

    /* 主体边框由外层容器承载，去除编辑器自带圆角冲突 */
    :deep(.md-editor) {
      border: none;
      border-radius: 0;
    }
  }

  &__preview {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: var(--size-16) var(--size-20);
    background: var(--surface);
  }
}
</style>
