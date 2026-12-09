<!--
  业务说明：coding-ui · 全局【代码块】组件（CodeBlock）
  - 语雀风格：标题栏（折叠 / 名称 / 语言 / 风格 / 复制 / 更多）+ 行号 gutter + 等宽 textarea
  - 默认仅显示折叠三角；悬停 / 聚焦 / 菜单打开时展开标题栏控件
  - 悬停时标题栏底边中点出现「隐藏标题栏」；隐藏后顶边中点可再展开，专显代码区
  - 语言 / 风格 / 更多：悬停触发 Teleport + fixed 浮层（关闭延时防闪断）
  - 不做 token 级语法高亮；主题仅切换编辑区底色 / 字色 / 行号色（CSS 变量）
  - 编辑区：contenteditable（plaintext-only），禁止原生 textarea，无右下角拖拽柄
  - 受控：v-model 正文；可选 v-model:title / language / theme

  ========== 使用示例 ==========
  <SenroCodeBlock
    v-model="code"
    language="JSON"
    :min-rows="3"
    :max-rows="20"
    placeholder="请输入代码"
  />
-->
<!-- puffseed：普通 script 承载可导出常量 / 类型（script setup 禁止 export const） -->
<script lang="ts">
/** 语言选项 */
export interface SenroCodeBlockLanguage {
  value: string
  label: string
}

/** 风格主题 */
export type SenroCodeBlockTheme =
  | 'puffseed-light-pro'
  | 'puffseed-light'
  | 'bracket-lights-pro'
  | 'one-dark-pro'
  | 'night-owl'
  | 'darcula'

/** 缩进模式 */
export type SenroCodeBlockIndentMode = 'space' | 'tab'

/**
 * 内置语言表（Plain Text 置顶，其余按展示名排序）
 * - 前端：HTML / CSS / SCSS / Less / JS / TS / JSX / TSX / Vue / React / Svelte / JSON …
 * - 后端：Java / Go / Python / PHP / C# / Rust / Ruby / Kotlin / Scala / Node / SQL …
 * - 运维 / 配置：Bash / PowerShell / Dockerfile / Nginx / YAML / TOML / Ini / GraphQL …
 */
export const SENRO_CODE_BLOCK_LANGUAGES: SenroCodeBlockLanguage[] = [
  { value: 'plaintext', label: 'Plain Text' },
  { value: 'abap', label: 'ABAP' },
  { value: 'agda', label: 'Agda' },
  { value: 'angular', label: 'Angular' },
  { value: 'arkts', label: 'ArkTS' },
  { value: 'asm', label: 'Asm' },
  { value: 'bash', label: 'Bash' },
  { value: 'basic', label: 'Basic' },
  { value: 'c', label: 'C' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'clojure', label: 'Clojure' },
  { value: 'css', label: 'CSS' },
  { value: 'dart', label: 'Dart' },
  { value: 'dockerfile', label: 'Dockerfile' },
  { value: 'elixir', label: 'Elixir' },
  { value: 'erlang', label: 'Erlang' },
  { value: 'go', label: 'Go' },
  { value: 'graphql', label: 'GraphQL' },
  { value: 'groovy', label: 'Groovy' },
  { value: 'haskell', label: 'Haskell' },
  { value: 'html', label: 'HTML' },
  { value: 'ini', label: 'Ini' },
  { value: 'java', label: 'Java' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'json', label: 'JSON' },
  { value: 'jsx', label: 'JSX' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'less', label: 'Less' },
  { value: 'lua', label: 'Lua' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'nginx', label: 'Nginx' },
  { value: 'nodejs', label: 'Node.js' },
  { value: 'objectivec', label: 'Objective-C' },
  { value: 'perl', label: 'Perl' },
  { value: 'php', label: 'PHP' },
  { value: 'powershell', label: 'PowerShell' },
  { value: 'protobuf', label: 'Protobuf' },
  { value: 'python', label: 'Python' },
  { value: 'r', label: 'R' },
  { value: 'react', label: 'React' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'rust', label: 'Rust' },
  { value: 'sass', label: 'Sass' },
  { value: 'scala', label: 'Scala' },
  { value: 'scss', label: 'SCSS' },
  { value: 'shell', label: 'Shell' },
  { value: 'solidity', label: 'Solidity' },
  { value: 'sql', label: 'SQL' },
  { value: 'svelte', label: 'Svelte' },
  { value: 'swift', label: 'Swift' },
  { value: 'toml', label: 'TOML' },
  { value: 'tsx', label: 'TSX' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'vue', label: 'Vue' },
  { value: 'wasm', label: 'WebAssembly' },
  { value: 'xml', label: 'XML' },
  { value: 'yaml', label: 'YAML' },
]

/** 内置风格表 */
export const SENRO_CODE_BLOCK_THEMES: Array<{ value: SenroCodeBlockTheme; label: string }> = [
  { value: 'puffseed-light-pro', label: 'puffseed Light Pro' },
  { value: 'puffseed-light', label: 'puffseed Light' },
  { value: 'bracket-lights-pro', label: 'Bracket Lights Pro' },
  { value: 'one-dark-pro', label: 'One Dark Pro' },
  { value: 'night-owl', label: 'Night Owl' },
  { value: 'darcula', label: 'Darcula' },
]
</script>

<script setup lang="ts">
defineOptions({ name: 'SenroCodeBlock' })

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type CSSProperties,
} from 'vue'

const FONT_SIZE_OPTIONS = [12, 13, 14, 15, 16] as const
const INDENT_WIDTH_OPTIONS = [2, 4, 8] as const

