<!--
  业务说明：coding-ui · 全局【输入框】组件
  - 业务参考 Element Plus Input：单行输入 / 文本域 / 密码三种形态
  - 能力：清空按钮（默认开启）、字数统计、前后缀插槽、禁用 / 只读、三档尺寸（large 36px / default 30px / small 24px）、原生表单属性透传
  - 约定：v-model 双向绑定；回车触发 enter；清空触发 clear；样式统一走站点 Token
  - 禁用：自身 disabled，或处于 Form disabled 上下文时自动禁用
-->
<script setup lang="ts">
defineOptions({ name: 'Input' })

import { computed, inject, ref } from 'vue'
import { FORM_CONTEXT_KEY, type FormContext } from './Form.vue'

const props = withDefaults(
  defineProps<{
    /** 绑定值 */
    modelValue?: string | number
    /** 形态（text / password / textarea / number 及常用原生输入类型） */
    type?:
      | 'text'
      | 'password'
      | 'textarea'
      | 'number'
      | 'datetime-local'
      | 'date'
      | 'time'
      | 'url'
      | 'email'
      | 'tel'
      | 'search'
    /** 尺寸 */
    size?: 'large' | 'default' | 'small'
    /** 占位提示 */
    placeholder?: string
    /** 禁用 */
    disabled?: boolean
    /** 只读 */
    readonly?: boolean
    /** 显示清空按钮（默认开启，有值即显示） */
    clearable?: boolean
    /**
     * 禁用密码可见切换（小眼睛）
     * - 编辑回显密文掩码等场景：无明文可窥，图标保留但不可点
     */
    passwordToggleDisabled?: boolean
    /** 最大长度 */
    maxlength?: number
    /** 显示字数统计 */
    showWordLimit?: boolean
    /** 文本域行数 */
    rows?: number
    /** 自动填充策略 */
    autocomplete?: string
    /** 屏蔽浏览器 / 密码管理器自动填充登录凭据（API Key 等非登录密钥场景） */
    guardAutofill?: boolean
    /** 关闭拼写检查（密钥 / 代码类输入） */
    spellcheck?: boolean
    /** 表单字段名 */
    name?: string
    /** 元素 id（供 label for 关联） */
    id?: string
    /** 无障碍标签 */
    ariaLabel?: string
    /** 文本域使用等宽字体（代码 / 正则场景） */
    mono?: boolean
    /** 数字键盘提示 */
    inputmode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
    /** 数值最小值（number 类型） */
    min?: number | string
    /** 数值最大值（number 类型） */
    max?: number | string
    /** 数值步长（number 类型） */
    step?: number | string
  }>(),
  {
    modelValue: '',
    type: 'text',
    size: 'default',
    placeholder: '',
    disabled: false,
    readonly: false,
    clearable: true,
    passwordToggleDisabled: false,
    showWordLimit: false,
    rows: 4,
    autocomplete: 'off',
    guardAutofill: false,
    spellcheck: undefined,
    name: undefined,
    id: undefined,
    ariaLabel: undefined,
    mono: false,
    inputmode: undefined,
    min: undefined,
    max: undefined,
    step: undefined,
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
  /** 回车（文本域除外） */
  enter: [event: KeyboardEvent]
}>()

const form = inject<FormContext | null>(FORM_CONTEXT_KEY, null)

/** 当前文本 */
const text = computed(() =>
  props.modelValue === undefined || props.modelValue === null ? '' : String(props.modelValue),
)

/** 输入控件 DOM（供父组件定位光标 / 读取选区） */
const controlRef = ref<HTMLInputElement | HTMLTextAreaElement | null>(null)

/** 聚焦态 */
const focused = ref(false)

/** 密码可见态 */
const passwordVisible = ref(false)

/** 实际禁用：自身 prop 或 Form 整表禁用 */
const isDisabled = computed(() => props.disabled || !!form?.disabled.value)

/** 实际输入类型（密码可切换明文；toggle 禁用时强制密文） */
const inputType = computed(() => {
  if (props.type === 'password') {
    if (props.passwordToggleDisabled) return 'password'
    return passwordVisible.value ? 'text' : 'password'
  }
  if (props.type === 'number') return 'number'
  if (props.type === 'textarea') return 'text'
  return props.type
})

/** 是否展示清空按钮 */
const showClear = computed(
  () => props.clearable && !isDisabled.value && !props.readonly && text.value.length > 0,
)

/**
 * 实际自动填充策略：
 * - guardAutofill：屏蔽浏览器 / 密码管理器把已存登录凭据灌入本字段
 *   · 密码类字段用 new-password 语义（浏览器不会回填已存凭据）
 *   · 文本类字段退回 off（同样不回填，且不触发「生成强密码」提示）
 * - 否则沿用业务显式传入的 autocomplete（默认 off）
 */
const effectiveAutocomplete = computed(() => {
  if (!props.guardAutofill) return props.autocomplete
  return props.type === 'password' ? 'new-password' : 'off'
})

/** 密码管理器忽略标记（guardAutofill 开启时附加到真实控件上） */
const autofillGuardAttrs = computed(() =>
  props.guardAutofill
    ? {
        'data-1p-ignore': 'true',
        'data-lpignore': 'true',
        'data-form-type': 'other',
      }
    : {},
)

/** 字数统计 */
const wordCount = computed(() => text.value.length)

/** 同步输入 */
function onInput(event: Event) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement
  emit('update:modelValue', target.value)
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

/** 回车 */
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && props.type !== 'textarea') {
    emit('enter', event)
  }
}

