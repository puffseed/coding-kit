<!--
  业务说明：全局【计数器】组件（coding-ui，数值步进器）
  - 结构：[-] 数值输入 [+]，两侧步进按钮 + 中间可输入
  - 支持 min / max / step / 禁用；越界自动钳制；手输失焦或回车时归一化
  - 空输入不强制回填（避免打断输入），失焦时回落到最近合法值

  ========== 使用示例 ==========
  <Counter v-model="weight" :min="0" :max="100" :step="1" aria-label="抽奖概率百分比" />
  <Counter v-model="count" :min="1" :max="99" size="small" unit="%" />
-->
<script setup lang="ts">
defineOptions({ name: 'Counter' })

import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 绑定值 */
    modelValue?: number
    /** 最小值 */
    min?: number
    /** 最大值 */
    max?: number
    /** 步长 */
    step?: number
    /** 精度（小数位，默认随 step 推导） */
    precision?: number
    /** 单位后缀（展示在输入框内右侧） */
    unit?: string
    /** 禁用 */
    disabled?: boolean
    /** 尺寸：large 36px / default 30px / small 24px */
    size?: 'large' | 'default' | 'small'
    /** 占位提示 */
    placeholder?: string
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    modelValue: 0,
    min: -Number.MAX_SAFE_INTEGER,
    max: Number.MAX_SAFE_INTEGER,
    step: 1,
    precision: undefined,
    unit: '',
    disabled: false,
    size: 'default',
    placeholder: '',
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}>()

/** 由 step 推导小数位（step=0.1 → 1 位） */
const derivedPrecision = computed(() => {
  if (props.precision !== undefined) return props.precision
  const s = String(props.step)
  const dot = s.indexOf('.')
  return dot < 0 ? 0 : s.length - dot - 1
})

/** 输入框展示文本（受控值格式化；聚焦时展示原始手输内容） */
const focused = ref(false)
const draft = ref('')
const display = computed(() => {
  if (focused.value) return draft.value
  return format(props.modelValue)
})

function clamp(value: number): number {
  const limited = Math.min(props.max, Math.max(props.min, value))
  const stepBase = Number.isFinite(limited) ? limited : props.min
  // 按 step 对齐到网格（从 min 起算），避免浮点漂移
  const aligned = props.min + Math.round((stepBase - props.min) / props.step) * props.step
  return round(aligned)
}

function round(value: number): number {
  const p = derivedPrecision.value
  const factor = 10 ** p
  return Math.round(value * factor) / factor
}

function format(value: number): string {
  if (!Number.isFinite(value)) return ''
  return value.toFixed(derivedPrecision.value)
}

function commit(raw: string) {
  const trimmed = raw.trim()
  if (!trimmed) {
    draft.value = ''
    emit('update:modelValue', clamp(props.min <= 0 && props.max >= 0 ? 0 : props.min))
    return
  }
  const parsed = Number(trimmed)
  const next = Number.isFinite(parsed) ? clamp(parsed) : clamp(props.modelValue)
  emit('update:modelValue', next)
  emit('change', next)
}

/** 步进 */
function stepBy(direction: 1 | -1) {
  if (props.disabled) return
  const base = Number.isFinite(props.modelValue) ? props.modelValue : clamp(props.min)
  const next = clamp(base + direction * props.step)
  if (next === props.modelValue) return
  emit('update:modelValue', next)
  emit('change', next)
}

const atMin = computed(() => props.modelValue <= props.min)
const atMax = computed(() => props.modelValue >= props.max)

function onFocus() {
  focused.value = true
  draft.value = Number.isFinite(props.modelValue) ? format(props.modelValue) : ''
}

function onBlur() {
  focused.value = false
  commit(draft.value)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    (event.target as HTMLInputElement).blur()
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    stepBy(1)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    stepBy(-1)
  }
}

function onInput(event: Event) {
  draft.value = (event.target as HTMLInputElement).value
}

watch(
  () => props.modelValue,
  () => {
    if (focused.value) draft.value = format(props.modelValue)
  },
)
</script>

<template>
  <div
    class="senro-counter"
    :class="{
      'senro-counter--large': size === 'large',
      'senro-counter--small': size === 'small',
      'senro-counter--disabled': disabled,
    }"
  >
    <button
      type="button"
      class="senro-counter__btn"
      :disabled="disabled || atMin"
      aria-label="减少"
      @click="stepBy(-1)"
    >
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
        <path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
    <div class="senro-counter__field">
      <input
        class="senro-counter__input"
        type="text"
        inputmode="decimal"
        :value="display"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-label="ariaLabel"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        @keydown="onKeydown"
      >
      <span v-if="unit" class="senro-counter__unit">{{ unit }}</span>
    </div>
    <button
      type="button"
      class="senro-counter__btn"
      :disabled="disabled || atMax"
      aria-label="增加"
      @click="stepBy(1)"
    >
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true">
        <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.senro-counter {
  display: inline-flex;
  align-items: stretch;
  height: var(--size-30);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  overflow: hidden;
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease;

  &:focus-within {
    border-color: var(--primary-border);
    box-shadow: 0 0 0 3px var(--primary-bg);
  }

  &--disabled {
    opacity: 0.55;
  }

  &--large {
    height: var(--size-36);
  }

  &--small {
    height: var(--size-24);
  }
}

.senro-counter__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-24);
  padding: 0;
  border: none;
  background: var(--fill);
  color: var(--secondary-text);
  cursor: pointer;
  transition: color var(--dur-fast) ease, background var(--dur-fast) ease;

  &:hover:not(:disabled) {
    color: var(--primary);
    background: var(--primary-bg);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.senro-counter__field {
  position: relative;
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  /* 固定窄输入区，避免 text input 默认 size=20 撑宽 */
  width: var(--size-48);
  min-width: 0;
}

.senro-counter__field:has(.senro-counter__unit) {
  width: calc(var(--size-48) + var(--size-12));
}

.senro-counter__input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  /* 左右内边距 8px，单位时右侧再让位 */
  padding: 0 var(--size-8);
  border: none;
  background: transparent;
  color: var(--main-text);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: 1;
  text-align: center;
  outline: none;

  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    appearance: none;
    margin: 0;
  }
}

.senro-counter__unit {
  position: absolute;
  right: var(--size-6);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  pointer-events: none;
}

.senro-counter__field:has(.senro-counter__unit) .senro-counter__input {
  padding-right: var(--size-20);
}
</style>
