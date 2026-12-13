<!--
  业务说明：coding-ui · 全局【输入框】组件
  - 业务参考 Element Plus Input：单行输入 / 密码 / 复合型（prepend · append）
  - 能力：清空（默认开启）、输入长度限制（maxlength + showWordLimit）、内嵌 prefix/suffix · 外侧 prepend/append、禁用 / 只读、三档尺寸
  - 约定：v-model 双向绑定；回车触发 enter；清空触发 clear；多行请用 Textarea
  - 禁用：自身 disabled，或处于 Form disabled 上下文时自动禁用

  ========== 使用示例 ==========
  <Input v-model="name" :maxlength="20" show-word-limit placeholder="最多 20 字" />
  <Input v-model="url" placeholder="请输入内容">
    <template #prepend>Http://</template>
  </Input>
-->
<script setup lang="ts">
defineOptions({ name: 'Input' })

import { computed, inject, ref, useSlots } from 'vue'
import { FORM_CONTEXT_KEY, type FormContext } from './Form/index.vue'

const props = withDefaults(
  defineProps<{
    /** 绑定值 */
    modelValue?: string | number
    /** 形态（text / password / number 及常用原生输入类型；多行用 Textarea） */
    type?:
      | 'text'
      | 'password'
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
    /**
     * 输入长度限制（原生 maxlength；超出不可再输入）
     * 常与 showWordLimit 搭配展示「已输入/上限」
     */
    maxlength?: number
    /** 显示字数统计（设 maxlength 时展示为 n/max，否则仅展示已输入字数） */
    showWordLimit?: boolean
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
    autocomplete: 'off',
    guardAutofill: false,
    spellcheck: undefined,
    name: undefined,
    id: undefined,
    ariaLabel: undefined,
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
  /** 回车 */
  enter: [event: KeyboardEvent]
}>()

const slots = useSlots()
const form = inject<FormContext | null>(FORM_CONTEXT_KEY, null)

/** 复合型：存在外侧前置 / 后置插槽 */
const isComposite = computed(() => Boolean(slots.prepend || slots.append))

/** 当前文本 */
const text = computed(() =>
  props.modelValue === undefined || props.modelValue === null ? '' : String(props.modelValue),
)

/** 输入控件 DOM（供父组件定位光标 / 读取选区） */
const controlRef = ref<HTMLInputElement | null>(null)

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
  const target = event.target as HTMLInputElement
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
  if (event.key === 'Enter') emit('enter', event)
}

/** 清空 */
function clear() {
  emit('update:modelValue', '')
  emit('clear')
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
    class="senro-input-wrap"
    :class="{
      'senro-input-wrap--composite': isComposite,
      'senro-input-wrap--large': size === 'large',
      'senro-input-wrap--small': size === 'small',
      'senro-input-wrap--disabled': isDisabled,
    }"
  >
    <div v-if="$slots.prepend" class="senro-input__addon senro-input__addon--prepend">
      <slot name="prepend" />
    </div>

    <div
      class="senro-input"
      :class="{
        'senro-input--large': size === 'large',
        'senro-input--small': size === 'small',
        'senro-input--focused': focused,
        'senro-input--disabled': isDisabled,
        'senro-input--with-prepend': !!$slots.prepend,
        'senro-input--with-append': !!$slots.append,
      }"
    >
      <span v-if="$slots.prefix" class="senro-input__prefix">
        <slot name="prefix" />
      </span>

      <input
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

      <span v-if="showWordLimit" class="senro-input__count">
        {{ wordCount }}<template v-if="maxlength">/{{ maxlength }}</template>
      </span>
    </div>

    <div v-if="$slots.append" class="senro-input__addon senro-input__addon--append">
      <slot name="append" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 外壳：普通单框与复合型共用；非复合时透明承接宽度 */
.senro-input-wrap {
  display: inline-flex;
  align-items: stretch;
  width: 100%;
  min-width: 0;
  vertical-align: middle;
}

.senro-input-wrap--disabled {
  opacity: 0.55;
  cursor: not-allowed;

  .senro-input__addon,
  .senro-input__addon :deep(*) {
    cursor: not-allowed;
    pointer-events: none;
  }
}

/* ===== 复合型前置 / 后置 ===== */
.senro-input__addon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  padding: 0 var(--size-12);
  border: var(--border-1) solid var(--border);
  background: var(--surface-muted, color-mix(in srgb, var(--fill) 88%, var(--title) 4%));
  color: var(--secondary-text);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  white-space: nowrap;

  :deep(button),
  :deep(.senro-select),
  :deep(.senro-tabs) {
    margin: 0;
  }

  /* 插槽内 Select / 按钮贴齐 addon，去掉多余描边感 */
  :deep(.senro-select),
  :deep(.senro-input-wrap) {
    width: auto;
    min-width: 96px;
  }

  :deep(.senro-select .senro-select__trigger),
  :deep(button) {
    height: 100%;
    border: none;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }
}

.senro-input__addon--prepend {
  border-right: 0;
  border-radius: var(--radius-md) 0 0 var(--radius-md);
}

.senro-input__addon--append {
  border-left: 0;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
}

.senro-input-wrap--large .senro-input__addon {
  padding: 0 var(--size-14, 14px);
  font-size: var(--fs-14);
}

.senro-input-wrap--small .senro-input__addon {
  padding: 0 var(--size-8);
  font-size: var(--fs-12);
}

.senro-input {
  display: inline-flex;
  align-items: center;
  gap: var(--size-6);
  flex: 1;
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

.senro-input--with-prepend {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.senro-input--with-append {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.senro-input--focused {
  border-color: var(--primary-border);
  box-shadow: 0 0 0 3px var(--primary-bg);
  z-index: 1;
}

.senro-input--disabled {
  cursor: not-allowed;

  .senro-input__control,
  .senro-input__suffix-btn,
  .senro-input__prefix,
  .senro-input__suffix,
  .senro-input__count {
    cursor: not-allowed;
  }
}

/* 非复合单框禁用：自身降透明度（复合型由 wrap 统一降透） */
.senro-input-wrap:not(.senro-input-wrap--composite):not(.senro-input-wrap--disabled)
  > .senro-input--disabled {
  opacity: 0.55;
}

.senro-input-wrap--disabled > .senro-input--disabled {
  opacity: 1;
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
</style>
