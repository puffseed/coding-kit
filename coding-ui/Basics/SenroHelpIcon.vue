<!--
  业务说明：coding-ui · 全局【帮助 / 提示】小图标组件
  - 用途：圆圈问号，作为「查看说明 / 帮助」入口（替代各业务内重复的问号 SVG）
  - 能力：尺寸可调（size 即按钮命中区边长，默认 24px）、无障碍标签 + Tooltip 悬停提示、禁用态
  - 约定：只派发 click 事件，帮助内容的显隐由业务侧接管；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroHelpIcon label="查看操作说明" @click="helpVisible = !helpVisible" />
  <SenroHelpIcon :size="20" label="帮助" :disabled="locked" @click="openHelp" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroHelpIcon' })

import { computed } from 'vue'

const props = withDefaults(
    defineProps<{
        /** 按钮命中区边长（px） */
        size?: number
        /** 无障碍标签 / 悬停提示 */
        label?: string
        /** 禁用 */
        disabled?: boolean
    }>(),
    {
        size: 24,
        label: '帮助',
        disabled: false,
    },
)

const emit = defineEmits<{
    /** 点击帮助 */
    click: [event: MouseEvent]
}>()

/** 按钮尺寸样式（以 CSS 变量承载，便于业务侧媒体查询覆盖） */
const iconStyle = computed(() => ({ '--senro-help-size': `${props.size}px` }))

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
    <button type="button" class="senro-help-icon" :class="{ 'senro-help-icon--disabled': disabled }" :style="iconStyle"
        :aria-label="label" :disabled="disabled" @click="onClick">
        <!-- Tooltip 置于按钮内包裹图形：组件根元素保持为按钮，业务侧 attrs 透传行为不变 -->
        <SenroTooltip :content="label" placement="top">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke-width="1.7" />
                <path d="M9.5 9.3a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.2 1-1.2 1.8v.3" stroke-width="1.7"
                    stroke-linecap="round" />
                <circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none" />
            </svg>
        </SenroTooltip>
    </button>
</template>

<style lang="scss" scoped>
.senro-help-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: var(--senro-help-size, var(--size-24));
    height: var(--senro-help-size, var(--size-24));
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--secondary-text);
    cursor: pointer;
    transition: background var(--dur-fast) var(--ease-apple), color var(--dur-fast) var(--ease-apple);

    /* Tooltip 触发容器撑满按钮并居中：图形按命中区百分比内缩，尺寸变化不变形 */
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
        color: var(--primary);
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
</style>
