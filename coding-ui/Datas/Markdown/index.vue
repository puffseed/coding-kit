<!--
  业务说明：coding-ui · 全局【Markdown 编辑器】（纯手写，零 md-editor-v3）
  - 形态：顶部模式条（Tabs slider：编辑 / 对比 / 预览）+ 工具栏 + 主体
  - 编辑区：原生 textarea；预览：本目录 renderMarkdown 轻量渲染
  - 工具栏：加粗 / 斜体 / 删除线 / 标题 / 引用 / 列表 / 代码 / 链接 / 图片 /
    表格 / 保存 / 导入 / 导出（选区改写参考 cm-md-editor / SimpleMDE 思路）
  - 快捷键：Ctrl/Cmd+B 加粗 · Ctrl/Cmd+I 斜体 · Ctrl/Cmd+S 保存
  - 图片：本地选择经 uploadImage 上传后插入；未配置时提示 upload-error
  - v-model 双向绑定 Markdown 源；theme 可选，缺省跟随站点外观

  ========== 使用示例 ==========
  <SeedMarkdown v-model="content" placeholder="请输入…" :height="420" :upload-image="uploadImage" @save="onSave" @upload-error="notify" />
  <SeedMarkdown v-model="content" theme="dark" />
-->
<script lang="ts">
export type { MarkdownViewMode } from './types'
</script>

<script setup lang="ts">
import SeedTabs from '../../Navigations/Tabs/index.vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { renderMarkdown } from './renderMarkdown'
import { insertSnippet, prefixLine, wrapSelection } from './useMarkdownToolbar'
import type { MarkdownViewMode } from './types'

defineOptions({ name: 'SeedMarkdown' })

const content = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    placeholder?: string
    /** 编辑器高度（px）；不传则撑满父容器 */
    height?: number
    /** 图片上传（返回公网 URL）；未传则本地选图会 upload-error */
    uploadImage?: (file: File) => Promise<string>
    theme?: 'light' | 'dark'
  }>(),
  {
    placeholder: '请输入内容…（支持 Markdown 语法与快捷键）',
    height: undefined,
    uploadImage: undefined,
    theme: undefined,
  },
)

const emit = defineEmits<{
  save: []
  'upload-error': [message: string]
}>()

const viewMode = ref<MarkdownViewMode>('compare')
const viewModeOptions = [
  { name: 'edit', label: '编辑' },
  { name: 'compare', label: '对比' },
  { name: 'preview', label: '预览' },
]

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const importInput = ref<HTMLInputElement | null>(null)
const imageInput = ref<HTMLInputElement | null>(null)

const IMAGE_SIZE_LIMIT = 2 * 1024 * 1024

const editorBodyStyle = computed(() =>
  props.height != null ? { height: `${props.height}px` } : undefined,
)

const previewHtml = computed(() => renderMarkdown(content.value || ''))

const charCount = computed(() => (content.value || '').length)

/* ===== 主题 ===== */
function readDomTheme(): 'light' | 'dark' {
  if (typeof document === 'undefined') return 'light'
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'dark' || attr === 'light') return attr
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const autoTheme = ref<'light' | 'dark'>('light')
let themeObserver: MutationObserver | null = null

const editorTheme = computed(() => props.theme ?? autoTheme.value)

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

/* ===== 选区改写 ===== */
async function applyEdit(result: { value: string; selectionStart: number; selectionEnd: number }) {
  content.value = result.value
  await nextTick()
  const el = textareaRef.value
  if (!el) return
  el.focus()
  el.setSelectionRange(result.selectionStart, result.selectionEnd)
}

function withSelection(
  mutate: (value: string, start: number, end: number) => { value: string; selectionStart: number; selectionEnd: number },
) {
  const el = textareaRef.value
  if (!el) return
  void applyEdit(mutate(el.value, el.selectionStart, el.selectionEnd))
}

function onBold() {
  withSelection((v, s, e) => wrapSelection(v, s, e, '**', '**', '加粗文本'))
}
function onItalic() {
  withSelection((v, s, e) => wrapSelection(v, s, e, '*', '*', '斜体文本'))
}
function onStrike() {
  withSelection((v, s, e) => wrapSelection(v, s, e, '~~', '~~', '删除线'))
}
function onHeading() {
  withSelection((v, s, e) => prefixLine(v, s, e, '## '))
}
function onQuote() {
  withSelection((v, s, e) => prefixLine(v, s, e, '> '))
}
function onUl() {
  withSelection((v, s, e) => prefixLine(v, s, e, '- '))
}
function onOl() {
  withSelection((v, s, e) => prefixLine(v, s, e, '1. '))
}
function onInlineCode() {
  withSelection((v, s, e) => wrapSelection(v, s, e, '`', '`', 'code'))
}
function onCodeBlock() {
  withSelection((v, s, e) =>
    insertSnippet(v, s, e, `\n\`\`\`\n${v.slice(s, e) || 'code'}\n\`\`\`\n`, 5),
  )
}
function onLink() {
  withSelection((v, s, e) => {
    const selected = v.slice(s, e) || '链接文案'
    return wrapSelection(v, s, e, '[', '](https://)', selected)
  })
}
function onTable() {
  withSelection((v, s, e) =>
    insertSnippet(v, s, e, '\n| 列1 | 列2 |\n| --- | --- |\n| 内容 | 内容 |\n'),
  )
}

