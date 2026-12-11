<!--
  业务说明：coding-ui · 【Divider 分割线】
  - 能力：水平/垂直分割 · 线上文案 · 文案对齐（左/中/右，仅水平）
  - 约定：默认水平；垂直时请放在 flex 行内使用

  ========== 使用示例 ==========
  <Divider />
  <Divider content-position="left">章节</Divider>
  <Divider direction="vertical" />
-->
<script setup lang="ts">
defineOptions({ name: 'Divider' })

import { useSlots } from 'vue'

withDefaults(
  defineProps<{
    /** 方向 */
    direction?: 'horizontal' | 'vertical'
    /** 文案位置（仅 horizontal） */
    contentPosition?: 'left' | 'center' | 'right'
    /** 无插槽时的纯文本文案 */
    content?: string
  }>(),
  {
    direction: 'horizontal',
    contentPosition: 'center',
    content: '',
  },
)

const slots = useSlots()
</script>

<template>
  <div
    class="senro-divider"
    :class="[
      `senro-divider--${direction}`,
      direction === 'horizontal' ? `senro-divider--content-${contentPosition}` : '',
      { 'senro-divider--with-text': !!(content || slots.default) },
    ]"
    role="separator"
    :aria-orientation="direction"
  >
    <span v-if="direction === 'horizontal' && (content || slots.default)" class="senro-divider__text">
      <slot>{{ content }}</slot>
    </span>
  </div>
</template>

<style lang="scss" scoped>
.senro-divider {
  &--horizontal {
    display: flex;
    align-items: center;
    width: 100%;
    margin: var(--size-16, 16px) 0;
    border: 0;
    height: 1px;
    background: var(--border, #e4e4e7);

    &.senro-divider--with-text {
      height: auto;
      background: transparent;

      &::before,
      &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--border, #e4e4e7);
      }
    }
  }

  &--content-left::before {
    flex: 0 0 5% !important;
  }

  &--content-right::after {
    flex: 0 0 5% !important;
  }

  &__text {
    padding: 0 var(--size-12, 12px);
    font-size: var(--fs-12, 12px);
    color: var(--muted);
    white-space: nowrap;
  }

  &--vertical {
    display: inline-block;
    width: 1px;
    height: 1em;
    margin: 0 var(--size-8, 8px);
    background: var(--border, #e4e4e7);
    vertical-align: middle;
  }
}
</style>
