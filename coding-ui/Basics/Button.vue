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

<style lang="scss" scoped>
.senro-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--size-6);
  box-sizing: border-box;
  height: var(--size-30);
  padding: 0 var(--size-16);
  border: none;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background var(--dur-fast) ease,
    border-color var(--dur-fast) ease,
    color var(--dur-fast) ease,
    box-shadow var(--dur-fast) ease,
    transform var(--dur-fast) ease,
    filter var(--dur-fast) ease;

  &:focus-visible {
    outline: 2px solid var(--senro-btn-bg, var(--primary));
    outline-offset: 2px;
  }

  &:active:not(.senro-button--disabled) {
    transform: translateY(1px);
  }
}

/* ===== 尺寸：large 36px / default 30px / small 24px ===== */
.senro-button--large {
  height: var(--size-36);
  padding: 0 var(--size-20);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
}

.senro-button--small {
  height: var(--size-24);
  padding: 0 var(--size-10);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

@media (max-width: 640px) {
  .senro-button--small {
    height: var(--size-30);
    padding: 0 var(--size-12);
  }

  .senro-button--large {
    height: var(--size-40);
  }
}

/* ===== 分类 / 风格 · 圆角 ===== */
/* pearl：最大胶囊圆角（--radius-pill） */
.senro-button--pearl {
  border-radius: var(--radius-pill);
}

/* 圆形分类：恒 50%（覆盖 pearl 的 pill，保证 1:1 正圆） */
.senro-button--circle {
  border-radius: 50%;
}

/* ===== 各语义色注入（危险色复用 --error Token 体系） ===== */
.senro-button--primary {
  --senro-btn-bg: var(--primary);
  --senro-btn-bg-hover: var(--primary-hover);
  --senro-btn-bg-active: var(--primary-active);
  --senro-btn-plain-bg: var(--primary-bg);
  --senro-btn-plain-border: var(--primary-border);
  --senro-btn-plain-color: var(--primary);
}

.senro-button--success {
  --senro-btn-bg: var(--success);
  --senro-btn-bg-hover: var(--success-hover);
  --senro-btn-bg-active: var(--success-active);
  --senro-btn-plain-bg: var(--success-bg);
  --senro-btn-plain-border: var(--success-border);
  --senro-btn-plain-color: var(--success);
}

.senro-button--info {
  --senro-btn-bg: var(--info);
  --senro-btn-bg-hover: var(--info-hover);
  --senro-btn-bg-active: var(--info-active);
  --senro-btn-plain-bg: var(--info-bg);
  --senro-btn-plain-border: var(--info-border);
  --senro-btn-plain-color: var(--info);
}

.senro-button--warning {
  --senro-btn-bg: var(--warning);
  --senro-btn-bg-hover: var(--warning-hover);
  --senro-btn-bg-active: var(--warning-active);
  --senro-btn-plain-bg: var(--warning-bg);
  --senro-btn-plain-border: var(--warning-border);
  --senro-btn-plain-color: var(--warning);
}

.senro-button--danger {
  --senro-btn-bg: var(--error);
  --senro-btn-bg-hover: var(--error-hover);
  --senro-btn-bg-active: var(--error-active);
  --senro-btn-plain-bg: var(--error-bg);
  --senro-btn-plain-border: var(--error-border);
  --senro-btn-plain-color: var(--error);
}

/* ===== basic：扁平实色；悬停 --*-hover ===== */
.senro-button--basic-fill {
  border: none;
  background: var(--senro-btn-bg);
  color: var(--white, #ffffff);
  box-shadow: none;

  &:hover:not(.senro-button--disabled) {
    background: var(--senro-btn-bg-hover);
  }

  &:active:not(.senro-button--disabled) {
    background: var(--senro-btn-bg-active);
  }
}

/* ===== pearl：Pearl 玻璃胶囊质感（仅语义实色） ===== */
.senro-button--pearl-fill {
  position: relative;
  overflow: hidden;
  border: none;
  background-color: var(--senro-btn-bg);
  color: rgba(255, 255, 255, 0.88);
  transition: all 0.2s ease;
  box-shadow:
    inset 0 1.5px 5px rgba(255, 255, 255, 0.3),
    inset 0 -0.5px 1px rgba(0, 0, 0, 0.35),
    inset 0 -2px 5px rgba(255, 255, 255, 0.5),
    0 2px 6px rgba(0, 0, 0, 0.08),
    0 1px 2px rgba(0, 0, 0, 0.1);

  &::before,
  &::after {
    content: '';
    position: absolute;
    pointer-events: none;
    transition: all 0.3s ease;
  }

  &::before {
    left: -15%;
    right: -15%;
    top: -100%;
    bottom: 25%;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.12);
  }

  &::after {
    left: 6%;
    right: 6%;
    top: 12%;
    bottom: 40%;
    border-radius: 22px 22px 0 0;
    box-shadow: inset 0 4px 4px -4px rgba(255, 255, 255, 0.8);
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
  }

  .senro-button__icon,
  .senro-button__text,
  .senro-button__spinner {
    position: relative;
    z-index: 1;
  }

  .senro-button__text {
    transform: translateY(2%);
    transition: transform 0.2s ease;
    mask-image: linear-gradient(to bottom, white 40%, transparent);
    -webkit-mask-image: linear-gradient(to bottom, white 40%, transparent);
  }

  &:hover:not(.senro-button--disabled) {
    background-color: var(--senro-btn-bg-hover);
    box-shadow:
      inset 0 1.5px 3px rgba(255, 255, 255, 0.4),
      inset 0 -0.5px 1px rgba(0, 0, 0, 0.35),
      inset 0 -2px 5px rgba(255, 255, 255, 0.7),
      0 2px 6px rgba(0, 0, 0, 0.08),
      0 1px 2px rgba(0, 0, 0, 0.1);

    &::before {
      transform: translateY(-5%);
    }

    &::after {
      opacity: 0.4;
      transform: translateY(5%);
    }

    .senro-button__text {
      transform: translateY(-4%);
    }
  }

  &:active:not(.senro-button--disabled) {
    transform: translateY(3px);
    background-color: var(--senro-btn-bg-active);
    box-shadow:
      inset 0 1.5px 3px rgba(255, 255, 255, 0.5),
      inset 0 -0.5px 1px rgba(0, 0, 0, 0.4),
      inset 0 -2px 5px rgba(255, 255, 255, 0.4),
      0 1px 4px rgba(0, 0, 0, 0.08);
  }
}

/* ===== plain：浅底 + 语义描边 / 文字；悬停实色填充 ===== */
.senro-button--plain-fill {
  border: var(--border-1) solid var(--senro-btn-plain-border, var(--border));
  background: var(--senro-btn-plain-bg, var(--surface));
  color: var(--senro-btn-plain-color, var(--main-text));
  box-shadow: none;

  &:hover:not(.senro-button--disabled) {
    border-color: var(--senro-btn-bg, var(--primary));
    background: var(--senro-btn-bg, var(--primary));
    color: var(--white, #ffffff);
  }

  &:active:not(.senro-button--disabled) {
    border-color: var(--senro-btn-bg-active, var(--primary-active));
    background: var(--senro-btn-bg-active, var(--primary-active));
    color: var(--white, #ffffff);
  }
}

/* ===== secondary：默认描边钮（basic / plain / pearl 共用浅底描边） ===== */
.senro-button--secondary-tone {
  border: var(--border-1) solid var(--border);
  background: var(--surface);
  color: var(--main-text);
  box-shadow: none;

  &::before,
  &::after {
    content: none;
  }

  .senro-button__text {
    mask-image: none;
    -webkit-mask-image: none;
    transform: none;
  }

  &:hover:not(.senro-button--disabled) {
    border-color: var(--primary-border);
    background: var(--fill);
    color: var(--main-text);
  }

  &:active:not(.senro-button--disabled) {
    background: var(--fill);
    filter: brightness(0.98);
  }
}

/* plain + secondary：悬停仍保持描边浅底（无实色填充语义） */
.senro-button--plain-fill.senro-button--secondary-tone {
  --senro-btn-plain-bg: var(--surface);
  --senro-btn-plain-border: var(--border);
  --senro-btn-plain-color: var(--main-text);

  &:hover:not(.senro-button--disabled) {
    border-color: var(--primary-border);
    background: var(--fill);
    color: var(--main-text);
  }
}

/* 1:1 方 / 圆钮 · secondary 悬停：外观色底 */
.senro-button--secondary-tone.senro-button--icon-square {
  &:hover:not(.senro-button--disabled),
  &:active:not(.senro-button--disabled) {
    border: var(--border-fine) solid var(--primary);
    background: var(--primary-bg);
    color: var(--primary);
    filter: none;
  }
}

/* ===== 1:1 方 / 圆钮尺寸 ===== */
.senro-button--icon-square {
  width: var(--size-30);
  min-width: var(--size-30);
  max-width: var(--size-30);
  padding: 0;
  aspect-ratio: 1 / 1;
}

.senro-button--large.senro-button--icon-square {
  width: var(--size-36);
  min-width: var(--size-36);
  max-width: var(--size-36);
}

.senro-button--small.senro-button--icon-square {
  width: var(--size-24);
  min-width: var(--size-24);
  max-width: var(--size-24);
}

.senro-button--block {
  display: flex;
  width: 100%;
}

/* ===== 禁用 / 加载 ===== */
.senro-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.senro-button__spinner {
  width: var(--size-12);
  height: var(--size-12);
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: senro-button-spin 0.7s linear infinite;
}

@keyframes senro-button-spin {
  to {
    transform: rotate(360deg);
  }
}

.senro-button__icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
