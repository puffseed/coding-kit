<!--
  业务说明：coding-ui · 全局【按钮】组件
  - 实色语义类型五种（Pearl Button 玻璃质感共用一套光影，颜色由各类型注入）：
    · type="primary"（默认）：主题色（--primary）
    · type="success"：成功色（--success）
    · type="info"：信息色（--info）
    · type="warning"：警告色（--warning）
    · type="danger"：危险色（--error，主题变量危险色体系）
    光影结构：纯色底 + 三层内嵌光影 + 顶部椭圆光斑（::before）+ 渐变光泽（::after）
    + 文字底部渐隐（mask-image），悬停光斑上移 / 光泽下沉淡化 / 文字上浮，按下整体下沉
  - type="secondary"：浅底 + 细描边 + 深色文字，悬停浅灰底
  - 约定：loading 与 disabled 时拦截 click 并阻止原生提交；尺寸三档（large 36px / default 32px / small 24px）；
    round 圆角胶囊 / rounded 圆角按钮 / circle 圆形：circle 与 rounded 恒为 1:1；round 纯图标时同样 1:1（small=24×24 / default=32×32 / large=36×36），带文案仍为横向胶囊；
    rounded 布局同 circle，圆角 --radius-sm（8px）；样式统一走站点 Token
-->
<script setup lang="ts">
defineOptions({ name: 'SenroButton' })

import { computed, useSlots } from 'vue'

/** 按钮类型：primary 主题色（默认）/ success 成功 / info 信息 / warning 警告 / danger 危险 / secondary 次要 */
export type SenroButtonType = 'primary' | 'success' | 'info' | 'warning' | 'danger' | 'secondary'
/** 尺寸档位：large 36px / default 32px / small 24px */
export type SenroButtonSize = 'large' | 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 按钮类型：primary 主题色（默认）/ success 成功 / info 信息 / warning 警告 / danger 危险 / secondary 次要 */
    type?: SenroButtonType
    /** 尺寸 */
    size?: SenroButtonSize
    /** 圆角胶囊（纯图标时 1:1；强调态通常搭配 type=primary 玻璃质感；带文案时为横向胶囊） */
    round?: boolean
    /** 圆角按钮（布局同 circle 恒 1:1；圆角 --radius-sm / 8px） */
    rounded?: boolean
    /** 圆形按钮（宽随高 1:1） */
    circle?: boolean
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
    type: 'primary',
    size: 'default',
    round: false,
    rounded: false,
    circle: false,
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

/** 纯图标方钮：circle / rounded 恒为 1:1；圆角胶囊在无文案时同样 1:1（small=24×24） */
const isIconSquare = computed(
  () => props.circle || props.rounded || (props.round && !slots.default),
)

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
      `senro-button--${size}`,
      {
        'senro-button--round': round,
        'senro-button--rounded': rounded,
        'senro-button--circle': circle,
        'senro-button--icon-square': isIconSquare,
        'senro-button--block': block,
        'senro-button--loading': loading,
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
    <!-- 仅在提供默认插槽时渲染文案节点，避免空 span 挤偏纯图标圆形按钮的居中 -->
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
  height: var(--size-32);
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

/* ===== 尺寸：large 36px / default 32px（基线）/ small 24px ===== */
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
  border-radius: var(--radius-xs);
}

/* 移动端：提升触控目标（small 24→32、large 36→40），改善触屏点击精度 */
@media (max-width: 640px) {
  .senro-button--small {
    height: var(--size-32);
    padding: 0 var(--size-12);
  }

  .senro-button--large {
    height: var(--size-40);
  }
}

/* ===== 实色语义按钮（primary/success/info/warning/danger）：Pearl Button 玻璃质感 =====
   五种类型共用一套光影结构，颜色由各类型注入变量：
   - --senro-btn-bg / -hover / -active：常态 / 悬停 / 按下底色
   - inset 三层：顶部白高光 / 底部暗部 / 底部白反光，模拟玻璃厚度
   - ::before 顶部大椭圆光斑，::after 顶部渐变光泽
   - 文字 mask-image 底部渐隐 + 悬停上浮；参考代码 rem 数值按 32px 按钮等比换算为 px */
