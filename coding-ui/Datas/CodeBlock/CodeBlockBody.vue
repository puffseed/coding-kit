<!--
  CodeBlock 正文：行号 gutter + 高亮叠加层 + contenteditable
-->
<script setup lang="ts">
import type { CSSProperties } from 'vue'

defineOptions({ name: 'CodeBlockBody' })

defineProps<{
  collapsed: boolean
  bodyStyle: CSSProperties
  showLineNumbers: boolean
  lineNumbers: number[]
  highlightActive: boolean
  wordWrap: boolean
  highlightStyle: CSSProperties
  highlightedHtml: string
  code: string
  readonly: boolean
  disabled: boolean
  editorStyle: CSSProperties
  placeholder: string
}>()

const emit = defineEmits<{
  editorInput: []
  scroll: []
  keydown: [event: KeyboardEvent]
  paste: [event: ClipboardEvent]
}>()

/** 由父级 composable 持有的 DOM 引用（双向）；赋值须在 script，避免模板自动解包 */
const gutterRef = defineModel<HTMLElement | null>('gutterRef', { default: null })
const highlightRef = defineModel<HTMLElement | null>('highlightRef', { default: null })
const editorRef = defineModel<HTMLElement | null>('editorRef', { default: null })

function setGutterRef(el: Element | null) {
  gutterRef.value = (el as HTMLElement | null) || null
}
function setHighlightRef(el: Element | null) {
  highlightRef.value = (el as HTMLElement | null) || null
}
function setEditorRef(el: Element | null) {
  editorRef.value = (el as HTMLElement | null) || null
}
</script>

<template>
  <div v-show="!collapsed" class="senro-code-block__body" :style="bodyStyle">
    <div
      v-if="showLineNumbers"
      :ref="setGutterRef"
      class="senro-code-block__gutter"
      aria-hidden="true"
    >
      <span v-for="n in lineNumbers" :key="n" class="senro-code-block__line-no">{{ n }}</span>
    </div>
    <div class="senro-code-block__code-pane">
      <pre
        v-if="highlightActive"
        :ref="setHighlightRef"
        class="senro-code-block__highlight"
        :class="{ 'is-wrap': wordWrap }"
        :style="highlightStyle"
        aria-hidden="true"
        v-html="highlightedHtml"
      />
      <pre
        :ref="setEditorRef"
        class="senro-code-block__editor"
        :class="{
          'is-wrap': wordWrap,
          'is-empty': !code,
          'is-readonly': readonly || disabled,
          'is-highlighting': highlightActive,
        }"
        :contenteditable="!(readonly || disabled)"
        :style="editorStyle"
        :data-placeholder="placeholder"
        role="textbox"
        aria-multiline="true"
        aria-label="代码内容"
        spellcheck="false"
        @input="emit('editorInput')"
        @scroll="emit('scroll')"
        @keydown="emit('keydown', $event)"
        @paste="emit('paste', $event)"
      />
    </div>
  </div>
</template>
