<!--
  业务说明：coding-ui · 全局【底部功能栏】组件
  - 用途：列表批量操作等场景的吸底操作条（默认面向「批量删除」）
  - 能力：Teleport 挂 body + fixed 贴底；左侧 Checkbox 全选（支持半选）+ 标题；
    右侧可插自定义操作区（#actions）→ 有内容时显示分隔竖线 → 取消 / 确认（确认可 danger）
  - 约定：显隐由调用方 v-if 控制；业务确认逻辑由 @confirm 接管；无自定义操作时不显示竖线

  ========== 使用示例 ==========
  1) 默认批量删除：
     SenroActionBar(v-if, title, select-all, confirm-disabled, @cancel, @confirm)

  2) 自定义操作（如导出）+ 竖线自动出现：
     SenroActionBar … #actions 插槽放入导出按钮即可
-->
<script setup lang="ts">
defineOptions({ name: 'SenroActionBar' })

import { computed, useSlots } from 'vue'

withDefaults(
  defineProps<{
    /** 功能标题（默认「批量删除」） */
    title?: string
    /** 全选勾选态 */
    selectAll?: boolean
    /** 全选半选态（部分选中） */
    selectAllIndeterminate?: boolean
    /** 全选文案 */
    selectAllLabel?: string
    /** 取消按钮文案 */
    cancelText?: string
    /** 确认按钮文案（默认「确认删除」） */
    confirmText?: string
    /** 确认按钮类型（默认 danger，面向批量删除） */
    confirmType?: 'primary' | 'danger'
    /** 确认加载中 */
    confirmLoading?: boolean
    /** 确认禁用 */
    confirmDisabled?: boolean
  }>(),
  {
    title: '批量删除',
    selectAll: false,
    selectAllIndeterminate: false,
    selectAllLabel: '全选',
    cancelText: '取消',
    confirmText: '确认删除',
    confirmType: 'danger',
    confirmLoading: false,
    confirmDisabled: false,
  },
)

const emit = defineEmits<{
  /** 全选切换 */
  'update:selectAll': [value: boolean]
  /** 取消 */
  cancel: []
  /** 确认（默认批量删除） */
  confirm: []
}>()

const slots = useSlots()
/** 自定义操作区有内容时才展示竖线分隔 */
const hasActions = computed(() => Boolean(slots.actions?.().length))

function handleSelectAll(value: boolean | string[]) {
  emit('update:selectAll', value === true)
}
</script>

<template>
  <Teleport to="body">
    <div class="senro-action-bar" role="toolbar" :aria-label="title || '底部功能栏'">
      <!-- 左侧：全选 + 功能标题 -->
      <div class="senro-action-bar__left">
        <SenroCheckbox
          :model-value="selectAll"
          :indeterminate="selectAllIndeterminate"
          :label="selectAllLabel"
          size="small"
          name="senro-action-bar-select-all"
          @update:model-value="handleSelectAll"
        />
        <span v-if="title" class="senro-action-bar__title">{{ title }}</span>
        <slot name="left" />
      </div>
      <!-- 右侧：自定义操作（可选）+ 竖线 + 取消 / 确认删除 -->
      <div class="senro-action-bar__right">
        <div v-if="hasActions" class="senro-action-bar__actions">
          <slot name="actions" />
        </div>
        <span
          v-if="hasActions"
          class="senro-action-bar__divider"
          aria-hidden="true"
        />
        <SenroButton type="secondary" round size="small" @click="emit('cancel')">{{ cancelText }}</SenroButton>
        <SenroButton
          :type="confirmType"
          round
          size="small"
          :loading="confirmLoading"
          :disabled="confirmDisabled"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </SenroButton>
      </div>
    </div>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-action-bar {
  position: fixed;
  left: 50%;
  bottom: var(--size-24);
  z-index: 80;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--size-16);
  width: min(720px, calc(100vw - var(--size-32)));
  padding: var(--size-12) var(--size-20);
  border: var(--border-1) solid var(--glass-border);
  border-radius: var(--radius-lg);
  background: var(--glass-bg);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  transform: translateX(-50%);
  animation: senro-action-bar-in var(--dur-base) var(--ease-apple) both;

  &__left {
    display: flex;
    align-items: center;
    gap: var(--size-12);
    min-width: 0;

    /* 全选文案 14px（small 尺寸方框保持，仅抬升标签字号） */
    :deep(.senro-checkbox) {
      font-size: var(--fs-14);
      line-height: var(--lh-22);
    }
  }

  &__title {
    color: var(--title);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__right {
    display: flex;
    align-items: center;
    gap: var(--size-8);
    flex-shrink: 0;
  }

  &__actions {
    display: inline-flex;
    align-items: center;
    gap: var(--size-8);
  }

  /* 自定义操作区与取消/确认之间的竖线（无 #actions 时不渲染） */
  &__divider {
    flex-shrink: 0;
    width: 1px;
    height: var(--size-20);
    margin: 0 var(--size-4);
    background: var(--border);
  }
}

@keyframes senro-action-bar-in {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

@media (max-width: 640px) {
  .senro-action-bar {
    bottom: var(--size-16);
    width: calc(100vw - var(--size-24));
    padding: var(--size-10) var(--size-12);
    gap: var(--size-8);

    &__divider {
      margin: 0 var(--size-2);
    }
  }
}
</style>