.senro-button--primary,
.senro-button--success,
.senro-button--info,
.senro-button--warning,
.senro-button--danger {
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

  /* 顶部大椭圆光斑 */
  &::before {
    left: -15%;
    right: -15%;
    top: -100%;
    bottom: 25%;
    border-radius: 50%;
    background-color: rgba(255, 255, 255, 0.12);
  }

  /* 顶部渐变光泽 */
  &::after {
    left: 6%;
    right: 6%;
    top: 12%;
    bottom: 40%;
    border-radius: 22px 22px 0 0;
    box-shadow: inset 0 4px 4px -4px rgba(255, 255, 255, 0.8);
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
  }

  /* 内容置于光泽之上；文字底部渐隐（仅文案：mask 渐隐会破坏图标的视觉居中） */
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

/* ===== 各语义色注入（危险色复用 --error Token 体系） ===== */
.senro-button--primary {
  --senro-btn-bg: var(--primary);
  --senro-btn-bg-hover: var(--primary-hover);
  --senro-btn-bg-active: var(--primary-active);
}

.senro-button--success {
  --senro-btn-bg: var(--success);
  --senro-btn-bg-hover: var(--success-hover);
  --senro-btn-bg-active: var(--success-active);
}

.senro-button--info {
  --senro-btn-bg: var(--info);
  --senro-btn-bg-hover: var(--info-hover);
  --senro-btn-bg-active: var(--info-active);
}

.senro-button--warning {
  --senro-btn-bg: var(--warning);
  --senro-btn-bg-hover: var(--warning-hover);
  --senro-btn-bg-active: var(--warning-active);
}

.senro-button--danger {
  --senro-btn-bg: var(--error);
  --senro-btn-bg-hover: var(--error-hover);
  --senro-btn-bg-active: var(--error-active);
}

/* ===== 圆角按钮（次要）：浅底 + 细描边胶囊 + 深色文字，悬停浅灰底（参考提取码胶囊形态） ===== */
.senro-button--secondary {
  border: var(--border-1) solid var(--border);
  background: var(--surface);
  color: var(--main-text);
  transition:
    background var(--dur-fast) ease,
    border-color var(--dur-fast) ease,
    color var(--dur-fast) ease;

  &:hover:not(.senro-button--disabled) {
    border-color: var(--primary-border);
    background: var(--fill);
  }

  &:active:not(.senro-button--disabled) {
    background: var(--fill);
    filter: brightness(0.98);
  }
}

/* ===== 胶囊 / 圆角方钮 / 圆形 / 通栏 ===== */
.senro-button--round {
  border-radius: var(--radius-pill);
}

/* 纯图标 + 圆角胶囊：1:1 时 pill 会看成正圆，改为 --size-10（10px）圆角 */
.senro-button--round.senro-button--icon-square {
  border-radius: var(--size-10);
}

/* 圆角按钮：布局同圆形（1:1），圆角 8px */
.senro-button--rounded {
  border-radius: var(--radius-sm);
}

/* 圆形：始终正圆；圆角胶囊纯图标 / 圆角按钮：同样 1:1（避免左右 padding 拉成椭圆） */
.senro-button--circle {
  border-radius: 50%;
}

/* 圆形 / 圆角方钮 · 次要悬停：外观色底 + 细边框（--border-fine + 外观色） */
.senro-button--secondary.senro-button--circle,
.senro-button--secondary.senro-button--rounded {
  &:hover:not(.senro-button--disabled),
  &:active:not(.senro-button--disabled) {
    border: var(--border-fine) solid var(--primary);
    background: var(--primary-bg);
    color: var(--primary);
    filter: none;
  }
}

/* 1:1 方钮（circle / rounded，或 round 且无文案）：default=32 / large=36 / small=24 */
.senro-button--icon-square {
  width: var(--size-32);
  min-width: var(--size-32);
  max-width: var(--size-32);
  padding: 0;
  box-sizing: border-box;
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
  /* flex 三轴居中：保证图标在容器内水平垂直双居中（纯图标圆钮场景） */
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