/** 清空 */
function clear() {
  emit('update:modelValue', '')
  emit('clear')
}

/** 文本域自定义拖拽缩放（手柄放在字数统计右侧） */
function onResizeStart(event: PointerEvent) {
  if (isDisabled.value || props.readonly || event.button !== 0) return
  const el = controlRef.value
  if (!(el instanceof HTMLTextAreaElement)) return
  const handle = event.currentTarget as HTMLElement | null
  const startY = event.clientY
  const startH = el.getBoundingClientRect().height
  handle?.setPointerCapture?.(event.pointerId)

  const onMove = (ev: PointerEvent) => {
    const next = Math.max(72, Math.round(startH + (ev.clientY - startY)))
    el.style.height = `${next}px`
  }
  const onUp = (ev: PointerEvent) => {
    handle?.releasePointerCapture?.(ev.pointerId)
    handle?.removeEventListener('pointermove', onMove)
    handle?.removeEventListener('pointerup', onUp)
    handle?.removeEventListener('pointercancel', onUp)
  }
  handle?.addEventListener('pointermove', onMove)
  handle?.addEventListener('pointerup', onUp)
  handle?.addEventListener('pointercancel', onUp)
}

/** 暴露聚焦方法（供父组件调用） */
function focus() {
  controlRef.value?.focus()
}

/** 暴露内部控件与聚焦方法 */
defineExpose({ focus, control: controlRef })
</script>

<template>
  <div
    class="senro-input"
    :class="[
      {
        'senro-input--large': size === 'large',
        'senro-input--small': size === 'small',
        'senro-input--textarea': type === 'textarea',
        'senro-input--focused': focused,
        'senro-input--disabled': isDisabled,
        'senro-input--mono': mono,
      },
    ]"
  >
    <span v-if="$slots.prefix" class="senro-input__prefix">
      <slot name="prefix" />
    </span>

    <textarea
      v-if="type === 'textarea'"
      ref="controlRef"
      class="senro-input__control senro-input__control--textarea"
      :value="text"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :name="name"
      :id="id"
      :aria-label="ariaLabel"
      :autocomplete="effectiveAutocomplete"
      :spellcheck="spellcheck"
      :inputmode="inputmode"
      v-bind="autofillGuardAttrs"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
    />
    <input
      v-else
      ref="controlRef"
      class="senro-input__control"
      :type="inputType"
      :value="text"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly"
      :maxlength="maxlength"
      :name="name"
      :id="id"
      :aria-label="ariaLabel"
      :autocomplete="effectiveAutocomplete"
      :spellcheck="spellcheck"
      :inputmode="inputmode"
      :min="min"
      :max="max"
      :step="step"
      v-bind="autofillGuardAttrs"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown="onKeydown"
    >

    <button
      v-if="type === 'password'"
      type="button"
      class="senro-input__suffix-btn"
      :disabled="isDisabled || passwordToggleDisabled"
      :aria-label="
        passwordToggleDisabled
          ? '密文不可查看'
          : passwordVisible
            ? '隐藏密码'
            : '显示密码'
      "
      @click="passwordVisible = !passwordVisible"
    >
      <!-- 睁眼：明文可见；闭眼：密文隐藏 -->
      <svg
        v-if="passwordVisible"
        viewBox="0 0 24 24"
        width="15"
        height="15"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6" />
      </svg>
      <svg v-else viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true">
        <path
          d="M3 3l18 18M10.6 10.6A3 3 0 0 0 13.4 13.4M9.4 5.6A10.5 10.5 0 0 1 12 5.5C18 5.5 21.5 12 21.5 12a18.4 18.4 0 0 1-4.1 4.7M6.1 6.1A18.5 18.5 0 0 0 2.5 12S6 18.5 12 18.5a10.2 10.2 0 0 0 4.2-.9"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <span v-if="$slots.suffix" class="senro-input__suffix">
      <slot name="suffix" />
    </span>

    <button v-if="showClear" type="button" class="senro-input__suffix-btn" aria-label="清空输入" @click="clear">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
        <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
      </svg>
    </button>

    <!-- 单行：字数统计仍跟在右侧 -->
    <span v-if="showWordLimit && type !== 'textarea'" class="senro-input__count">
      {{ wordCount }}<template v-if="maxlength">/{{ maxlength }}</template>
    </span>

    <!-- 文本域底栏：字数统计 + 右侧缩放手柄 -->
    <div v-if="type === 'textarea'" class="senro-input__footer">
      <span v-if="showWordLimit" class="senro-input__count">
        {{ wordCount }}<template v-if="maxlength">/{{ maxlength }}</template>
      </span>
      <button
        v-if="!isDisabled && !readonly"
        type="button"
        class="senro-input__resize"
        aria-label="拖拽调整高度"
        @pointerdown.prevent="onResizeStart"
      >
        <svg viewBox="0 0 10 10" width="10" height="10" fill="none" aria-hidden="true">
          <path d="M8 2L2 8M9 5L5 9M9 8L8 9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-input {
  display: inline-flex;
  align-items: center;
  gap: var(--size-6);
  width: 100%;
  min-width: 0;
  height: var(--size-30);
  padding: 0 var(--size-12);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--fill);
  color: var(--title);
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;
}

