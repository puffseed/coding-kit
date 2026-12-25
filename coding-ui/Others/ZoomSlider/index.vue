 <!--
  业务说明：coding-ui · Others · 【ZoomSlider 缩放滑杆】
  - 能力：「缩小 − / 滑杆轨道 / 放大 +」三段一体缩放控件（图片缩放 / 画布缩放 / 视图比例调节等）
  - 交互：− / + 采用 SeedButton pearl 玻璃圆形按钮（16×16px），按 step 步进（到达边界自动禁用），拖动滑杆连续调节
  - 约定：v-model 双向绑定（数值）；样式统一走站点 Token；不内置任何业务语义（百分比 / 像素由业务解释）

  ========== 使用示例 ==========
  <SeedZoomSlider v-model="scale" :min="25" :max="200" :step="5" />
-->
<script setup lang="ts">
import { computed } from 'vue'
import SeedButton from '../../Basics/Button/index.vue'

defineOptions({ name: 'SeedZoomSlider' })

const props = withDefaults(
  defineProps<{
    /** 绑定值（当前缩放值） */
    modelValue?: number
    /** 最小值（缩小下限） */
    min?: number
    /** 最大值（放大上限） */
    max?: number
    /** 步长（± 按钮单次增减量） */
    step?: number
    /** 是否展示当前值 */
    showValue?: boolean
    /** 当前值单位（如 %） */
    unit?: string
    /** 禁用 */
    disabled?: boolean
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    modelValue: 100,
    min: 0,
    max: 100,
    step: 1,
    showValue: false,
    unit: '',
    disabled: false,
    ariaLabel: '',
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: number]
  /** 释放 / 变更（拖动结束或点击 ± 后触发） */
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

/** 是否到达缩小下限 / 放大上限 */
const atMin = computed(() => current.value <= props.min)
const atMax = computed(() => current.value >= props.max)

/** 应用新值（clamp 后回抛） */
function apply(value: number) {
  const clamped = Math.min(props.max, Math.max(props.min, value))
  if (clamped === current.value) return
  emit('update:modelValue', clamped)
  emit('change', clamped)
}

/** 缩小一步 */
function zoomOut() {
  if (!props.disabled && !atMin.value) apply(current.value - props.step)
}

/** 放大一步 */
function zoomIn() {
  if (!props.disabled && !atMax.value) apply(current.value + props.step)
}

/** 拖动同步 */
function onInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value)
  emit('update:modelValue', value)
}

/** 拖动释放 */
function onChange(event: Event) {
  apply(Number((event.target as HTMLInputElement).value))
}
</script>

<template>
  <div
    class="senro-zoom-slider"
    :class="{ 'senro-zoom-slider--disabled': disabled }"
  >
    <SeedButton
      class="senro-zoom-slider__btn"
      type="primary"
      variant="pearl"
      category="circle"
      size="small"
      :disabled="disabled || atMin"
      aria-label="缩小"
      @click="zoomOut"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 8h9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />
      </svg>
    </SeedButton>

    <input
      class="senro-zoom-slider__range"
      type="range"
      :value="current"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :aria-label="ariaLabel || '缩放'"
      :style="rangeStyle"
      @input="onInput"
      @change="onChange"
    >

    <SeedButton
      class="senro-zoom-slider__btn"
      type="primary"
      variant="pearl"
      category="circle"
      size="small"
      :disabled="disabled || atMax"
      aria-label="放大"
      @click="zoomIn"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none" />
      </svg>
    </SeedButton>

    <span v-if="showValue" class="senro-zoom-slider__value">{{ current }}{{ unit }}</span>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
