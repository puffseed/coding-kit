<!--
  业务说明：coding-ui · 全局【关闭】小图标组件
  - 用途：弹窗 / 抽屉 / 灯箱右上角关闭入口（替代各业务内重复的叉号 SVG）
  - 两种类型（variant）：
    · light（默认）：浅色模式——透明底细叉，用于白色卡片 / 浅色面板右上角
    · dark：深色模式——深色半透明圆底 + 白色叉形（图形按 54% 内缩，
      与图片查看器 26px 命中区 + 14px 图形的按钮比例一致），用于深色遮罩 / 灯箱场景
  - 能力：尺寸可调（size 即按钮命中区边长）、可访问性标签；Tooltip 默认关闭（v2.3 定稿——
    关闭叉号语义自明，悬停气泡属冗余干扰且在弹窗内易被遮罩层级问题困扰；如个别场景确需
    气泡可显式传 tooltip=true，label 始终作为 aria-label 保留可访问性）
  - 约定：点击派发 click 事件；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroCloseIcon :size="18" label="关闭对话框" @click="handleClose" />            浅色（默认）
  <SenroCloseIcon variant="dark" :size="26" label="关闭" @click="handleClose" />   深色（灯箱）
  <SenroCloseIcon :size="24" label="关闭对话框" tooltip @click="handleClose" />    显式开启悬停气泡
-->
<script setup lang="ts">
defineOptions({ name: 'SenroCloseIcon' })

import { computed } from 'vue'

/** 关闭按钮类型：light 浅色（默认）/ dark 深色 */
export type SenroCloseVariant = 'light' | 'dark'

const props = withDefaults(
  defineProps<{
    /** 按钮命中区边长（px） */
    size?: number
    /** 无障碍标签 */
    label?: string
    /** 类型：浅色（默认）/ 深色 */
    variant?: SenroCloseVariant
    /** 禁用 */
    disabled?: boolean
    /** 内置 Tooltip 层级（缺省 1500；用于弹窗内场景——须高于所在弹窗遮罩层级，否则气泡被遮罩遮挡） */
    tooltipZIndex?: number
    /** 是否启用悬停 Tooltip 气泡（默认关闭——关闭叉号语义自明；label 始终作为 aria-label 保留可访问性） */
    tooltip?: boolean
  }>(),
  {
    size: 20,
    label: '关闭',
    variant: 'light',
    disabled: false,
    tooltipZIndex: undefined,
    tooltip: false,
  },
)

const emit = defineEmits<{
  /** 点击关闭 */
  click: [event: MouseEvent]
}>()

/** 按钮尺寸样式（以 CSS 变量承载，便于业务侧媒体查询覆盖） */
const iconStyle = computed(() => ({ '--senro-close-size': `${props.size}px` }))

/** 派发点击 */
function onClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}
</script>

<template>
  <button type="button" class="senro-close-icon"
    :class="[`senro-close-icon--${variant}`, { 'senro-close-icon--disabled': disabled }]" :style="iconStyle"
    :aria-label="label" :disabled="disabled" @click="onClick">
    <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变；tooltip=false 时仅渲染图形 -->
    <SenroTooltip v-if="tooltip" :content="label" placement="top" :z-index="tooltipZIndex">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
      </svg>
    </SenroTooltip>
    <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
    </svg>
  </button>
</template>

<style lang="scss" scoped>
.senro-close-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--senro-close-size, var(--size-20));
  height: var(--senro-close-size, var(--size-20));
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  /* Tooltip 触发容器撑满按钮并居中：叉号百分比尺寸（height:100% / 54%）以按钮为基准不变形 */
  :deep(.senro-tooltip__wrapper) {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  svg {
    display: block;
    width: var(--size-16);
    height: 100%;
  }

  &:hover:not(:disabled) {
    background: var(--hover);
    color: var(--title);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

/* 深色模式：深色半透明圆底 + 白色叉形，图形 54% 内缩
   （与图片查看器 26px 命中区 + 14px 图形的按钮比例一致） */
.senro-close-icon--dark {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  border-radius: 50%;

  svg {
    width: 54%;
    height: 54%;
  }

  &:hover:not(:disabled) {
    background: rgba(255, 255, 255, 0.24);
    color: #ffffff;
  }
}
</style>
