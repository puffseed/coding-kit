<!--
  业务说明：coding-ui · 【Badge 标记】
  - 能力：数字角标 · 最大值封顶 · 自定义内容 · 小红点 · 可选脉冲动效
  - 约定：默认插槽为被标记内容；value / is-dot / content 控制徽标

  ========== 使用示例 ==========
  <Badge :value="12" :max="99"><Button>消息</Button></Badge>
 <Badge is-dot pulse><Button variant="pearl">铃</Button></Badge>
  <Badge content="新">更新</Badge>
-->
<script setup lang="ts">
defineOptions({ name: 'Badge' })

import { computed } from 'vue'

/** 徽标语义色 */
export type BadgeType = 'primary' | 'success' | 'warning' | 'danger' | 'info'

const props = withDefaults(
  defineProps<{
    /** 展示的数字；与 content 二选一，content 优先 */
    value?: number | string
    /** 最大值，超出显示 max+ */
    max?: number
    /** 自定义文本内容 */
    content?: string
    /** 小红点（忽略数字） */
    isDot?: boolean
    /** 隐藏徽标 */
    hidden?: boolean
    /** 语义色 */
    type?: BadgeType
    /** 脉冲动效（参考通知红点） */
    pulse?: boolean
  }>(),
  {
    value: undefined,
    max: 99,
    content: undefined,
    isDot: false,
    hidden: false,
    type: 'danger',
    pulse: false,
  },
)

const display = computed(() => {
  if (props.isDot) return ''
  if (props.content != null && props.content !== '') return props.content
  if (props.value == null || props.value === '') return ''
  const n = Number(props.value)
  if (!Number.isNaN(n) && typeof props.value !== 'string') {
    return n > props.max ? `${props.max}+` : String(n)
  }
  return String(props.value)
})

const show = computed(() => {
  if (props.hidden) return false
  if (props.isDot) return true
  if (props.content != null && props.content !== '') return true
  if (props.value == null || props.value === '') return false
  if (props.value === 0 || props.value === '0') return false
  return true
})
</script>

<template>
  <div class="senro-badge">
    <slot />
    <sup
      v-if="show"
      class="senro-badge__mark"
      :class="[
        `senro-badge__mark--${type}`,
        {
          'senro-badge__mark--dot': isDot,
          'senro-badge__mark--pulse': pulse,
        },
      ]"
      aria-hidden="true"
    >
      <span v-if="pulse" class="senro-badge__ping" />
      <span v-if="!isDot" class="senro-badge__text">{{ display }}</span>
    </sup>
  </div>
</template>

<style lang="scss" scoped>
.senro-badge {
  position: relative;
  display: inline-flex;
  vertical-align: middle;

  &__mark {
    position: absolute;
    top: 0;
    right: 0;
    transform: translate(50%, -50%);
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--size-16, 16px);
    height: var(--size-16, 16px);
    padding: 0 4px;
    border-radius: 999px;
    background: var(--error);
    color: #fff;
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    border: 2px solid var(--surface, #fff);
    box-sizing: border-box;

    &--primary {
      background: var(--primary);
    }
    &--success {
      background: var(--success);
    }
    &--warning {
      background: var(--warning);
    }
    &--danger {
      background: var(--error);
    }
    &--info {
      background: var(--info);
    }

    &--dot {
      min-width: 8px;
      width: 8px;
      height: 8px;
      padding: 0;
      border-width: 0;
    }

    &--pulse {
      min-width: var(--size-16, 16px);
      height: var(--size-16, 16px);
    }
  }

  &__ping {
    position: absolute;
    inset: 0;
    border-radius: 999px;
    background: inherit;
    opacity: 0.75;
    animation: senro-badge-ping 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;
  }

  &__text {
    position: relative;
    z-index: 1;
  }
}

@keyframes senro-badge-ping {
  75%,
  100% {
    transform: scale(1.75);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-badge__ping {
    animation: none;
  }
}
</style>
