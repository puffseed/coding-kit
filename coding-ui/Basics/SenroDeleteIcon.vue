<!--
  业务说明：全局【删除】小图标组件（coding-ui）
  - 视觉与交互规格与全局【复制】小图标（copy-icon.vue）完全一致：
    图形默认 14px + 左右各 6px 内边距 = 26px 命中区，悬停浅底、聚焦主题色描边
  - 仅派发 click 事件，删除确认 / 数据变更由业务侧自行处理

  ========== 使用示例 ==========
  <SenroDeleteIcon @click="removeItem(index)" />
  <SenroDeleteIcon :size="16" label="移除该奖品" :disabled="locked" @click="remove(id)" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroDeleteIcon' })

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 图形尺寸（px，不含内边距） */
    size?: number
    /** 无障碍 / 悬停提示文案 */
    label?: string
    /** 禁用 */
    disabled?: boolean
  }>(),
  {
    size: 14,
    label: '删除',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

/** 命中区 = 图形尺寸 + 左右各 6px 内边距（与复制图标同规格） */
const boxStyle = computed(() => ({
  '--senro-delete-size': `${props.size}px`,
  padding: 'var(--size-6)',
}))

/** 点击派发（禁用时拦截并阻止冒泡，避免误触外层可点击容器） */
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
    class="senro-delete-icon"
    :class="{ 'senro-delete-icon--disabled': disabled }"
    :style="boxStyle"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变 -->
    <SenroTooltip :content="label" placement="top">
      <svg
        class="senro-delete-icon__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
        <path d="M10 11v6M14 11v6" />
      </svg>
    </SenroTooltip>
  </button>
</template>

<style lang="scss" scoped>
.senro-delete-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  cursor: pointer;
  transition: color var(--dur-fast, 0.15s) ease, background-color var(--dur-fast, 0.15s) ease;

  /* 删除语义：悬停转危险色 */
  &:hover:not(:disabled) {
    color: var(--error);
    background: var(--error-bg, var(--fill));
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  &--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.senro-delete-icon__svg {
  display: block;
  flex-shrink: 0;
  width: var(--senro-delete-size, var(--size-14));
  height: var(--senro-delete-size, var(--size-14));
}
</style>
