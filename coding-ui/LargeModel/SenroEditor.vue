<!--
  业务说明：coding-ui · LargeModel · Editor（Markdown 编辑器，预留 AI 业务拓展插槽）
  - 正文：Markdown 源文本双向绑定（v-model:content）；编辑态 MdEditor / 只读态 MdPreview
  - 工具栏：md-editor-v3 内置（加粗 / 标题 / 列表 / 图片 / 预览等）+ 右侧业务扩展区
  - 插槽：#toolbar-extra（工具栏右侧 AI 按钮等）、#ai（正文上方 AI 面板）、#footer（底部扩展）
  - 图片：props.uploader 由业务注入（云存储直传）；2MB 上限；失败经 upload-error
  - 保存：工具栏保存 / Ctrl+S / 显式 saveText 按钮 → save 事件交业务落库
  - AI：Ctrl+/ 派发 ai-assist（业务决定续写 / 润色编排）；插槽供挂载面板，组件不写死业务
  - 深浅色：优先 props.theme；未传则读 html[data-theme] / prefers-color-scheme
  - 约定：SSR 场景由业务经 ClientOnly 挂载（编辑器依赖 DOM）

  ========== 使用示例 ==========
  <SenroEditor v-model:content="md" :uploader="upload" save-text="保存" @save="onSave" />
  <SenroEditor v-model:content="md" :editable="false" />
  <SenroEditor v-model:content="md">
    <template #toolbar-extra><SenroButton size="small" @click="askAi">AI</SenroButton></template>
    <template #ai>…AI 面板…</template>
  </SenroEditor>
-->
<script lang="ts">
/**
 * md-editor-v3 全局配置（内联于本组件普通 <script> 块，模块加载时执行一次）
 * - 禁 ~ 代码围栏：避免空删除线 ~~~~ 被解析成代码块（块级代码仍用 ```）
 * - 预览区链接：另开浏览器窗口（target=_blank + noopener）
 * - 裁剪上传：本地 cropperjs，避免默认 unpkg CDN 加载失败导致「Cropper is undefined」
 * 注：Datas/SenroMarkdownEditor.vue 持有同款内联配置，两份刻意保持一致——
 * 本组件直接封装 MdEditor / MdPreview，不渲染 SenroMarkdownEditor，互不依赖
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
defineOptions({ name: 'SenroEditor' })

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { MdEditor, MdPreview, NormalToolbar } from 'md-editor-v3'
import type { ExposeParam, ToolbarNames } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import 'md-editor-v3/lib/preview.css'

const props = withDefaults(
  defineProps<{
    /** 文档标题（showTitle 时展示） */
    title?: string
    /** 正文 Markdown 源文本 */
    content?: string
    /** 编辑态（false = 只读呈现：MdPreview，隐藏编辑工具栏） */
    editable?: boolean
    /** 是否展示标题输入框 */
    showTitle?: boolean
    /** 标题占位文案 */
    placeholderTitle?: string
    /** 正文占位文案 */
    placeholderContent?: string
    /** 编辑态保存按钮文案（空串隐藏保存按钮） */
    saveText?: string
    /** 保存中（保存按钮 loading 态） */
    saving?: boolean
    /** 图片上传器（返回云直链；未传时图片按钮可走「添加链接」） */
    uploader?: (file: File) => Promise<string>
    /** 编辑器主题；不传则跟随 html[data-theme] / 系统偏好 */
    theme?: 'light' | 'dark'
  }>(),
  {
    title: '',
    content: '',
    editable: true,
    showTitle: true,
    placeholderTitle: '请输入标题',
    placeholderContent: '请输入正文…（支持 Markdown 语法）',
    saveText: '',
    saving: false,
    uploader: undefined,
    theme: undefined,
  },
)

const emit = defineEmits<{
  'update:title': [value: string]
  'update:content': [value: string]
  save: []
  'upload-error': [message: string]
  /** Ctrl+/ 呼出 AI 帮助（续写 / 润色，业务侧决定编排） */
  'ai-assist': []
}>()

/** 正文双向绑定（对外仍用 v-model:content，与历史调用面一致） */
const markdown = computed({
  get: () => props.content || '',
  set: (value: string) => emit('update:content', value),
})

const computedTitle = computed({
  get: () => props.title,
  set: (value: string) => emit('update:title', value),
})

const editorRef = ref<ExposeParam>()

/* ===== 工具栏（格式 / 列表 / 代码 / 插入 / 保存 / 撤销重做 / 预览 + 删除线） ===== */
const toolbarItems: ToolbarNames[] = [
  'bold',
  'italic',
  'title',
  0,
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
  'revoke',
  'next',
  '-',
  'preview',
  'save',
]

