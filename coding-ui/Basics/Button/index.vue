<!--
  业务说明：coding-ui · 全局【按钮】组件
  - 分类 category：
    · rounded（默认）：圆角按钮，内容可为文字 / 图标 / 图标+文字（由插槽决定）
    · circle：圆形按钮，仅图标（布局恒 1:1，圆角 50%）
  - 风格 variant：
    · basic（默认）：扁平实色；悬停切换至 --*-hover（无玻璃光影）
    · pearl：Pearl 玻璃质感（光斑 / 内嵌高光；圆角默认 --radius-pill；仅语义实色）
    · plain：浅底 + 语义描边与文字；悬停变为实色填充（白字）
  - 语义色 type：primary（默认）/ success / info / warning / danger / secondary（默认描边钮）
  - 尺寸 size：large 36px / default 30px / small 24px
  - 约定：loading 与 disabled 时拦截 click；样式统一走站点 Token

  ========== 使用示例 ==========
  <Button type="secondary">默认</Button>
  <Button type="primary">主要</Button>
  <Button type="primary" variant="pearl">Pearl 主要</Button>
  <Button type="primary" variant="plain">朴素主要</Button>
  <Button type="secondary" category="circle" size="small" aria-label="更多">
    <template #icon>…</template>
  </Button>
-->
<script setup lang="ts">
defineOptions({ name: 'Button' })

import { computed, useSlots } from 'vue'

/** 分类：rounded 圆角（默认）/ circle 圆形（仅图标） */
export type ButtonCategory = 'rounded' | 'circle'
/** 风格：basic 基础（默认）/ plain 朴素 / pearl Pearl 玻璃质感 */
export type ButtonVariant = 'basic' | 'plain' | 'pearl'
/** 语义色：primary 主题色（默认）/ success / info / warning / danger / secondary */
export type ButtonType = 'primary' | 'success' | 'info' | 'warning' | 'danger' | 'secondary'
/** 尺寸：large 36px / default 30px / small 24px */
export type ButtonSize = 'large' | 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 分类：rounded 圆角（默认）/ circle 圆形（仅图标） */
    category?: ButtonCategory
    /** 风格：basic 基础（默认）/ plain 朴素 / pearl Pearl 玻璃质感 */
    variant?: ButtonVariant
    /** 语义色 */
    type?: ButtonType
    /** 尺寸 */
    size?: ButtonSize
    /** 禁用 */
    disabled?: boolean
    /** 加载中 */
    loading?: boolean
    /** 撑满父容器宽度 */
    block?: boolean
    /** 原生 button 的 type */
    nativeType?: 'button' | 'submit' | 'reset'
  }>(),
  {
    category: 'rounded',
    variant: 'basic',
    type: 'primary',
    size: 'default',
    disabled: false,
    loading: false,
    block: false,
    nativeType: 'button',
  },
)

const emit = defineEmits<{
  /** 点击（loading / disabled 时不触发） */
  click: [event: MouseEvent]
}>()

const slots = useSlots()

/** 是否为禁用态 */
const isDisabled = computed(() => props.disabled || props.loading)

/** 纯图标：圆形分类恒 1:1；圆角分类在无文案时同样 1:1 */
const isIconOnly = computed(() => Boolean(slots.icon) && !slots.default)

/** 1:1 方 / 圆钮 */
const isIconSquare = computed(() => props.category === 'circle' || isIconOnly.value)

/** 语义实色（非 secondary） */
const isSemantic = computed(() => props.type !== 'secondary')

/** 派发点击 */
function onClick(event: MouseEvent) {
  if (isDisabled.value) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button
    class="senro-button"
    :class="[
      `senro-button--${type}`,
      {
        'senro-button--large': size === 'large',
        'senro-button--small': size === 'small',
        'senro-button--circle': category === 'circle',
        'senro-button--pearl': variant === 'pearl',
        'senro-button--basic-fill': variant === 'basic' && isSemantic,
        'senro-button--pearl-fill': variant === 'pearl' && isSemantic,
        'senro-button--plain-fill': variant === 'plain',
        'senro-button--secondary-tone': type === 'secondary',
        'senro-button--icon-square': isIconSquare,
        'senro-button--block': block,
        'senro-button--disabled': isDisabled,
      },
    ]"
    :type="nativeType"
    :disabled="isDisabled"
    @click="onClick"
  >
    <span v-if="loading" class="senro-button__spinner" aria-hidden="true" />
    <span v-if="$slots.icon && !loading" class="senro-button__icon" aria-hidden="true">
      <slot name="icon" />
    </span>
    <!-- 仅在提供默认插槽时渲染文案节点，避免空 span 挤偏纯图标按钮的居中 -->
    <span v-if="$slots.default" class="senro-button__text">
      <slot />
    </span>
  </button>
</template>

<style lang="scss" scoped src="./index.scss"></style>