function triggerImage() {
  imageInput.value?.click()
}

async function handleImageFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!props.uploadImage) {
    emit('upload-error', '当前未配置图片上传，请手动插入 ![说明](图片地址)')
    return
  }
  if (file.size > IMAGE_SIZE_LIMIT) {
    emit('upload-error', `图片 ${file.name} 超过 2MB，已跳过`)
    return
  }
  try {
    const url = await props.uploadImage(file)
    if (!url) return
    withSelection((v, s, e) => insertSnippet(v, s, e, `![${file.name}](${url})`))
  } catch (err) {
    const message = err instanceof Error && err.message ? err.message : `图片 ${file.name} 上传失败`
    emit('upload-error', message)
  }
}

function triggerImport() {
  importInput.value?.click()
}

async function handleImportFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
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

function onSave() {
  emit('save')
}

function onKeydown(event: KeyboardEvent) {
  const mod = event.metaKey || event.ctrlKey
  if (!mod) return
  const key = event.key.toLowerCase()
  if (key === 'b') {
    event.preventDefault()
    onBold()
  } else if (key === 'i') {
    event.preventDefault()
    onItalic()
  } else if (key === 's') {
    event.preventDefault()
    onSave()
  }
}
</script>

<template>
  <div
    class="senro-md-editor"
    :class="{
      'senro-md-editor--fill': height == null,
      'senro-md-editor--dark': editorTheme === 'dark',
    }"
  >
    <div class="senro-md-editor__bar">
      <SeedTabs
        v-model="viewMode"
        variant="slider"
        size="small"
        aria-label="编辑器视图模式"
        :items="viewModeOptions"
      />
      <input ref="importInput" type="file" accept=".md,.markdown,.txt" hidden @change="handleImportFile">
      <input ref="imageInput" type="file" accept="image/*" hidden @change="handleImageFile">
    </div>

    <div
      v-show="viewMode !== 'preview'"
      class="senro-md-editor__toolbar"
      role="toolbar"
      aria-label="Markdown 工具栏"
    >
      <button type="button" class="senro-md-editor__tool" title="加粗" @click="onBold">B</button>
      <button type="button" class="senro-md-editor__tool" title="斜体" @click="onItalic"><i>I</i></button>
      <button type="button" class="senro-md-editor__tool" title="删除线" @click="onStrike"><s>S</s></button>
      <span class="senro-md-editor__sep" />
      <button type="button" class="senro-md-editor__tool" title="标题" @click="onHeading">H</button>
      <button type="button" class="senro-md-editor__tool" title="引用" @click="onQuote">“</button>
      <button type="button" class="senro-md-editor__tool" title="无序列表" @click="onUl">•</button>
      <button type="button" class="senro-md-editor__tool" title="有序列表" @click="onOl">1.</button>
      <span class="senro-md-editor__sep" />
      <button type="button" class="senro-md-editor__tool" title="行内代码" @click="onInlineCode">Code</button>
      <button type="button" class="senro-md-editor__tool" title="代码块" @click="onCodeBlock">Block</button>
      <button type="button" class="senro-md-editor__tool" title="链接" @click="onLink">Link</button>
      <button type="button" class="senro-md-editor__tool" title="图片" @click="triggerImage">Img</button>
      <button type="button" class="senro-md-editor__tool" title="表格" @click="onTable">Table</button>
      <span class="senro-md-editor__sep" />
      <button type="button" class="senro-md-editor__tool" title="保存" @click="onSave">保存</button>
      <button type="button" class="senro-md-editor__tool" title="导入" @click="triggerImport">导入</button>
      <button type="button" class="senro-md-editor__tool" title="导出" @click="handleExport">导出</button>
    </div>

    <div class="senro-md-editor__main" :style="editorBodyStyle">
      <div
        v-show="viewMode !== 'preview'"
        class="senro-md-editor__pane senro-md-editor__pane--edit"
        :class="{ 'senro-md-editor__pane--half': viewMode === 'compare' }"
      >
        <textarea
          ref="textareaRef"
          v-model="content"
          class="senro-md-editor__textarea"
          :placeholder="placeholder"
          spellcheck="false"
          @keydown="onKeydown"
        />
      </div>

      <div
        v-show="viewMode !== 'edit'"
        class="senro-md-editor__pane senro-md-editor__pane--preview"
        :class="{ 'senro-md-editor__pane--half': viewMode === 'compare' }"
      >
        <div class="senro-md-html" v-html="previewHtml" />
      </div>
    </div>

    <div class="senro-md-editor__footer">
      <span>{{ charCount }} 字符</span>
    </div>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
<style lang="scss" src="./mdHtml.scss"></style>
