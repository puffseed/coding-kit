<!--
  业务说明：coding-ui · 全局【帮助 / 提示】小图标组件
  - 用途：圆圈问号，作为「查看说明 / 帮助」入口（替代各业务内重复的问号 SVG）
  - 尺寸两档：default 30×30（默认）/ small 24×24
  - 交互：默认边框线 + 主要文字色；悬停边框与文字接入警告色（--warning）
  - 约定：只派发 click 事件，帮助内容的显隐由业务侧接管；样式统一走站点 Token

  ========== 使用示例 ==========
  <HelpIcon label="查看操作说明" @click="helpVisible = !helpVisible" />
  <HelpIcon size="small" label="帮助" :disabled="locked" @click="openHelp" />
-->
<script setup lang="ts">
defineOptions({ name: 'HelpIcon' })

/** 尺寸：default 30×30 / small 24×24 */
export type HelpIconSize = 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 尺寸：default 30×30 / small 24×24 */
    size?: HelpIconSize
    /** 无障碍标签 / 悬停提示 */
    label?: string
    /** 禁用 */
    disabled?: boolean
  }>(),
  {
    size: 'default',
    label: '帮助',
    disabled: false,
  },
)

const emit = defineEmits<{
  /** 点击帮助 */
  click: [event: MouseEvent]
}>()

/** 派发点击（禁用时拦截并阻止冒泡，避免误触外层可点击容器） */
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
    class="senro-help-icon"
    :class="[`senro-help-icon--${size}`, { 'senro-help-icon--disabled': disabled }]"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变 -->
    <Tooltip :content="label" placement="top">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke-width="1.7" />
        <path
          d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.2 1-1.2 1.8v.3"
          stroke-width="1.7"
          stroke-linecap="round"
        />
        <circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    </Tooltip>
  </button>
</template>

<style lang="scss" scoped>
.senro-help-icon {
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
    color: var(--warning);
    border-color: var(--warning);
  }

  &:focus-visible {
    outline: 2px solid var(--warning);
    outline-offset: 2px;
  }

  &:disabled,
  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.senro-help-icon--small {
  width: var(--size-24);
  height: var(--size-24);

  svg {
    width: var(--size-14);
    height: var(--size-14);
  }
}
</style>
