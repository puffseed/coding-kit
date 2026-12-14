<!--
  业务说明：coding-ui · 全局【布局切换】组件（表格 / 卡片小图标组）
  - 用途：列表工具栏切换展示形态（如作品管理：表格默认 / 卡片）
  - 形态：紧凑图标组 + Tooltip；v-model 绑定当前布局值
  - 端宽：仅网页端 / 大屏（≥1025px）显示；移动端 / 平板隐藏，业务侧强制卡片布局
  - 约定：仅派发布局值变更，列表渲染由业务接管；样式走站点 Token

  ========== 使用示例 ==========
  <LayoutSwitch v-model="layoutMode" />
  <LayoutSwitch v-model="layoutMode" aria-label="作品列表布局" />
-->
<script setup lang="ts">
defineOptions({ name: 'LayoutSwitch' })

/** 内置布局取值（表格 / 卡片） */
export type LayoutMode = 'table' | 'card'

withDefaults(
  defineProps<{
    /** 无障碍组名 */
    ariaLabel?: string
    /** 禁用切换 */
    disabled?: boolean
  }>(),
  {
    ariaLabel: '列表布局',
    disabled: false,
  },
)

const model = defineModel<LayoutMode>({ default: 'table' })

function handleSelect(mode: LayoutMode) {
  if (model.value === mode) return
  model.value = mode
}
</script>

<template>
  <div
    class="senro-layout-switch"
    role="group"
    :aria-label="ariaLabel"
    :aria-disabled="disabled || undefined"
  >
    <button
      type="button"
      class="senro-layout-switch__btn"
      :class="{ 'senro-layout-switch__btn--active': model === 'table' }"
      aria-label="表格布局"
      :aria-pressed="model === 'table'"
      :disabled="disabled"
      @click="handleSelect('table')"
    >
      <Tooltip content="表格" placement="top">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M3 15h18M9 3v18" />
        </svg>
      </Tooltip>
    </button>
    <button
      type="button"
      class="senro-layout-switch__btn"
      :class="{ 'senro-layout-switch__btn--active': model === 'card' }"
      aria-label="卡片布局"
      :aria-pressed="model === 'card'"
      :disabled="disabled"
      @click="handleSelect('card')"
    >
      <Tooltip content="卡片" placement="top">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      </Tooltip>
    </button>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
