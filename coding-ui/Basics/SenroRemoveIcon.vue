<!--
  业务说明：全局【移除】小图标组件（coding-ui）
  - 与【删除】小图标（delete-icon.vue）同规格：图形默认 14px + 左右各 6px 内边距 = 26px 命中区，
    悬停浅底、聚焦主题色描边；图形为「圆圈叉」，语义偏向移除已选项（区别于删除的垃圾桶）
  - 仅派发 click 事件，移除后的数据变更 / 状态复位由业务侧自行处理

  ========== 使用示例 ==========
  <SenroRemoveIcon v-if="fileName" label="移除图片" @click="clearFile" />
  <SenroRemoveIcon :size="16" label="移除该标签" :disabled="locked" @click="remove(id)" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroRemoveIcon' })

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
    label: '移除',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

/** 命中区 = 图形尺寸 + 左右各 6px 内边距（与删除图标同规格） */
const boxStyle = computed(() => ({
  '--senro-remove-size': `${props.size}px`,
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
    class="senro-remove-icon"
    :class="{ 'senro-remove-icon--disabled': disabled }"
    :style="boxStyle"
    :aria-label="label"
    :disabled="disabled"
    @click="onClick"
  >
    <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变 -->
    <SenroTooltip :content="label" placement="top">
      <svg
        class="senro-remove-icon__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6M15 9l-6 6" />
      </svg>
    </SenroTooltip>
  </button>
</template>

<style lang="scss" scoped>
.senro-remove-icon {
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

  /* 移除语义：悬停转危险色 */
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

.senro-remove-icon__svg {
  display: block;
  flex-shrink: 0;
  width: var(--senro-remove-size, var(--size-14));
  height: var(--senro-remove-size, var(--size-14));
}
</style>
