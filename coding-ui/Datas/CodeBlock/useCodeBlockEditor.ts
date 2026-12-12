/**
 * CodeBlock · contenteditable 读写 / 粘贴 / 缩进 / 滚动同步
 */
import { nextTick, onMounted, ref, watch, type Ref } from 'vue'
import type { CodeBlockIndentMode } from './types'

export function useCodeBlockEditor(options: {
  getCode: () => string
  setCode: (value: string) => void
  modelValue: Ref<string>
  readonly: Ref<boolean>
  disabled: Ref<boolean>
  indentMode: Ref<CodeBlockIndentMode>
  indentWidth: Ref<number>
  highlightActive: Ref<boolean>
}) {
  const {
    getCode,
    setCode,
    modelValue,
    readonly,
    disabled,
    indentMode,
    indentWidth,
    highlightActive,
  } = options

  const gutterRef = ref<HTMLElement | null>(null)
  const editorRef = ref<HTMLElement | null>(null)
  const highlightRef = ref<HTMLElement | null>(null)
  let syncingFromModel = false

  function isEditorDomEmpty(el: HTMLElement): boolean {
    const meaningful = Array.from(el.childNodes).filter((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        return (node.textContent || '').length > 0
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return false
      const child = node as HTMLElement
      const tag = child.tagName
      if (tag === 'BR') return false
      if (tag === 'DIV' || tag === 'P' || tag === 'SPAN') return !isEditorDomEmpty(child)
      return true
    })
    return meaningful.length === 0
  }

  function clearEditorDom(el: HTMLElement) {
    if (el.innerHTML === '') return
    syncingFromModel = true
    el.innerHTML = ''
    syncingFromModel = false
  }

  function readEditorText(el: HTMLElement): string {
    if (isEditorDomEmpty(el)) return ''
    return (el.innerText || '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ')
  }

  function writeEditorText(value: string) {
    const el = editorRef.value
    if (!el) return
    const next = value || ''
    if (readEditorText(el) === next) {
      if (!next) clearEditorDom(el)
      return
    }
    syncingFromModel = true
    if (!next) el.innerHTML = ''
    else el.textContent = next
    syncingFromModel = false
  }

  function handleScroll() {
    const editor = editorRef.value
    if (!editor) return
    if (gutterRef.value) gutterRef.value.scrollTop = editor.scrollTop
    if (highlightRef.value) {
      highlightRef.value.scrollTop = editor.scrollTop
      highlightRef.value.scrollLeft = editor.scrollLeft
    }
  }

  function handleEditorInput() {
    if (syncingFromModel) return
    const el = editorRef.value
    if (!el) return
    const text = readEditorText(el)
    setCode(text)
    if (!text) clearEditorDom(el)
  }

  function handlePaste(event: ClipboardEvent) {
    if (readonly.value || disabled.value) return
    event.preventDefault()
    const pasted = event.clipboardData?.getData('text/plain') ?? ''
    if (!pasted) return
    const el = editorRef.value
    if (!el) return
    const ok = document.execCommand('insertText', false, pasted)
    handleEditorInput()
    if (!ok) {
      const current = readEditorText(el)
      const next = current ? `${current}${pasted}` : pasted
      setCode(next)
      writeEditorText(next)
    }
    void nextTick(() => handleScroll())
  }

  function handleKeydown(event: KeyboardEvent) {
    if (readonly.value || disabled.value) return
    if (event.isComposing) return
    if (event.key === 'Tab') {
      event.preventDefault()
      const indent = indentMode.value === 'tab' ? '\t' : ' '.repeat(indentWidth.value)
      document.execCommand('insertText', false, indent)
      handleEditorInput()
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      document.execCommand('insertText', false, '\n')
      handleEditorInput()
    }
  }

  function handleAutoIndent(closeMenus?: () => void) {
    if (readonly.value || disabled.value) return
    const unit = indentMode.value === 'tab' ? '\t' : ' '.repeat(indentWidth.value)
    const next = getCode()
      .split('\n')
      .map((line) => {
        const match = line.match(/^(\s*)(.*)$/)
        if (!match) return line
        const [, leading = '', rest = ''] = match
        if (!rest) return ''
        const spaces = leading.replace(/\t/g, ' '.repeat(indentWidth.value)).length
        const level = Math.round(spaces / indentWidth.value)
        return `${unit.repeat(level)}${rest}`
      })
      .join('\n')
    setCode(next)
    void nextTick(() => writeEditorText(next))
    closeMenus?.()
  }

  watch(
    () => modelValue.value,
    (value) => {
      void nextTick(() => writeEditorText(value || ''))
    },
  )

  onMounted(() => {
    writeEditorText(modelValue.value || '')
  })

  watch(highlightActive, () => {
    void nextTick(() => handleScroll())
  })

  return {
    gutterRef,
    editorRef,
    highlightRef,
    handleScroll,
    handleEditorInput,
    handlePaste,
    handleKeydown,
    handleAutoIndent,
    writeEditorText,
  }
}