/** 自定义删除线：空选插入 ~~文本~~，避免内置 ~~~~ 被解析成代码围栏 */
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

/* ===== 深浅色 ===== */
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

/* ===== 图片上传：2MB 上限 + 业务云存储链路 ===== */
const IMAGE_SIZE_LIMIT = 2 * 1024 * 1024

async function handleUploadImg(files: File[], callback: (urls: string[]) => void) {
  const urls: string[] = []
  if (!props.uploader) {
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
      const url = await props.uploader(file)
      if (url) urls.push(url)
    } catch (err) {
      console.error('[Editor] 图片上传失败：', err)
      const message = err instanceof Error && err.message ? err.message : `图片 ${file.name} 上传失败，已跳过`
      emit('upload-error', message)
    }
  }
  callback(urls)
}

function onKeydown(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key === '/') {
    event.preventDefault()
    emit('ai-assist')
  }
}
</script>

<template>
  <div
    class="senro-editor"
    :class="{ 'senro-editor--readonly': !editable }"
    @keydown="onKeydown"
  >
    <!-- 可选标题 -->
    <input
      v-if="showTitle"
      :value="computedTitle"
      class="senro-editor__title"
      :placeholder="placeholderTitle"
      :readonly="!editable"
      aria-label="文档标题"
      @input="computedTitle = ($event.target as HTMLInputElement).value"
    />

    <!-- 业务扩展条：AI 插槽 + 显式保存（md 工具栏另有 save 图标） -->
    <div
      v-if="editable && (saveText || $slots['toolbar-extra'])"
      class="senro-editor__chrome"
    >
      <div class="senro-editor__chrome-extra">
        <slot name="toolbar-extra" />
      </div>
      <SenroButton
        v-if="saveText"
        type="primary"
        size="small"
        round
        :loading="saving"
        @click="emit('save')"
      >
        {{ saveText }}
      </SenroButton>
    </div>

    <!-- AI 拓展面板（业务注入：续写 / 润色 / 模型选择等） -->
    <div v-if="$slots.ai" class="senro-editor__ai">
      <slot name="ai" />
    </div>

    <!-- 编辑态：Markdown 源编辑 + 内置工具栏 / 预览 -->
    <MdEditor
      v-if="editable"
      ref="editorRef"
      v-model="markdown"
      class="senro-editor__body"
      :theme="editorTheme"
      :preview="true"
      :html-preview="false"
      :toolbars="toolbarItems"
      :footers="['markdownTotal']"
      :placeholder="placeholderContent"
      :no-prettier="true"
      @on-upload-img="handleUploadImg"
      @on-save="emit('save')"
    >
      <template #defToolbars>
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

    <!-- 只读呈现态：仅预览 -->
    <div v-else class="senro-editor__preview">
      <MdPreview :model-value="markdown" :theme="editorTheme" preview-theme="github" />
    </div>

    <div v-if="$slots.footer" class="senro-editor__footer">
      <slot name="footer" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-editor {
  --md-bk-color: var(--surface);

  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 0;

  &--readonly {
    .senro-editor__preview {
      flex: 1;
      min-height: 0;
    }
  }
}

.senro-editor__title {
  flex-shrink: 0;
  width: 100%;
  margin: 0 0 var(--size-8);
  border: none;
  background: transparent;
  color: var(--title);
  font-family: inherit;
  font-size: var(--fs-24);
  font-weight: 700;
  line-height: var(--lh-32);
  letter-spacing: -0.015em;
  outline: none;

  &::placeholder {
    color: var(--disabled-text, var(--secondary-text));
    opacity: 0.55;
  }
}

/* 业务扩展条（AI 插槽 + 保存）：钉在 md 工具栏上方 */
.senro-editor__chrome {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
  gap: var(--size-8);
  padding: var(--size-4) var(--size-4) var(--size-8);
}

.senro-editor__chrome-extra {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  margin-right: auto;
}

.senro-editor__ai {
  flex-shrink: 0;
  min-height: 0;
}

.senro-editor__body {
  flex: 1 1 0;
  min-height: 0;

  :deep(.md-editor) {
    height: 100%;
    border: none;
    border-radius: 0;
  }

  /* puffseed：工具栏不随正文滚动（md-editor 内部已分栏；强化粘性兜底） */
  :deep(.md-editor-toolbar-wrapper) {
    flex-shrink: 0;
    position: sticky;
    top: 0;
    z-index: 2;
    background: var(--surface-raised, var(--surface));
  }
}

.senro-editor__preview {
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
  padding: var(--size-16) var(--size-20);
  background: var(--surface);
}

.senro-editor__footer {
  flex-shrink: 0;
}
</style>
