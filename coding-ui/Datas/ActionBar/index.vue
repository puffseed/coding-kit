<!--
  业务说明：coding-ui · 全局【底部功能栏】组件
  - 用途：列表批量操作等场景的吸底操作条（默认面向「批量删除」）
  - 能力：Teleport 挂 body + fixed 贴底；左侧 Checkbox 全选（支持半选）+ 标题；
    右侧可插自定义操作区（#actions）→ 有内容时显示分隔竖线 → 取消 / 确认（确认可 danger）
  - 约定：显隐由调用方 v-if 控制；业务确认逻辑由 @confirm 接管；无自定义操作时不显示竖线

  ========== 使用示例 ==========
  1) 默认批量删除：
     ActionBar(v-if, title, select-all, confirm-disabled, @cancel, @confirm)

  2) 自定义操作（如导出）+ 竖线自动出现：
     ActionBar … #actions 插槽放入导出按钮即可
-->
<script setup lang="ts">
defineOptions({ name: 'SeedActionBar' })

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
        <SeedCheckbox
          :model-value="selectAll"
          :indeterminate="selectAllIndeterminate"
          :label="selectAllLabel"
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
        <SeedButton type="secondary" variant="pearl" size="small" @click="emit('cancel')">{{ cancelText }}</SeedButton>
        <SeedButton
          :type="confirmType"
          size="small"
          variant="pearl"
          :loading="confirmLoading"
          :disabled="confirmDisabled"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </SeedButton>
      </div>
    </div>
  </Teleport>
</template>

<style lang="scss" scoped src="./index.scss"></style>
