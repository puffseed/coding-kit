<!--
  业务说明：组件示例预览壳（Element Plus 风格）
  - 上：实时演示区；展开后接属性 Tag + 描述 → CodeBlock
  - 代码预览统一包成 SFC 片段：外层 template；涉及状态时同步补 script setup
  - 块内（script / template / style）不留空行；仅顶层块之间留一空行便于区分
  - script 与 template 缩进口径一致：内容统一缩进一档（默认 2 空格）
  - 底栏始终在最下方：悬停「显示代码」/ 展开「隐藏代码」
  - 展开后「隐藏代码」吸底（sticky bottom）：页内上滚时仍可贴视口底触发收起
-->
<script setup lang="ts">
import { computed, ref } from 'vue'
import CodeBlock from '@coding-ui/Datas/CodeBlock/index.vue'
import Tag from '@coding-ui/Datas/Tag/index.vue'

const props = withDefaults(
  defineProps<{
    /** 示例模板源码（展示时自动包 template；可已含 script/template） */
    code: string
    /**
     * 显式 script setup 正文（不含标签）；有值时优先于自动推断
     * 展示时包成 script setup lang=ts 块
     */
    codeScript?: string
    /** 语言（CodeBlock language value） */
    language?: string
    /** 代码块标题 */
    title?: string
    /** 展开区属性名 Tag 列表（如图 1 的 type / plain） */
    codeTags?: string[]
    /**
     * 展开区描述文案
     * - 有 codeTags 时：接在「使用 Tag…」之后（如「属性来定义 Button 的样式。」）
     * - 无 codeTags 时：整段展示
     */
    codeDesc?: string
  }>(),
  {
    codeScript: '',
    language: 'vue',
    title: '示例',
    codeTags: () => [],
    codeDesc: '',
  },
)

const expanded = ref(false)

const showMeta = computed(
  () => (props.codeTags?.length ?? 0) > 0 || Boolean(props.codeDesc?.trim()),
)

/** 展示用完整 SFC 片段（template 必有；script 按需） */
const displayCode = computed(() => formatPreviewSfc(props.code, props.codeScript))

function toggle() {
  expanded.value = !expanded.value
}

/** Tag 之间的连接词：、 / 和 */
function tagJoiner(index: number, total: number) {
  if (index >= total - 1) return ''
  if (index === total - 2) return ' 和 '
  return ' 、 '
}

const LITERAL_IDS = new Set(['true', 'false', 'null', 'undefined', 'NaN', 'Infinity'])

/**
 * 去掉片段公共前导缩进，保留相对嵌套层级
 * - 全体有公共缩进：整体左移
 * - 首行顶格、后续行残留「模板大缩进」（≥4）：只剥后续公共前缀，子级相对缩进保留
 * - 后续仅 2 空格等正常嵌套：不剥，避免把 #slot 等子节点抹平
 */
function normalizeSnippetIndent(text: string): string {
  const tab = 2
  const junkThreshold = tab * 2
  const lines = text.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '').split('\n')
  const content = lines
    .map((line) => ({
      indent: (line.match(/^[ \t]*/) || [''])[0].length,
      empty: !line.trim(),
    }))
    .filter((row) => !row.empty)
  if (content.length <= 1) return lines.join('\n')

  const minAll = Math.min(...content.map((row) => row.indent))
  if (minAll > 0) {
    return lines.map((line) => (line.trim() ? line.slice(minAll) : line)).join('\n')
  }

  const indented = content.filter((row) => row.indent > 0)
  if (!indented.length) return lines.join('\n')
  const minIndented = Math.min(...indented.map((row) => row.indent))
  // 小于两档视为合法嵌套（如子节点缩进 2），不得剥平
  if (minIndented < junkThreshold) return lines.join('\n')

  return lines
    .map((line) => {
      if (!line.trim()) return line
      const indent = (line.match(/^[ \t]*/) || [''])[0].length
      return indent >= minIndented ? line.slice(minIndented) : line
    })
    .join('\n')
}

