<!--
  业务说明：coding-ui · 全局【布局切换】组件（表格 / 卡片小图标组）
  - 用途：列表工具栏切换展示形态（如作品管理：表格默认 / 卡片）
  - 形态：紧凑图标组 + Tooltip；v-model 绑定当前布局值
  - 端宽：仅网页端 / 大屏（≥1025px）显示；移动端 / 平板隐藏，业务侧强制卡片布局
  - 约定：仅派发布局值变更，列表渲染由业务接管；样式走站点 Token

  ========== 使用示例 ==========
  <SenroLayoutSwitch v-model="layoutMode" />
  <SenroLayoutSwitch v-model="layoutMode" aria-label="作品列表布局" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroLayoutSwitch' })

/** 内置布局取值（表格 / 卡片） */
export type SenroLayoutMode = 'table' | 'card'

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

const model = defineModel<SenroLayoutMode>({ default: 'table' })

function handleSelect(mode: SenroLayoutMode) {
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
      <SenroTooltip content="表格" placement="top">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18M3 15h18M9 3v18" />
        </svg>
      </SenroTooltip>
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
      <SenroTooltip content="卡片" placement="top">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      </SenroTooltip>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.senro-layout-switch {
  /* puffseed：移动 / 平板不展示；≥1025 网页端 / 大屏才显示 */
  display: none;
  align-items: center;
  gap: var(--size-4);
  padding: var(--size-4);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--fill);

  @media (min-width: 1025px) {
    display: inline-flex;
  }
}

.senro-layout-switch__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-4);
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  cursor: pointer;
  transition: color var(--dur-fast) ease, background-color var(--dur-fast) ease;

  &:hover:not(:disabled) {
    color: var(--title);
    background: var(--surface);
  }

  &--active {
    color: var(--primary);
    background: var(--surface);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }

  svg {
    display: block;
    width: var(--size-16);
    height: var(--size-16);
  }
}
</style>
