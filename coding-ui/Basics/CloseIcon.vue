<!--
  业务说明：coding-ui · 全局【关闭】小图标组件
  - 用途：弹窗 / 抽屉 / 灯箱右上角关闭入口（替代各业务内重复的叉号 SVG）
  - 尺寸两档：default 30×30（默认）/ small 24×24
  - 交互：默认边框线 + 主要文字色；悬停边框与文字接入外观色（--primary）
  - 能力：无障碍标签；Tooltip 默认关闭（关闭叉号语义自明，悬停气泡属冗余干扰且在弹窗内易被
    遮罩层级问题困扰；如个别场景确需气泡可显式传 tooltip=true，label 始终作为 aria-label）
  - 约定：点击派发 click 事件；样式统一走站点 Token

  ========== 使用示例 ==========
  <CloseIcon label="关闭对话框" @click="handleClose" />
  <CloseIcon size="small" label="关闭" @click="handleClose" />
  <CloseIcon size="small" label="关闭对话框" tooltip @click="handleClose" />
-->
<script setup lang="ts">
defineOptions({ name: 'CloseIcon' })

/** 尺寸：default 30×30 / small 24×24 */
export type CloseIconSize = 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 尺寸：default 30×30 / small 24×24 */
    size?: CloseIconSize
    /** 无障碍标签 */
    label?: string
    /** 禁用 */
    disabled?: boolean
    /** 内置 Tooltip 层级（缺省 1500；用于弹窗内场景——须高于所在弹窗遮罩层级，否则气泡被遮罩遮挡） */
    tooltipZIndex?: number
    /** 是否启用悬停 Tooltip 气泡（默认关闭——关闭叉号语义自明；label 始终作为 aria-label 保留可访问性） */
    tooltip?: boolean
  }>(),
  {
    size: 'default',
    label: '关闭',
    disabled: false,
    tooltipZIndex: undefined,
    tooltip: false,
  },
)

const emit = defineEmits<{
  /** 点击关闭 */
  click: [event: MouseEvent]
}>()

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
  <button
    type="button"
    class="senro-close-icon"
    :class="[`senro-close-icon--${size}`, { 'senro-close-icon--disabled': disabled }]"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变；tooltip=false 时仅渲染图形 -->
    <Tooltip v-if="tooltip" :content="label" placement="top" :z-index="tooltipZIndex">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" />
      </svg>
    </Tooltip>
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
  box-sizing: border-box;
  width: var(--size-30);
  height: var(--size-30);
  padding: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--main-text);
  cursor: pointer;
  transition: color var(--dur-fast) ease, border-color var(--dur-fast) ease;

  /* Tooltip 触发容器撑满按钮并居中 */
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
    height: var(--size-16);
  }

  &:hover:not(:disabled) {
    color: var(--primary);
    border-color: var(--primary);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &:disabled,
  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.senro-close-icon--small {
  width: var(--size-24);
  height: var(--size-24);

  svg {
    width: var(--size-14);
    height: var(--size-14);
  }
}
</style>