/**
 * 归一化后再统一缩进一档（默认 2 空格 = 一个 tab 位）
 * - 与 template 同口径：块内内容缩进一档
 * - 块内不保留空行（空余只放在 script / template / style 顶层标签之间）
 */
function indentBlock(text: string, spaces = 2): string {
  const pad = ' '.repeat(spaces)
  return normalizeSnippetIndent(text)
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => pad + line)
    .join('\n')
}

/** 拼接 script setup 外壳（分写标签名，避免截断本 SFC） */
function wrapScriptSetup(body: string): string {
  const open = '<' + 'script setup lang="ts">'
  const close = '</' + 'script>'
  const inner = indentBlock(body.trim())
  return inner ? `${open}\n${inner}\n${close}` : `${open}\n${close}`
}

/** 从模板片段推断需声明的 ref / 函数名 */
function inferScriptParts(markup: string): { refs: string[]; fns: string[] } {
  const refMap: Record<string, true> = {}
  const fnMap: Record<string, true> = {}

  const addRef = (id: string) => {
    if (!id || LITERAL_IDS.has(id)) return
    refMap[id] = true
  }
  const addFn = (id: string) => {
    if (!id) return
    fnMap[id] = true
  }

  for (const m of markup.matchAll(/\bv-model(?::[\w-]+)?="\s*([A-Za-z_$][\w$]*)/g)) {
    addRef(m[1])
  }
  for (const m of markup.matchAll(/\s:[\w-]+="\s*([A-Za-z_$][\w$]*)\s*"/g)) {
    addRef(m[1])
  }
  // @click="openDlg" / @click="openDlg()"
  for (const m of markup.matchAll(/\s@[\w.-]+="\s*([A-Za-z_$][\w$]*)\s*(\(|")/g)) {
    addFn(m[1])
  }
  // @click="dlg = true" / @click="drawerBottom = false"
  for (const m of markup.matchAll(/\s@[\w.-]+="\s*([A-Za-z_$][\w$]*)\s*=/g)) {
    addRef(m[1])
  }
  // ref="formRef"
  for (const m of markup.matchAll(/\sref="\s*([A-Za-z_$][\w$]*)\s*"/g)) {
    addRef(m[1])
  }

  // 既当函数又当 ref 时以函数为准
  for (const fn of Object.keys(fnMap)) delete refMap[fn]

  return {
    refs: Object.keys(refMap).sort(),
    fns: Object.keys(fnMap).sort(),
  }
}

function buildAutoScript(markup: string): string {
  const { refs, fns } = inferScriptParts(markup)
  if (!refs.length && !fns.length) return ''

  // script 块内不插空行；与 template 一样只靠缩进区分层级
  const lines: string[] = []
  if (refs.length) {
    lines.push(`import { ref } from 'vue'`)
    for (const id of refs) lines.push(`const ${id} = ref()`)
  }
  for (const fn of fns) {
    lines.push(`function ${fn}() {`)
    lines.push(`  // …`)
    lines.push(`}`)
  }
  return wrapScriptSetup(lines.join('\n'))
}

/**
 * 是否已有 SFC 根级 template（排除插槽片段：#name / v-slot）
 * 例：`<template #prefix>` 不算根级，仍需外包 template
 */
function hasRootTemplateTag(text: string): boolean {
  const re = /<template(\s[^>]*)?>/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    const attrs = (match[1] || '').trim()
    if (!attrs) return true
    if (/^(#|v-slot\b)/i.test(attrs)) continue
    return true
  }
  return false
}

/**
 * 压紧 script / style 块内部空行；顶层块之间统一为一个空行便于区分
 * template 可能含 <template #slot>，块内空行在生成路径由 indentBlock 去掉，此处不拆 template
 */
function compactSfcSectionBlanks(sfc: string): string {
  const withoutInnerBlanks = sfc.replace(
    /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
    (full) => {
      const openEnd = full.indexOf('>') + 1
      const closeStart = full.search(/<\/(?:script|style)\s*>$/i)
      if (openEnd <= 0 || closeStart < openEnd) return full
      const openTag = full.slice(0, openEnd)
      const closeTag = full.slice(closeStart)
      const inner = full
        .slice(openEnd, closeStart)
        .replace(/^\n+|\n+$/g, '')
        .split('\n')
        .filter((line) => line.trim().length > 0)
        .join('\n')
      return inner ? `${openTag}\n${inner}\n${closeTag}` : `${openTag}\n${closeTag}`
    },
  )
  // 顶层块之间：连续空行压成单个空行（块内已无空行，故多空行只会出现在块间）
  return withoutInnerBlanks.replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '')
}

/** 将示例源码规范为 script setup（按需）+ template 外壳 */
function formatPreviewSfc(raw: string, explicitScript = ''): string {
  const text = String(raw ?? '').replace(/^\uFEFF/, '').trim()
  const tplOpen = '<' + 'template>'
  const tplClose = '</' + 'template>'
  if (!text) return `${tplOpen}\n${tplClose}`

  const hasScriptTag = /<script\b/i.test(text)
  const hasRootTemplate = hasRootTemplateTag(text)

  // 已是完整 / 半完整 SFC：补齐缺失的根级 template；显式 script 可前置覆盖
  if (hasScriptTag || hasRootTemplate) {
    let out = text
    if (!hasRootTemplate) {
      out = `${out}\n\n${tplOpen}\n${tplClose}`
    }
    if (explicitScript.trim()) {
      out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script>\s*/gi, '')
      out = `${wrapScriptSetup(explicitScript)}\n\n${out.trim()}`
    }
    return compactSfcSectionBlanks(out.trim())
  }

  // 纯模板片段（可含 <template #slot>）：去公共缩进 → 缩进一档 → 外包根级 template
  const innerTpl = indentBlock(text)
  const templateBlock = innerTpl
    ? `${tplOpen}\n${innerTpl}\n${tplClose}`
    : `${tplOpen}\n${tplClose}`
  const scriptBlock = explicitScript.trim()
    ? wrapScriptSetup(explicitScript)
    : buildAutoScript(text)

  const merged = scriptBlock ? `${scriptBlock}\n\n${templateBlock}` : templateBlock
  return compactSfcSectionBlanks(merged)
}
</script>

