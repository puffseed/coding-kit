<!--
  业务说明：coding-ui · 全局【滑块】组件
  - 用途：区间数值调节（压缩质量 / 缩放比例 / 圆角半径 / 水印透明度等）
  - 能力：说明文案、当前值展示、禁用态、尺寸三档（large / default / small）
  - 约定：v-model 双向绑定（数值）；样式统一走站点 Token

  ========== 使用示例 ==========
  <Slider v-model="quality" :min="1" :max="100" label="压缩质量" show-value />
-->
<script setup lang="ts">
defineOptions({ name: 'Slider' })

import { computed } from 'vue'

/** 滑块尺寸：large / default / small */
export type SliderSize = 'large' | 'default' | 'small'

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
    /** 左侧说明文案 */
    label?: string
    /** 是否展示当前值 */
    showValue?: boolean
    /** 当前值单位 */
    unit?: string
    /** 禁用 */
    disabled?: boolean
    /** 尺寸 */
    size?: SliderSize
    /** 元素 id */
    id?: string
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    modelValue: 0,
    min: 0,
    max: 100,
    step: 1,
    label: '',
    showValue: true,
    unit: '',
    disabled: false,
    size: 'default',
    id: undefined,
    ariaLabel: '',
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: number]
  /** 输入中（拖动时连续触发） */
  input: [value: number]
  /** 释放 / 变更（拖动结束时触发） */
  change: [value: number]
}>()

/** 当前值 */
const current = computed(() => Number(props.modelValue) || 0)

/** 填充百分比（用于轨道进度色） */
const fillPercent = computed(() => {
  const span = props.max - props.min
  if (span <= 0) return 0
  return Math.min(100, Math.max(0, ((current.value - props.min) / span) * 100))
})

/** 轨道填充样式 */
const rangeStyle = computed(() => ({ '--fill-pct': fillPercent.value + '%' }))

/** 同步输入 */
function onInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  emit('update:modelValue', value)
  emit('input', value)
}

/** 释放（拖动结束） */
function onChange(event: Event) {
  emit('change', Number((event.target as HTMLInputElement).value))
}
</script>

<template>
  <div
    class="senro-slider"
    :class="{
      'senro-slider--large': size === 'large',
      'senro-slider--small': size === 'small',
      'senro-slider--disabled': disabled,
    }"
  >
    <label v-if="label" class="senro-slider__label">{{ label }}</label>
    <input
      class="senro-slider__range"
      type="range"
      :id="id"
      :value="current"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :aria-label="ariaLabel || label"
      :style="rangeStyle"
      @input="onInput"
      @change="onChange"
    >
    <span v-if="showValue" class="senro-slider__value">{{ current }}{{ unit }}</span>
  </div>
</template>

<style lang="scss" scoped>
.senro-slider {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  width: 100%;
  min-width: 0;
}

.senro-slider__label {
  flex-shrink: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  white-space: nowrap;
}

.senro-slider__value {
  flex-shrink: 0;
  min-width: var(--size-40);
  color: var(--primary);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: right;
  font-variant-numeric: tabular-nums;
}

/* ===== 轨道（Apple 风格：进度填充 + 圆形拇指） ===== */
.senro-slider__range {
  flex: 1;
  min-width: 0;
  -webkit-appearance: none;
  appearance: none;
  height: var(--size-6);
  border: none;
  border-radius: var(--radius-pill);
  background: linear-gradient(
    to right,
    var(--primary) 0%,
    var(--primary) var(--fill-pct, 50%),
    var(--fill) var(--fill-pct, 50%),
    var(--fill) 100%
  );
  outline: none;
  cursor: pointer;
}

.senro-slider__range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: var(--size-16);
  height: var(--size-16);
  border: 2px solid var(--primary);
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.senro-slider__range:hover::-webkit-slider-thumb,
.senro-slider__range:active::-webkit-slider-thumb {
  transform: scale(1.15);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.24);
}

.senro-slider__range::-moz-range-thumb {
  width: var(--size-16);
  height: var(--size-16);
  border: 2px solid var(--primary);
  border-radius: 50%;
  background: var(--surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
}

.senro-slider__range::-moz-range-track {
  height: var(--size-6);
  border-radius: var(--radius-pill);
  background: transparent;
}

.senro-slider__range:focus-visible {
  box-shadow: 0 0 0 3px var(--primary-bg);
}

/* ===== 尺寸：large / default（基线）/ small ===== */
.senro-slider--large .senro-slider__range {
  height: var(--size-8);
}

.senro-slider--large .senro-slider__range::-webkit-slider-thumb {
  width: var(--size-20);
  height: var(--size-20);
}

.senro-slider--large .senro-slider__range::-moz-range-thumb {
  width: var(--size-20);
  height: var(--size-20);
}

.senro-slider--small .senro-slider__range {
  height: var(--size-4);
}

.senro-slider--small .senro-slider__range::-webkit-slider-thumb {
  width: var(--size-12);
  height: var(--size-12);
}

.senro-slider--small .senro-slider__range::-moz-range-thumb {
  width: var(--size-12);
  height: var(--size-12);
}

.senro-slider--disabled {
  opacity: 0.55;
}

.senro-slider--disabled .senro-slider__range {
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  .senro-slider__range::-webkit-slider-thumb {
    transition: none;
  }
}
</style>