.senro-input--focused {
  border-color: var(--primary-border);
  box-shadow: 0 0 0 3px var(--primary-bg);
}

.senro-input--disabled {
  opacity: 0.55;
  cursor: not-allowed;

  /* 内部控件悬停时仍走禁用光标（原生 input 默认会盖掉父级 cursor） */
  .senro-input__control,
  .senro-input__suffix-btn,
  .senro-input__prefix,
  .senro-input__suffix,
  .senro-input__count {
    cursor: not-allowed;
  }
}

.senro-input__control {
  flex: 1;
  min-width: 0;
  height: var(--size-40);
  border: none;
  background: transparent;
  color: var(--title);
  font-family: inherit;
  /* puffseed：已输入文案 14px；占位提示单独 12px */
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  outline: none;

  &::placeholder {
    color: var(--secondary-text);
    opacity: 0.7;
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }

  /* Edge / IE：隐藏原生密码可见切换与清除钮，避免与组件后缀眼睛图标叠成双眼睛 */
  &::-ms-reveal,
  &::-ms-clear {
    display: none;
  }
}

/* 移动端：输入字号提升到 16px，避免 iOS Safari 聚焦 <16px 输入框时强制缩放页面；占位仍保持 12px */
@media (max-width: 640px) {
  .senro-input__control {
    font-size: var(--fs-16);
    line-height: var(--lh-24);

    &::placeholder {
      font-size: var(--fs-12);
      line-height: var(--lh-20);
    }
  }
}

.senro-input__control--textarea {
  /* flex:none：避免列布局 flex:1 盖掉拖拽写入的 height */
  flex: none;
  width: 100%;
  height: auto;
  min-height: calc(var(--lh-22) * 3);
  padding: var(--size-4) 0 0;
  line-height: var(--lh-22);
  /* 原生手柄关闭：改由底栏自定义手柄（位于字数统计右侧） */
  resize: none;
  overflow: auto;
}

/* 等宽字体变体（代码 / 正则场景） */
.senro-input--mono .senro-input__control--textarea {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
}

.senro-input__prefix,
.senro-input__suffix {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  color: var(--secondary-text);
}

.senro-input__suffix-btn {
  flex-shrink: 0;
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

  &:hover:not(:disabled) {
    background: var(--separator);
    color: var(--title);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.senro-input__count {
  flex-shrink: 0;
  color: var(--secondary-text);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

/* ===== 尺寸：large 36px / default 30px（基线）/ small 24px ===== */
.senro-input--large {
  height: var(--size-36);

  .senro-input__control {
    height: var(--size-36);
    font-size: var(--fs-14);
    line-height: var(--lh-22);
  }
}

.senro-input--small {
  height: var(--size-24);
  padding: 0 var(--size-8);

  .senro-input__control {
    height: var(--size-24);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }
}

/* 文本域：列布局；底栏右对齐「字数 + 缩放手柄」 */
.senro-input--textarea {
  flex-direction: column;
  align-items: stretch;
  height: auto;
  padding: var(--size-10) var(--size-12) var(--size-8);

  .senro-input__control {
    height: auto;
  }
}

.senro-input__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--size-6);
  flex-shrink: 0;
  margin-top: var(--size-4);
  min-height: var(--size-20);
}

.senro-input__resize {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-20);
  height: var(--size-20);
  padding: 0;
  border: none;
  border-radius: var(--radius-xs, 4px);
  background: transparent;
  color: var(--secondary-text);
  cursor: ns-resize;
  user-select: none;
  touch-action: none;

  &:hover {
    color: var(--title);
    background: color-mix(in srgb, var(--title) 6%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 1px;
  }
}
</style>