const props = withDefaults(
  defineProps<{
    /** 代码正文 */
    modelValue?: string
    /** 代码块名称 */
    title?: string
    /** 语言（value，大小写不敏感匹配） */
    language?: string
    /** 风格主题 */
    theme?: SenroCodeBlockTheme
    /** 占位文案 */
    placeholder?: string
    /** 名称输入占位 */
    titlePlaceholder?: string
    /** 最小行数（空内容时的保底高度） */
    minRows?: number
    /** 最大行数（未设 maxHeightPx 时生效；超出后内部滚动） */
    maxRows?: number
    /**
     * 编辑区最大高度（px）
     * - 传入后优先于 maxRows：内容增高至该值后出现浏览器纵向滚动条
     * - 例如导入弹窗传 360
     */
    maxHeightPx?: number
    /** 只读 */
    readonly?: boolean
    /** 禁用 */
    disabled?: boolean
    /**
     * 浮层 z-index
     * - 默认 3200：高于本仓后台弹窗遮罩（colors-dialog-mask ≈ 3100），避免列表被盖住
     * - 独立页可按需下调
     */
    zIndex?: number
  }>(),
  {
    modelValue: '',
    title: '',
    language: 'plaintext',
    theme: 'bracket-lights-pro',
    placeholder: '',
    titlePlaceholder: '请输入代码块名称',
    minRows: 3,
    maxRows: 20,
    maxHeightPx: 0,
    readonly: false,
    disabled: false,
    zIndex: 3200,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:title': [value: string]
  'update:language': [value: string]
  'update:theme': [value: SenroCodeBlockTheme]
  change: [value: string]
  copy: [success: boolean]
}>()

const CLOSE_DELAY_MS = 160

const code = computed({
  get: () => props.modelValue,
  set: (value: string) => {
    emit('update:modelValue', value)
    emit('change', value)
  },
})

/** 归一化语言 value（兼容 JSON / json） */
function normalizeLanguage(raw: string): string {
  const key = String(raw || '').trim().toLowerCase()
  if (!key) return 'plaintext'
  const hit = SENRO_CODE_BLOCK_LANGUAGES.find(
    (item) => item.value === key || item.label.toLowerCase() === key,
  )
  return hit?.value || key
}

/** 本地态：无 v-model 绑定时菜单切换仍即时生效，有绑定时与 props 同步 */
const blockTitle = ref(props.title)
const activeLanguage = ref(normalizeLanguage(props.language))
const activeTheme = ref<SenroCodeBlockTheme>(props.theme)

watch(
  () => props.title,
  (value) => {
    if (value !== blockTitle.value) blockTitle.value = value
  },
)
watch(
  () => props.language,
  (value) => {
    const next = normalizeLanguage(value)
    if (next !== activeLanguage.value) activeLanguage.value = next
  },
)
watch(
  () => props.theme,
  (value) => {
    if (value !== activeTheme.value) activeTheme.value = value
  },
)

const activeLanguageLabel = computed(() => {
  const hit = SENRO_CODE_BLOCK_LANGUAGES.find((item) => item.value === activeLanguage.value)
  return hit?.label || activeLanguage.value || 'Plain Text'
})

const activeThemeLabel = computed(() => {
  const hit = SENRO_CODE_BLOCK_THEMES.find((item) => item.value === activeTheme.value)
  return hit?.label || 'Bracket Lights Pro'
})

/** 语言快捷搜索关键字 */
const languageQuery = ref('')
const languageSearchRef = ref<HTMLInputElement | null>(null)

/** 按 value / label 模糊过滤语言列表 */
const filteredLanguages = computed(() => {
  const q = languageQuery.value.trim().toLowerCase()
  if (!q) return SENRO_CODE_BLOCK_LANGUAGES
  return SENRO_CODE_BLOCK_LANGUAGES.filter(
    (item) => item.label.toLowerCase().includes(q) || item.value.toLowerCase().includes(q),
  )
})

/* ===== 本块编辑偏好 ===== */
const collapsed = ref(false)
/** puffseed：隐藏整条标题栏，专显代码区（与「折叠代码」互斥语义：隐藏标题时强制展开正文） */
const headerHidden = ref(false)
const showLineNumbers = ref(true)
/** puffseed：默认开启自动换行，长纯文本不再横向撑出滚动条 */
const wordWrap = ref(true)
const fontSize = ref<(typeof FONT_SIZE_OPTIONS)[number]>(13)
const indentMode = ref<SenroCodeBlockIndentMode>('space')
const indentWidth = ref<(typeof INDENT_WIDTH_OPTIONS)[number]>(2)

const rootHovered = ref(false)
const rootFocused = ref(false)

/* ===== 悬停浮层（语言 / 风格 / 更多 + 子菜单） ===== */
type MenuKey = 'lang' | 'theme' | 'more' | 'font' | 'indentMode' | 'indentWidth' | null
const openMenu = ref<MenuKey>(null)
const menuTriggerRef = ref<HTMLElement | null>(null)
const menuPanelRef = ref<HTMLElement | null>(null)
const submenuTriggerRef = ref<HTMLElement | null>(null)
const submenuPanelRef = ref<HTMLElement | null>(null)
const menuStyle = ref<Record<string, string>>({})
const submenuStyle = ref<Record<string, string>>({})
let menuCloseTimer: ReturnType<typeof setTimeout> | undefined
let submenuCloseTimer: ReturnType<typeof setTimeout> | undefined
/** 标题栏工具区离开延时：指针移入 Teleport 面板时避免工具栏显隐闪动 */
let toolbarHideTimer: ReturnType<typeof setTimeout> | undefined
const TOOLBAR_HIDE_MS = 200

function handleRootEnter() {
  clearTimeout(toolbarHideTimer)
  rootHovered.value = true
}

function handleRootLeave() {
  clearTimeout(toolbarHideTimer)
  toolbarHideTimer = setTimeout(() => {
    rootHovered.value = false
  }, TOOLBAR_HIDE_MS)
}

const toolbarVisible = computed(
  () =>
    rootHovered.value ||
    rootFocused.value ||
    openMenu.value !== null ||
    Boolean(blockTitle.value),
)

const lineCount = computed(() => {
  const text = code.value || ''
  if (!text) return 1
  return text.split('\n').length
})

const lineNumbers = computed(() =>
  Array.from({ length: lineCount.value }, (_, index) => index + 1),
)

/** 行高 / 内边距 / 高度封顶（body 与 editor 共用口径） */
const layoutMetrics = computed(() => {
  const line = Math.round(fontSize.value * 1.55)
  // puffseed：上下 padding 各 --size-10（10px），计入可视高度
  const padY = 20
  const minRows = Math.max(1, props.minRows)
  const minHeightPx = minRows * line + padY
  const contentHeightPx = Math.max(lineCount.value, minRows) * line + padY
  // puffseed：maxHeightPx > 0 时以像素封顶（如导入弹窗 360），否则按 maxRows
  const capPx =
    props.maxHeightPx > 0
      ? props.maxHeightPx
      : Math.max(minRows, props.maxRows) * line + padY
  const heightPx = Math.min(contentHeightPx, capPx)
  const capped = contentHeightPx > capPx
  return { line, padY, minHeightPx, contentHeightPx, capPx, heightPx, capped }
})

/**
 * puffseed：高度封顶落在 body —— gutter 与编辑区同高，避免行号把整块撑开后右侧留白、看不到滚动条
 */
const bodyStyle = computed<CSSProperties>(() => {
  const { line, minHeightPx, heightPx, capPx } = layoutMetrics.value
  return {
    fontSize: `${fontSize.value}px`,
    lineHeight: `${line}px`,
    height: `${heightPx}px`,
    minHeight: `${minHeightPx}px`,
    maxHeight: `${capPx}px`,
  }
})

const editorStyle = computed<CSSProperties>(() => {
  const { capped } = layoutMetrics.value
  return {
    fontSize: `${fontSize.value}px`,
    lineHeight: `${layoutMetrics.value.line}px`,
    tabSize: indentWidth.value,
    whiteSpace: wordWrap.value ? 'pre-wrap' : 'pre',
    overflowWrap: wordWrap.value ? 'anywhere' : 'normal',
    wordBreak: wordWrap.value ? 'break-word' : 'normal',
    // 填满 body；纵向滚动交给 editor，gutter 经 scrollTop 同步
    height: '100%',
    maxHeight: '100%',
    overflowX: wordWrap.value ? 'hidden' : 'auto',
    overflowY: capped || wordWrap.value ? 'auto' : 'hidden',
  }
})

const gutterRef = ref<HTMLElement | null>(null)
const editorRef = ref<HTMLElement | null>(null)
/** 避免外部 v-model 回写时打断正在输入的光标 */
let syncingFromModel = false

/**
 * 判断 contenteditable 是否仅剩浏览器空态占位（无真实字符）
 * - 全选删除后 Chrome / Edge 常残留单独 `<br>`，innerText 会变成 `"\n"`，行号多出一行
 * - 不把 Enter 插入的文本节点 `"\n"` 当成空（那是用户主动换行）
 */
function isEditorDomEmpty(el: HTMLElement): boolean {
  const meaningful = Array.from(el.childNodes).filter((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      // 任意文本（含单独换行）都算有内容；纯 '' 忽略
      return (node.textContent || '').length > 0
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return false
    const child = node as HTMLElement
    const tag = child.tagName
    // 浏览器空态占位 <br> 不算内容
    if (tag === 'BR') return false
    // 空块（仅含 br / 空白）继续向下判空
    if (tag === 'DIV' || tag === 'P' || tag === 'SPAN') return !isEditorDomEmpty(child)
    return true
  })
  return meaningful.length === 0
}

/** 清空编辑器 DOM 残留（避免空态 `<br>` 再次被读成换行） */
function clearEditorDom(el: HTMLElement) {
  if (el.innerHTML === '') return
  syncingFromModel = true
  el.innerHTML = ''
  syncingFromModel = false
}

/** 从 contenteditable 读取纯文本（统一换行；空态 DOM 归一为 ''） */
function readEditorText(el: HTMLElement): string {
  if (isEditorDomEmpty(el)) return ''
  return (el.innerText || '').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ')
}

/** 把模型写回编辑器（仅在文案变化时更新，避免重置选区） */
function writeEditorText(value: string) {
  const el = editorRef.value
  if (!el) return
  const next = value || ''
  if (readEditorText(el) === next) {
    // puffseed：文案已空但 DOM 仍有 <br> 时一并清掉，防止行号残留
    if (!next) clearEditorDom(el)
    return
  }
  syncingFromModel = true
  if (!next) el.innerHTML = ''
  else el.textContent = next
  syncingFromModel = false
}

function handleScroll() {
  if (!gutterRef.value || !editorRef.value) return
  gutterRef.value.scrollTop = editorRef.value.scrollTop
}

function handleEditorInput() {
  if (syncingFromModel) return
  const el = editorRef.value
  if (!el) return
  const text = readEditorText(el)
  code.value = text
  // puffseed：删除至空后清掉残留 <br>，行号回到 1
  if (!text) clearEditorDom(el)
}

function handleTitleInput(event: Event) {
  const target = event.target as HTMLInputElement
  blockTitle.value = target.value
  emit('update:title', target.value)
}

/** 清空代码块名称 */
function clearTitle() {
  if (props.disabled || props.readonly) return
  blockTitle.value = ''
  emit('update:title', '')
}

function selectLanguage(value: string) {
  activeLanguage.value = value
  emit('update:language', value)
  closeAllMenus()
}

function selectTheme(value: SenroCodeBlockTheme) {
  activeTheme.value = value
  emit('update:theme', value)
  closeAllMenus()
}

function toggleCollapsed() {
  collapsed.value = !collapsed.value
}

/** 隐藏标题栏并确保代码区展开 */
function hideHeaderBar() {
  headerHidden.value = true
  collapsed.value = false
  closeAllMenus()
}

/** 恢复标题栏 */
function showHeaderBar() {
  headerHidden.value = false
}

function handleCopyResult(success: boolean) {
  emit('copy', success)
}

/**
 * 粘贴强制纯文本，避免带入 HTML
 * - 大段 JSON 优先走选区文本替换 + 写回模型，避免 insertText 对长文本失败导致「有行号无正文」
 */
function handlePaste(event: ClipboardEvent) {
  if (props.readonly || props.disabled) return
  event.preventDefault()
  const pasted = event.clipboardData?.getData('text/plain') ?? ''
  if (!pasted) return
  const el = editorRef.value
  if (!el) return

  const ok = document.execCommand('insertText', false, pasted)
  handleEditorInput()
  // puffseed：insertText 失败或未写入时，整段替换为「当前全文 + 粘贴」（无选区语义时的兜底）
  if (!ok) {
    const current = readEditorText(el)
    const next = current ? `${current}${pasted}` : pasted
    code.value = next
    writeEditorText(next)
  }
  void nextTick(() => {
    handleScroll()
  })
}

/** Tab / Enter：在 contenteditable 内插入纯文本缩进或换行 */
function handleKeydown(event: KeyboardEvent) {
  if (props.readonly || props.disabled) return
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

/** 自动缩进：按当前缩进模式规整全文缩进空白 */
function handleAutoIndent() {
  if (props.readonly || props.disabled) return
  const unit = indentMode.value === 'tab' ? '\t' : ' '.repeat(indentWidth.value)
  const lines = (code.value || '').split('\n')
  const next = lines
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
  code.value = next
  void nextTick(() => writeEditorText(next))
  closeAllMenus()
}

watch(
  () => props.modelValue,
  (value) => {
    void nextTick(() => writeEditorText(value || ''))
  },
)

onMounted(() => {
  writeEditorText(props.modelValue || '')
})

function updateMenuPosition() {
  const trigger = menuTriggerRef.value
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  const panelWidth = openMenu.value === 'more' ? 220 : openMenu.value === 'lang' ? 180 : 200
  let left = rect.left
  if (left + panelWidth > window.innerWidth - 8) {
    left = Math.max(8, rect.right - panelWidth)
  }
  menuStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + 4}px`,
    left: `${left}px`,
    minWidth: `${Math.max(rect.width, panelWidth * 0.7)}px`,
    zIndex: String(props.zIndex),
  }
}

function updateSubmenuPosition() {
  const trigger = submenuTriggerRef.value
  const parent = menuPanelRef.value
  if (!trigger || !parent) return
  const rect = trigger.getBoundingClientRect()
  const parentRect = parent.getBoundingClientRect()
  const width = 140
  let left = parentRect.right + 4
  if (left + width > window.innerWidth - 8) {
    left = Math.max(8, parentRect.left - width - 4)
  }
  submenuStyle.value = {
    position: 'fixed',
    top: `${rect.top}px`,
    left: `${left}px`,
    minWidth: `${width}px`,
    zIndex: String(props.zIndex + 1),
  }
}

function openPrimaryMenu(key: 'lang' | 'theme' | 'more', trigger: HTMLElement) {
  clearTimeout(menuCloseTimer)
  clearTimeout(submenuCloseTimer)
  menuTriggerRef.value = trigger
  const openingLang = key === 'lang' && openMenu.value !== 'lang'
  if (openingLang) languageQuery.value = ''
  openMenu.value = key
  void nextTick(() => {
    updateMenuPosition()
    // puffseed：仅首次打开语言面板时聚焦搜索，避免悬停重复触发抢走焦点
    if (openingLang) languageSearchRef.value?.focus()
  })
}

/**
 * 点击打开（触屏 / 弹窗内等效入口）
 * - 不与悬停抢关闭：悬停已打开同项时点击保持展开，收起交给外部点击 / Esc / 选中项
 */
function handlePrimaryClick(key: 'lang' | 'theme' | 'more', event: MouseEvent) {
  openPrimaryMenu(key, event.currentTarget as HTMLElement)
}

function scheduleClosePrimary() {
  clearTimeout(menuCloseTimer)
  menuCloseTimer = setTimeout(() => {
    openMenu.value = null
    submenuTriggerRef.value = null
  }, CLOSE_DELAY_MS)
}

function cancelClosePrimary() {
  clearTimeout(menuCloseTimer)
  // puffseed：指针进入 Teleport 面板时维持标题栏工具区，避免占位文案闪一下再出现
  clearTimeout(toolbarHideTimer)
  rootHovered.value = true
}

function openSubmenu(key: 'font' | 'indentMode' | 'indentWidth', trigger: HTMLElement) {
  clearTimeout(submenuCloseTimer)
  clearTimeout(menuCloseTimer)
  submenuTriggerRef.value = trigger
  openMenu.value = key
  void nextTick(() => {
    updateMenuPosition()
    updateSubmenuPosition()
  })
}

function scheduleCloseSubmenu() {
  clearTimeout(submenuCloseTimer)
  submenuCloseTimer = setTimeout(() => {
    if (openMenu.value === 'font' || openMenu.value === 'indentMode' || openMenu.value === 'indentWidth') {
      openMenu.value = 'more'
      submenuTriggerRef.value = null
    }
  }, CLOSE_DELAY_MS)
}

function cancelCloseSubmenu() {
  clearTimeout(submenuCloseTimer)
  clearTimeout(menuCloseTimer)
  clearTimeout(toolbarHideTimer)
  rootHovered.value = true
}

function closeAllMenus() {
  clearTimeout(menuCloseTimer)
  clearTimeout(submenuCloseTimer)
  openMenu.value = null
  submenuTriggerRef.value = null
  languageQuery.value = ''
}

function onDocPointerDown(event: PointerEvent) {
  const target = event.target as Node
  if (menuTriggerRef.value?.contains(target)) return
  if (menuPanelRef.value?.contains(target)) return
  if (submenuPanelRef.value?.contains(target)) return
  closeAllMenus()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeAllMenus()
}

function onWinScrollOrResize() {
  if (!openMenu.value) return
  updateMenuPosition()
  if (openMenu.value === 'font' || openMenu.value === 'indentMode' || openMenu.value === 'indentWidth') {
    updateSubmenuPosition()
  }
}

watch(openMenu, (value, previous) => {
  if (value && !previous) {
    window.addEventListener('scroll', onWinScrollOrResize, true)
    window.addEventListener('resize', onWinScrollOrResize)
    document.addEventListener('pointerdown', onDocPointerDown)
    document.addEventListener('keydown', onDocKeydown)
  } else if (!value && previous) {
    window.removeEventListener('scroll', onWinScrollOrResize, true)
    window.removeEventListener('resize', onWinScrollOrResize)
    document.removeEventListener('pointerdown', onDocPointerDown)
    document.removeEventListener('keydown', onDocKeydown)
  }
})

onBeforeUnmount(() => {
  clearTimeout(toolbarHideTimer)
  closeAllMenus()
  window.removeEventListener('scroll', onWinScrollOrResize, true)
  window.removeEventListener('resize', onWinScrollOrResize)
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
})

const showPrimaryPanel = computed(
  () => openMenu.value === 'lang' || openMenu.value === 'theme' || openMenu.value === 'more'
    || openMenu.value === 'font' || openMenu.value === 'indentMode' || openMenu.value === 'indentWidth',
)

const showSubmenuPanel = computed(
  () => openMenu.value === 'font' || openMenu.value === 'indentMode' || openMenu.value === 'indentWidth',
)

const primaryMenuKind = computed<'lang' | 'theme' | 'more' | null>(() => {
  if (openMenu.value === 'lang') return 'lang'
  if (openMenu.value === 'theme') return 'theme'
  if (
    openMenu.value === 'more'
    || openMenu.value === 'font'
    || openMenu.value === 'indentMode'
    || openMenu.value === 'indentWidth'
  ) {
    return 'more'
  }
  return null
})
</script>

<template>
  <div
    class="senro-code-block"
    :class="[
      `senro-code-block--theme-${activeTheme}`,
      {
        'is-collapsed': collapsed,
        'is-header-hidden': headerHidden,
        'is-toolbar-visible': toolbarVisible,
        'is-disabled': disabled,
      },
    ]"
    @mouseenter="handleRootEnter"
    @mouseleave="handleRootLeave"
    @focusin="rootFocused = true"
    @focusout="rootFocused = false"
  >
    <div v-show="!headerHidden" class="senro-code-block__header">
      <button
        type="button"
        class="senro-code-block__fold"
        :aria-expanded="!collapsed"
        :aria-label="collapsed ? '展开代码块' : '折叠代码块'"
        @click="toggleCollapsed"
      >
        <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
          <path
            d="m6 9 6 6 6-6"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <div class="senro-code-block__toolbar" :class="{ 'is-visible': toolbarVisible }">
        <div class="senro-code-block__title-wrap">
          <input
            class="senro-code-block__title"
            type="text"
            :value="blockTitle"
            :placeholder="titlePlaceholder"
            :disabled="disabled"
            :readonly="readonly"
            aria-label="代码块名称"
            @input="handleTitleInput"
          />
          <button
            v-if="blockTitle && !disabled && !readonly"
            type="button"
            class="senro-code-block__title-clear"
            aria-label="清空代码块名称"
            @click="clearTitle"
          >
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
              <path
                d="m7 7 10 10M17 7 7 17"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>

        <div class="senro-code-block__actions">
          <button
            type="button"
            class="senro-code-block__select"
            :class="{ 'is-open': primaryMenuKind === 'lang' }"
            :disabled="disabled"
            aria-haspopup="listbox"
            :aria-expanded="primaryMenuKind === 'lang'"
            aria-label="切换语言"
            @mouseenter="openPrimaryMenu('lang', $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleClosePrimary"
            @focus="openPrimaryMenu('lang', $event.currentTarget as HTMLElement)"
            @click="handlePrimaryClick('lang', $event)"
          >
            <span>{{ activeLanguageLabel }}</span>
            <!-- 箭头：默认向下，悬停 / 展开时向上 -->
            <svg class="senro-code-block__chevron" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path
                d="m6 9 6 6 6-6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <span class="senro-code-block__divider" aria-hidden="true" />

          <button
            type="button"
            class="senro-code-block__select"
            :class="{ 'is-open': primaryMenuKind === 'theme' }"
            :disabled="disabled"
            aria-haspopup="listbox"
            :aria-expanded="primaryMenuKind === 'theme'"
            aria-label="切换风格"
            @mouseenter="openPrimaryMenu('theme', $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleClosePrimary"
            @focus="openPrimaryMenu('theme', $event.currentTarget as HTMLElement)"
            @click="handlePrimaryClick('theme', $event)"
          >
            <span>{{ activeThemeLabel }}</span>
            <svg class="senro-code-block__chevron" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path
                d="m6 9 6 6 6-6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <span class="senro-code-block__divider" aria-hidden="true" />

          <SenroCopyIcon
            class="senro-code-block__copy"
            :text="code"
            :size="14"
            label="复制代码"
            success-label="已复制"
            :disabled="disabled || !code"
            @copied="handleCopyResult"
          />

          <button
            type="button"
            class="senro-code-block__more"
            :class="{ 'is-open': primaryMenuKind === 'more' }"
            :disabled="disabled"
            aria-haspopup="menu"
            :aria-expanded="primaryMenuKind === 'more'"
            aria-label="更多设置"
            @mouseenter="openPrimaryMenu('more', $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleClosePrimary"
            @focus="openPrimaryMenu('more', $event.currentTarget as HTMLElement)"
            @click="handlePrimaryClick('more', $event)"
          >
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
              <circle cx="5" cy="12" r="1.6" fill="currentColor" />
              <circle cx="12" cy="12" r="1.6" fill="currentColor" />
              <circle cx="19" cy="12" r="1.6" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      <!-- puffseed：悬停时出现在标题栏底边中点，点击隐藏整条标题栏 -->
      <button
        type="button"
        class="senro-code-block__hide-header"
        aria-label="隐藏标题栏"
        title="隐藏标题栏"
        @click="hideHeaderBar"
      >
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
          <path
            d="m6 15 6-6 6 6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <!-- puffseed：标题栏已隐藏时，顶边中点悬停可恢复 -->
    <button
      v-if="headerHidden"
      type="button"
      class="senro-code-block__show-header"
      aria-label="显示标题栏"
      title="显示标题栏"
      @click="showHeaderBar"
    >
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
        <path
          d="m6 9 6 6 6-6"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <div v-show="!collapsed" class="senro-code-block__body" :style="bodyStyle">
      <div
        v-if="showLineNumbers"
        ref="gutterRef"
        class="senro-code-block__gutter"
        aria-hidden="true"
      >
        <span v-for="n in lineNumbers" :key="n" class="senro-code-block__line-no">{{ n }}</span>
      </div>
      <!-- puffseed：contenteditable 纯文本编辑区，禁用原生 textarea（无右下角拖拽柄）；
           粘贴 / Enter 强制纯文本，避免浏览器插入 HTML 节点 -->
      <pre
        ref="editorRef"
        class="senro-code-block__editor"
        :class="{
          'is-wrap': wordWrap,
          'is-empty': !code,
          'is-readonly': readonly || disabled,
        }"
        :contenteditable="!(readonly || disabled)"
        :style="editorStyle"
        :data-placeholder="placeholder"
        role="textbox"
        aria-multiline="true"
        aria-label="代码内容"
        spellcheck="false"
        @input="handleEditorInput"
        @scroll="handleScroll"
        @keydown="handleKeydown"
        @paste="handlePaste"
      />
    </div>

    <!-- 主浮层：语言 / 风格 / 更多 -->
    <Teleport to="body">
      <div
        v-if="showPrimaryPanel && primaryMenuKind"
        ref="menuPanelRef"
        class="senro-code-block__panel"
        :class="`senro-code-block__panel--${primaryMenuKind}`"
        :style="menuStyle"
        :role="primaryMenuKind === 'more' ? 'menu' : 'listbox'"
        @mouseenter="cancelClosePrimary"
        @mouseleave="scheduleClosePrimary"
      >
        <template v-if="primaryMenuKind === 'lang'">
          <!-- 快捷搜索：面板顶部固定，过滤下方语言列表 -->
          <div class="senro-code-block__lang-search" @mousedown.stop>
            <svg
              class="senro-code-block__lang-search-icon"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2" />
              <path
                d="m20 20-3.5-3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
            <input
              ref="languageSearchRef"
              v-model="languageQuery"
              type="search"
              class="senro-code-block__lang-search-input"
              placeholder="搜索语言"
              aria-label="快捷搜索语言"
              autocomplete="off"
              @keydown.stop
              @keydown.enter.prevent
            />
          </div>
          <div class="senro-code-block__lang-list" role="presentation">
            <button
              v-for="item in filteredLanguages"
              :key="item.value"
              type="button"
              class="senro-code-block__option"
              :class="{ 'is-active': item.value === activeLanguage }"
              role="option"
              :aria-selected="item.value === activeLanguage"
              @click="selectLanguage(item.value)"
            >
              <span class="senro-code-block__check" aria-hidden="true">
                <svg v-if="item.value === activeLanguage" viewBox="0 0 24 24" width="14" height="14">
                  <path
                    d="M20 6 9 17l-5-5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.4"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </span>
              <span>{{ item.label }}</span>
            </button>
            <p v-if="filteredLanguages.length === 0" class="senro-code-block__lang-empty">无匹配语言</p>
          </div>
        </template>

        <template v-else-if="primaryMenuKind === 'theme'">
          <button
            v-for="item in SENRO_CODE_BLOCK_THEMES"
            :key="item.value"
            type="button"
            class="senro-code-block__option"
            :class="{ 'is-active': item.value === activeTheme }"
            role="option"
            :aria-selected="item.value === activeTheme"
            @click="selectTheme(item.value)"
          >
            <span class="senro-code-block__check" aria-hidden="true">
              <svg v-if="item.value === activeTheme" viewBox="0 0 24 24" width="14" height="14">
                <path
                  d="M20 6 9 17l-5-5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <span>{{ item.label }}</span>
          </button>
        </template>

        <template v-else>
          <button
            type="button"
            class="senro-code-block__menu-item"
            role="menuitem"
            @mouseenter="openSubmenu('font', $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleCloseSubmenu"
          >
            <span>字号</span>
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path
                d="m9 6 6 6-6 6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            class="senro-code-block__menu-item"
            role="menuitem"
            @mouseenter="openSubmenu('indentMode', $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleCloseSubmenu"
          >
            <span>缩进模式</span>
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path
                d="m9 6 6 6-6 6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            class="senro-code-block__menu-item"
            role="menuitem"
            @mouseenter="openSubmenu('indentWidth', $event.currentTarget as HTMLElement)"
            @mouseleave="scheduleCloseSubmenu"
          >
            <span>缩进宽度</span>
            <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
              <path
                d="m9 6 6 6-6 6"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <div class="senro-code-block__menu-sep" role="separator" />

          <div class="senro-code-block__menu-item senro-code-block__menu-item--toggle" role="menuitem">
            <span>自动换行</span>
            <button
              type="button"
              class="senro-code-block__switch"
              :class="{ 'is-on': wordWrap }"
              :aria-pressed="wordWrap"
              aria-label="自动换行"
              @click="wordWrap = !wordWrap"
            />
          </div>
          <div class="senro-code-block__menu-item senro-code-block__menu-item--toggle" role="menuitem">
            <span>行号</span>
            <button
              type="button"
              class="senro-code-block__switch"
              :class="{ 'is-on': showLineNumbers }"
              :aria-pressed="showLineNumbers"
              aria-label="行号"
              @click="showLineNumbers = !showLineNumbers"
            />
          </div>

          <div class="senro-code-block__menu-sep" role="separator" />

          <button
            type="button"
            class="senro-code-block__menu-item"
            role="menuitem"
            @click="handleAutoIndent"
          >
            <span>自动缩进</span>
            <kbd class="senro-code-block__kbd">Ctrl+Shift+F</kbd>
          </button>
        </template>
      </div>
    </Teleport>

    <!-- 子浮层：字号 / 缩进模式 / 缩进宽度 -->
    <Teleport to="body">
      <div
        v-if="showSubmenuPanel"
        ref="submenuPanelRef"
        class="senro-code-block__panel senro-code-block__panel--sub"
        :style="submenuStyle"
        role="menu"
        @mouseenter="cancelCloseSubmenu"
        @mouseleave="scheduleCloseSubmenu"
      >
        <template v-if="openMenu === 'font'">
          <button
            v-for="size in FONT_SIZE_OPTIONS"
            :key="size"
            type="button"
            class="senro-code-block__option"
            :class="{ 'is-active': fontSize === size }"
            role="menuitemradio"
            :aria-checked="fontSize === size"
            @click="fontSize = size; closeAllMenus()"
          >
            <span class="senro-code-block__check" aria-hidden="true">
              <svg v-if="fontSize === size" viewBox="0 0 24 24" width="14" height="14">
                <path
                  d="M20 6 9 17l-5-5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <span>{{ size }}px</span>
          </button>
        </template>
        <template v-else-if="openMenu === 'indentMode'">
          <button
            type="button"
            class="senro-code-block__option"
            :class="{ 'is-active': indentMode === 'space' }"
            role="menuitemradio"
            :aria-checked="indentMode === 'space'"
            @click="indentMode = 'space'; closeAllMenus()"
          >
            <span class="senro-code-block__check" aria-hidden="true">
              <svg v-if="indentMode === 'space'" viewBox="0 0 24 24" width="14" height="14">
                <path
                  d="M20 6 9 17l-5-5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <span>空格</span>
          </button>
          <button
            type="button"
            class="senro-code-block__option"
            :class="{ 'is-active': indentMode === 'tab' }"
            role="menuitemradio"
            :aria-checked="indentMode === 'tab'"
            @click="indentMode = 'tab'; closeAllMenus()"
          >
            <span class="senro-code-block__check" aria-hidden="true">
              <svg v-if="indentMode === 'tab'" viewBox="0 0 24 24" width="14" height="14">
                <path
                  d="M20 6 9 17l-5-5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <span>Tab</span>
          </button>
        </template>
        <template v-else-if="openMenu === 'indentWidth'">
          <button
            v-for="width in INDENT_WIDTH_OPTIONS"
            :key="width"
            type="button"
            class="senro-code-block__option"
            :class="{ 'is-active': indentWidth === width }"
            role="menuitemradio"
            :aria-checked="indentWidth === width"
            @click="indentWidth = width; closeAllMenus()"
          >
            <span class="senro-code-block__check" aria-hidden="true">
              <svg v-if="indentWidth === width" viewBox="0 0 24 24" width="14" height="14">
                <path
                  d="M20 6 9 17l-5-5"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <span>{{ width }}</span>
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.senro-code-block {
  --senro-cb-bg: #ffffff;
  --senro-cb-fg: var(--title);
  --senro-cb-muted: var(--secondary-text);
  --senro-cb-gutter: var(--secondary-text);
  --senro-cb-header-bg: var(--surface-secondary);
  --senro-cb-border: var(--border);
  /* 标题栏控件悬停底：浅色半透明黑 / 深色主题覆盖为半透明白 */
  --senro-cb-control-hover: rgba(0, 0, 0, 0.06);

  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  border: var(--border-1) solid var(--senro-cb-border);
  border-radius: var(--radius-sm);
  background: var(--senro-cb-bg);
  color: var(--senro-cb-fg);
  overflow: hidden;

  &.is-disabled {
    opacity: 0.6;
    pointer-events: none;
  }

  /* 浅色主题 */
  &--theme-puffseed-light-pro,
  &--theme-puffseed-light,
  &--theme-bracket-lights-pro {
    --senro-cb-bg: #ffffff;
    --senro-cb-fg: #1d1d1f;
    --senro-cb-muted: #6e6e73;
    --senro-cb-gutter: #a1a1a6;
    --senro-cb-header-bg: #f5f5f7;
    --senro-cb-control-hover: rgba(0, 0, 0, 0.06);
  }

  &--theme-bracket-lights-pro {
    --senro-cb-border: #d7e3f4;
  }

  /* 深色主题：标题栏文字必须跟主题前景色，禁止用站点 --title（浅色页黑字会「隐身」） */
  &--theme-one-dark-pro {
    --senro-cb-bg: #282c34;
    --senro-cb-fg: #abb2bf;
    --senro-cb-muted: #7f848e;
    --senro-cb-gutter: #5c6370;
    --senro-cb-header-bg: #21252b;
    --senro-cb-border: #3a3f4b;
    --senro-cb-control-hover: rgba(255, 255, 255, 0.1);
  }

  &--theme-night-owl {
    --senro-cb-bg: #011627;
    --senro-cb-fg: #d6deeb;
    --senro-cb-muted: #7e9cbe;
    --senro-cb-gutter: #4b6479;
    --senro-cb-header-bg: #011221;
    --senro-cb-border: #1d3b53;
    --senro-cb-control-hover: rgba(255, 255, 255, 0.1);
  }

  &--theme-darcula {
    --senro-cb-bg: #2b2b2b;
    --senro-cb-fg: #a9b7c6;
    --senro-cb-muted: #808080;
    --senro-cb-gutter: #606366;
    --senro-cb-header-bg: #3c3f41;
    --senro-cb-border: #515151;
    --senro-cb-control-hover: rgba(255, 255, 255, 0.1);
  }
}

.senro-code-block__header {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--size-6);
  min-height: var(--size-36);
  padding: 0 var(--size-10);
  background: var(--senro-cb-header-bg);
  border-bottom: var(--border-1) solid var(--senro-cb-border);
}

/* 隐藏标题栏：底边中点小柄，仅悬停 / 聚焦工具栏时显现 */
.senro-code-block__hide-header {
  position: absolute;
  left: 50%;
  bottom: 0;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-28);
  height: var(--size-16);
  padding: 0;
  border: var(--border-1) solid var(--senro-cb-border);
  border-radius: var(--radius-pill);
  background: var(--senro-cb-header-bg);
  color: var(--senro-cb-muted);
  transform: translate(-50%, 50%);
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  transition:
    opacity var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple),
    background var(--dur-fast) var(--ease-apple);

  .is-toolbar-visible & {
    opacity: 1;
    pointer-events: auto;
  }

  &:hover,
  &:focus-visible {
    color: var(--senro-cb-fg);
    background: var(--surface-raised, var(--senro-cb-bg));
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }
}

/* 显示标题栏：顶边中点小柄（标题已隐藏时；全部落在 overflow 盒内，避免被裁切） */
.senro-code-block__show-header {
  position: absolute;
  top: var(--size-4);
  left: 50%;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-28);
  height: var(--size-16);
  padding: 0;
  border: var(--border-1) solid var(--senro-cb-border);
  border-radius: var(--radius-pill);
  background: var(--senro-cb-header-bg);
  color: var(--senro-cb-muted);
  transform: translateX(-50%);
  opacity: 0;
  pointer-events: none;
  cursor: pointer;
  transition:
    opacity var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);

  .is-toolbar-visible &,
  .is-header-hidden:hover & {
    opacity: 1;
    pointer-events: auto;
  }

  &:hover,
  &:focus-visible {
    color: var(--senro-cb-fg);
    background: var(--surface-raised, var(--senro-cb-bg));
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }
}

.senro-code-block__fold {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-20);
  height: var(--size-20);
  padding: 0;
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--senro-cb-muted);
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-apple), color var(--dur-fast) var(--ease-apple);

  .is-collapsed & {
    transform: rotate(-90deg);
  }

  &:hover {
    color: var(--senro-cb-fg);
    background: var(--senro-cb-control-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-code-block__toolbar {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--size-8);
  min-width: 0;
  /* puffseed：不用 opacity 过渡——深浅主题切换 / 指针移入浮层时淡入淡出会造成占位文案闪动 */
  opacity: 0;
  pointer-events: none;
  visibility: hidden;

  &.is-visible {
    opacity: 1;
    pointer-events: auto;
    visibility: visible;
  }
}

.senro-code-block__title-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  gap: var(--size-4);
  min-width: 0;
}

.senro-code-block__title {
  flex: 1;
  min-width: 0;
  height: var(--size-24);
  padding: 0;
  border: none;
  background: transparent;
  color: var(--senro-cb-fg);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  outline: none;

  &::placeholder {
    color: var(--senro-cb-muted);
    opacity: 1;
  }
}

.senro-code-block__title-clear {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-16);
  height: var(--size-16);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--senro-cb-control-hover);
  color: var(--senro-cb-muted);
  cursor: pointer;
  transition:
    color var(--dur-fast) var(--ease-apple),
    background var(--dur-fast) var(--ease-apple);

  &:hover {
    color: var(--senro-cb-fg);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-code-block__actions {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--size-4);
}

.senro-code-block__select {
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  max-width: 160px;
  height: var(--size-24);
  padding: 0 var(--size-6);
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--senro-cb-muted);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-apple), color var(--dur-fast) var(--ease-apple);

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .senro-code-block__chevron {
    flex-shrink: 0;
    transition: transform var(--dur-fast) var(--ease-apple);
  }

  /* 悬停 / 展开：箭头由下转上 */
  &:hover .senro-code-block__chevron,
  &.is-open .senro-code-block__chevron {
    transform: rotate(180deg);
  }

  &:hover,
  &.is-open {
    color: var(--senro-cb-fg);
    background: var(--senro-cb-control-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-code-block__divider {
  width: var(--border-1);
  height: var(--size-12);
  background: var(--senro-cb-border);
}

.senro-code-block__copy {
  color: var(--senro-cb-muted);

  :deep(.senro-copy-icon) {
    color: inherit;
  }
}

.senro-code-block__more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-24);
  height: var(--size-24);
  padding: 0;
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--senro-cb-muted);
  cursor: pointer;

  &:hover,
  &.is-open {
    color: var(--senro-cb-fg);
    background: var(--senro-cb-control-hover);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-code-block__body {
  display: flex;
  align-items: stretch;
  min-height: 0;
  overflow: hidden;
  background: var(--senro-cb-bg);
}

.senro-code-block__gutter {
  flex-shrink: 0;
  box-sizing: border-box;
  min-width: var(--size-36);
  height: 100%;
  padding: var(--size-10) var(--size-8);
  overflow: hidden;
  color: var(--senro-cb-gutter);
  font-family: var(--font-mono);
  font-size: inherit;
  line-height: inherit;
  text-align: right;
  user-select: none;
  border-right: var(--border-1) solid transparent;
}

.senro-code-block__line-no {
  display: block;
  font-size: inherit;
  line-height: inherit;
}

.senro-code-block__editor {
  position: relative;
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: var(--size-10) var(--size-12);
  border: none;
  background: transparent;
  color: var(--senro-cb-fg);
  font-family: var(--font-mono);
  outline: none;
  overflow: auto;
  white-space: pre;
  word-wrap: normal;
  tab-size: 2;
  caret-color: var(--primary);

  &.is-wrap {
    /* puffseed：勿只用 overflow-x，以免把 overflow-y 重置为 visible 丢滚动条 */
    overflow-x: hidden;
    overflow-y: auto;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  &.is-readonly {
    caret-color: transparent;
    cursor: default;
  }

  /* 空态占位：contenteditable 无原生 placeholder */
  &.is-empty::before {
    content: attr(data-placeholder);
    position: absolute;
    top: var(--size-10);
    left: var(--size-12);
    color: var(--secondary-text);
    pointer-events: none;
    white-space: pre-wrap;
  }

  &:focus-visible {
    outline: none;
  }
}

/* 浮层面板（Teleport 到 body，非 scoped 穿透由独立非 scoped 块承担） */
</style>

<style lang="scss">
/* puffseed：Teleport 浮层挂 body，需非 scoped 样式；仍用 senro-code-block 前缀隔离 */
.senro-code-block__panel {
  max-height: min(320px, 60vh);
  padding: var(--size-6);
  overflow: auto;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-raised);
  box-shadow: var(--shadow-md);
  color: var(--main-text);
}

.senro-code-block__panel--lang {
  display: flex;
  flex-direction: column;
  min-width: 200px;
  /* puffseed：约 7 行选项（搜索栏 + Plain Text…Bash）；超出列表内滚动 */
  max-height: min(274px, 42vh);
  padding: var(--size-6);
  overflow: hidden;
}

.senro-code-block__lang-search {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--size-6);
  height: var(--size-32);
  margin-bottom: var(--size-6);
  padding: 0 var(--size-8);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-xs);
  background: var(--surface);
}

.senro-code-block__lang-search-icon {
  flex-shrink: 0;
  color: var(--secondary-text);
}

.senro-code-block__lang-search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--title);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  outline: none;

  &::placeholder {
    color: var(--secondary-text);
  }

  /* 隐藏部分浏览器 search 清除按钮的多余样式冲突 */
  &::-webkit-search-decoration,
  &::-webkit-search-cancel-button {
    -webkit-appearance: none;
  }
}

.senro-code-block__lang-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.senro-code-block__lang-empty {
  margin: 0;
  padding: var(--size-12) var(--size-8);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: center;
}

.senro-code-block__panel--more {
  min-width: 220px;
  max-height: none;
  padding: var(--size-4);
}

.senro-code-block__panel--sub {
  min-width: 132px;
  max-height: none;
}

.senro-code-block__option,
.senro-code-block__menu-item {
  display: flex;
  align-items: center;
  gap: var(--size-6);
  width: 100%;
  min-height: var(--size-32);
  padding: var(--size-6) var(--size-8);
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--main-text);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: left;
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-apple), color var(--dur-fast) var(--ease-apple);
}

.senro-code-block__option:hover,
.senro-code-block__menu-item:hover {
  background: var(--hover);
  color: var(--primary);
}

.senro-code-block__option.is-active {
  color: var(--primary);
}

.senro-code-block__option:focus-visible,
.senro-code-block__menu-item:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

.senro-code-block__check {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: var(--size-16);
  height: var(--size-16);
  color: var(--primary);
}

.senro-code-block__menu-item {
  justify-content: space-between;
}

.senro-code-block__menu-item--toggle {
  cursor: default;

  &:hover {
    background: transparent;
    color: var(--main-text);
  }
}

.senro-code-block__menu-sep {
  height: var(--border-1);
  margin: var(--size-4) 0;
  background: var(--border);
}

.senro-code-block__kbd {
  color: var(--secondary-text);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.senro-code-block__switch {
  position: relative;
  width: var(--size-36);
  height: var(--size-20);
  flex-shrink: 0;
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--fill);
  cursor: pointer;
  transition: background var(--dur-fast) var(--ease-apple);

  &::after {
    content: '';
    position: absolute;
    /* 开关滑块内边距：档位外 2px，贴轨道 */
    top: 2px;
    left: 2px;
    width: var(--size-16);
    height: var(--size-16);
    border-radius: 50%;
    background: #fff;
    box-shadow: var(--shadow-sm);
    transition: transform var(--dur-fast) var(--ease-apple);
  }

  &.is-on {
    background: var(--success);

    &::after {
      transform: translateX(var(--size-16));
    }
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}
</style>
