<!--
  业务说明：coding-ui · 全局【文本域】组件
  - 业务参考 Element Plus Input（type="textarea"）：多行文本输入
  - 能力：字数统计、最大长度、清空、禁用 / 只读、等宽字体变体、自适应高度
  - 约定：v-model 双向绑定；失焦触发 change；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroTextarea v-model="text" :rows="4" placeholder="请输入内容" show-word-limit :maxlength="200" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroTextarea' })

import { computed, nextTick, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 绑定值 */
    modelValue?: string
    /** 行数（autosize 关闭时生效） */
    rows?: number
    /** 占位提示 */
    placeholder?: string
    /** 禁用 */
    disabled?: boolean
    /** 只读 */
    readonly?: boolean
    /** 显示清空按钮 */
    clearable?: boolean
    /** 最大长度 */
    maxlength?: number
    /** 显示字数统计 */
    showWordLimit?: boolean
    /** 表单字段名 */
    name?: string
    /** 元素 id（供 label for 关联） */
    id?: string
    /** 无障碍标签 */
    ariaLabel?: string
    /** 等宽字体（代码 / 正则场景） */
    mono?: boolean
    /** 自适应高度：随内容增长，最高到 maxRows 行 */
    autosize?: boolean
    /** 自适应时最大行数 */
    maxRows?: number
    /** 最小高度（CSS 值），优先级高于 rows 推导高度 */
    minHeight?: string
  }>(),
  {
    modelValue: '',
    rows: 4,
    placeholder: '',
    disabled: false,
    readonly: false,
    clearable: false,
    showWordLimit: false,
    name: undefined,
    id: undefined,
    ariaLabel: undefined,
    mono: false,
    autosize: false,
    maxRows: 12,
    minHeight: '',
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: string]
  /** 值变化（失焦时触发） */
  change: [value: string]
  /** 失焦 */
  blur: [event: FocusEvent]
  /** 聚焦 */
  focus: [event: FocusEvent]
  /** 点击清空 */
  clear: []
}>()

/** 当前文本 */
const text = computed(() =>
  props.modelValue === undefined || props.modelValue === null ? '' : String(props.modelValue),
)

/** 输入控件 DOM */
const controlRef = ref<HTMLTextAreaElement | null>(null)

/** 聚焦态 */
const focused = ref(false)

/** 是否展示清空按钮 */
const showClear = computed(
  () => props.clearable && !props.disabled && !props.readonly && text.value.length > 0,
)

/** 字数统计 */
const wordCount = computed(() => text.value.length)

/** 容器样式（最小高度覆盖） */
const wrapStyle = computed(() => (props.minHeight ? { minHeight: props.minHeight } : undefined))

/** 自适应高度：重置后按 scrollHeight 重新计算，最高到 maxRows 行 */
function resize() {
  const el = controlRef.value
  if (!el || !props.autosize) return
  el.style.height = 'auto'
  const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || 22
  const maxHeight = props.maxRows * lineHeight
  const next = Math.min(el.scrollHeight, maxHeight)
  el.style.height = `${next}px`
  el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden'
}

/** 同步输入 */
function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
  if (props.autosize) resize()
}

/** 失焦 */
function onBlur(event: FocusEvent) {
  focused.value = false
  emit('blur', event)
  emit('change', text.value)
}

/** 聚焦 */
function onFocus(event: FocusEvent) {
  focused.value = true
  emit('focus', event)
}

/** 清空 */
function clear() {
  emit('update:modelValue', '')
  emit('clear')
  if (props.autosize) nextTick(resize)
}

// 外部赋值（如异步回填）时同步自适应高度
watch(
  () => props.modelValue,
  () => {
    if (props.autosize) nextTick(resize)
  },
)
</script>

<template>
  <div
    class="senro-textarea"
    :class="{
      'senro-textarea--focused': focused,
      'senro-textarea--disabled': disabled,
      'senro-textarea--readonly': readonly,
      'senro-textarea--mono': mono,
      'senro-textarea--autosize': autosize,
    }"
    :style="wrapStyle"
  >
    <textarea
      ref="controlRef"
      class="senro-textarea__control"
      :id="id"
      :value="text"
      :rows="autosize ? 1 : rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :name="name"
      :aria-label="ariaLabel"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
    />

    <div v-if="showClear || showWordLimit" class="senro-textarea__footer">
      <button
        v-if="showClear"
        type="button"
        class="senro-textarea__clear"
        aria-label="清空输入"
        @click="clear"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
        </svg>
      </button>
      <span v-if="showWordLimit" class="senro-textarea__count">
        {{ wordCount }}<template v-if="maxlength">/{{ maxlength }}</template>
      </span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-textarea {
  display: flex;
  flex-direction: column;
  gap: var(--size-4);
  width: 100%;
  min-width: 0;
  padding: var(--size-10) var(--size-12);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--fill);
  color: var(--title);
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;
}

.senro-textarea--focused {
  border-color: var(--primary-border);
  box-shadow: 0 0 0 3px var(--primary-bg);
}

.senro-textarea--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.senro-textarea__control {
  width: 100%;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--title);
  font-family: inherit;
  /* puffseed：已输入文案 14px；占位提示单独 12px（对齐 Input） */
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  outline: none;
  resize: vertical;

  &::placeholder {
    color: var(--secondary-text);
    opacity: 0.7;
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }
}

/* 移动端：输入字号提升到 16px，避免 iOS Safari 聚焦 <16px 时强制缩放；占位仍 12px */
@media (max-width: 640px) {
  .senro-textarea__control {
    font-size: var(--fs-16);
    line-height: var(--lh-24);

    &::placeholder {
      font-size: var(--fs-12);
      line-height: var(--lh-20);
    }
  }
}

/* 等宽字体变体（代码 / 正则场景） */
.senro-textarea--mono .senro-textarea__control {
  font-family: var(--font-mono);
}

/* 自适应高度：禁用手动拖拽 */
.senro-textarea--autosize .senro-textarea__control {
  resize: none;
}

.senro-textarea__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--size-8);
  min-height: var(--size-16);
}

.senro-textarea__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-20);
  height: var(--size-20);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--fill);
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover {
    background: var(--separator);
    color: var(--title);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-textarea__count {
  color: var(--secondary-text);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}
</style>