<template>
  <div class="cp-demo" :class="{ 'is-expanded': expanded }">
    <div class="cp-demo__showcase">
      <slot />
    </div>

    <div v-if="expanded" class="cp-demo__source">
      <div v-if="showMeta" class="cp-demo__meta">
        <template v-if="codeTags.length">
          <span class="cp-demo__meta-lead">使用</span>
          <template v-for="(tag, i) in codeTags" :key="`${tag}-${i}`">
            <seed-tag type="info" effect="light" class="cp-demo__tag">{{ tag }}</seed-tag>
            <span v-if="tagJoiner(i, codeTags.length)" class="cp-demo__meta-join">{{
              tagJoiner(i, codeTags.length)
            }}</span>
          </template>
          <span v-if="codeDesc" class="cp-demo__meta-desc">{{ codeDesc }}</span>
        </template>
        <span v-else class="cp-demo__meta-desc">{{ codeDesc }}</span>
      </div>

      <seed-code-block
        :model-value="displayCode"
        mode="preview"
        :language="props.language"
        :title="props.title"
        readonly
        :min-rows="1"
        :max-rows="32"
      />
    </div>

    <div
      class="cp-demo__opener"
      role="button"
      tabindex="0"
      :aria-expanded="expanded"
      :aria-label="expanded ? '隐藏代码' : '显示代码'"
      @click="toggle"
      @keydown.enter.prevent="toggle"
      @keydown.space.prevent="toggle"
    >
      <span class="cp-demo__opener-inner">
        <svg
          class="cp-demo__caret"
          viewBox="0 0 12 12"
          width="12"
          height="12"
          aria-hidden="true"
        >
          <path
            d="M2.2 4.2 L6 8 L9.8 4.2"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="cp-demo__opener-text">{{ expanded ? '隐藏代码' : '显示代码' }}</span>
      </span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cp-demo {
  width: 100%;
  min-width: 0;
  border: 1px solid var(--border, #ebeef5);
  border-radius: var(--radius-md, 8px);
  background: var(--surface, #fff);
  /* 收起时裁圆角；展开须 visible，否则 sticky 吸底失效 */
  overflow: hidden;

  &.is-expanded {
    overflow: visible;
  }
}

.cp-demo__showcase {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  padding: 24px;
  box-sizing: border-box;
}

.cp-demo.is-expanded .cp-demo__showcase {
  border-radius: var(--radius-md, 8px) var(--radius-md, 8px) 0 0;
}

.cp-demo__opener {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 16px;
  border-top: 1px solid var(--border, #ebeef5);
  background: var(--surface, #fff);
  color: var(--secondary-text, #909399);
  cursor: pointer;
  user-select: none;
  transition:
    background var(--dur-fast, 0.2s) var(--ease-apple, ease),
    color var(--dur-fast, 0.2s) var(--ease-apple, ease);

  &:hover,
  &:focus-visible {
    background: var(--fill, #f5f7fa);
    color: var(--primary, #409eff);
    outline: none;

    .cp-demo__opener-text {
      opacity: 1;
      max-width: 6em;
      margin-left: 6px;
    }

    .cp-demo__caret {
      color: var(--primary, #409eff);
    }
  }
}

.cp-demo.is-expanded .cp-demo__opener {
  /* 相对帮助页中间栏滚动容器吸底，长代码上滚时仍可点「隐藏代码」 */
  position: sticky;
  bottom: 0;
  z-index: 20;
  /* --fill 为半透明，吸底叠在代码上会透底；改用不透明次级表面 */
  background: var(--surface-secondary, #f5f5f7);
  color: var(--primary, #409eff);
  border-radius: 0 0 var(--radius-md, 8px) var(--radius-md, 8px);
  box-shadow: 0 -6px 16px rgba(15, 23, 42, 0.06);

  &:hover,
  &:focus-visible {
    background: var(--surface-secondary, #f5f5f7);
  }

  .cp-demo__opener-text {
    opacity: 1;
    max-width: 6em;
    margin-left: 6px;
  }

  .cp-demo__caret {
    color: var(--primary, #409eff);
    transform: rotate(180deg);
  }
}

.cp-demo__opener-inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.cp-demo__caret {
  display: block;
  flex-shrink: 0;
  color: var(--secondary-text, #c0c4cc);
  transition:
    color var(--dur-fast, 0.2s) var(--ease-apple, ease),
    transform var(--dur-fast, 0.2s) var(--ease-apple, ease);
}

.cp-demo__opener-text {
  display: inline-block;
  overflow: hidden;
  max-width: 0;
  margin-left: 0;
  opacity: 0;
  white-space: nowrap;
  font-size: var(--fs-14, 14px);
  line-height: var(--lh-22, 22px);
  transition:
    opacity var(--dur-fast, 0.2s) var(--ease-apple, ease),
    max-width var(--dur-fast, 0.2s) var(--ease-apple, ease),
    margin-left var(--dur-fast, 0.2s) var(--ease-apple, ease);
}

.cp-demo__source {
  border-top: 1px solid var(--border, #ebeef5);
  padding: 0;
  background: var(--surface, #fff);
  /* 避免源码区自身裁切影响底栏吸底观感 */
  overflow: visible;

  :deep(.senro-code-block) {
    border: 0;
    border-radius: 0;
  }
}

/* 图 1：展开区属性 Tag + 描述（位于 CodeBlock 上方） */
.cp-demo__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 0;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--border, #ebeef5);
  font-size: var(--fs-14, 14px);
  line-height: var(--lh-22, 22px);
  color: var(--main-text, #303133);
  background: var(--surface, #fff);
}

.cp-demo__meta-lead,
.cp-demo__meta-join,
.cp-demo__meta-desc {
  color: var(--main-text, #303133);
}

.cp-demo__meta-desc {
  margin-left: 2px;
}

.cp-demo__tag {
  margin: 0 2px;
  vertical-align: middle;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono',
    'Courier New', monospace;
  font-weight: 500;

  :deep(.senro-tag__text) {
    font-family: inherit;
  }
}
</style>
