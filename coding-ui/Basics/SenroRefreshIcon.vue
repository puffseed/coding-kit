<!--
  业务说明：coding-ui · 全局【刷新】小图标组件
  - 用途：环形箭头，作为「换一张 / 重新加载 / 刷新」入口（替代各业务内重复的刷新 SVG）
  - 视觉：对齐 Filter 触发钮——方形描边图标钮 + 16px 图形 + size-6 内边距
  - 约定：只派发 click 事件，重载 / 换图等具体行为由业务侧接管；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroRefreshIcon label="换一张验证图" @click="onRefresh" />
  <SenroRefreshIcon :size="16" label="重新加载" :disabled="loading" @click="reload" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroRefreshIcon' })

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 图形尺寸（px，默认 16，对齐 Filter） */
    size?: number
    /** 无障碍标签 / 悬停提示 */
    label?: string
    /** 禁用 */
    disabled?: boolean
  }>(),
  {
    size: 16,
    label: '刷新',
    disabled: false,
  },
)

const emit = defineEmits<{
  /** 点击刷新 */
  click: [event: MouseEvent]
}>()

const iconStyle = computed(() => ({
  '--senro-refresh-size': `${props.size}px`,
}))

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
    class="senro-refresh-icon"
    :class="{ 'senro-refresh-icon--disabled': disabled }"
    :style="iconStyle"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变 -->
    <SenroTooltip :content="label" placement="top">
      <svg
        class="senro-refresh-icon__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M20 12a8 8 0 1 1-2.6-5.9" />
        <path d="M20 4.6v4.2h-4.2" />
      </svg>
    </SenroTooltip>
  </button>
</template>

<style lang="scss" scoped>
/* puffseed：与 Filter.__btn 同规格——工具栏方形描边图标钮 */
.senro-refresh-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: var(--size-6);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--secondary-text);
  cursor: pointer;
  transition: color var(--dur-fast) ease, background-color var(--dur-fast) ease, border-color var(--dur-fast) ease;

  &:hover:not(:disabled) {
    color: var(--primary);
    border-color: var(--primary);
    background: var(--fill);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &:disabled,
  &--disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.senro-refresh-icon__svg {
  display: block;
  flex-shrink: 0;
  width: var(--senro-refresh-size, var(--size-16));
  height: var(--senro-refresh-size, var(--size-16));
}
</style>
