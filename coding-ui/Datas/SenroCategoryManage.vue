<!--
  业务说明：coding-ui · 全局【管理分类】入口按钮（Datas）
  - 用途：后台列表工具栏打开「管理分类」弹窗（作品管理 / 颜色管理等）
  - 形态：紧凑小图标 + Tooltip；点击仅派发 click，弹窗与 CRUD 由业务接管
  - 约定：样式走站点 Token，与 LayoutSwitch / 批量删除图标按钮同规格命中区

  ========== 使用示例 ==========
  <SenroCategoryManage :disabled="batchMode" @click="openCategoryManage" />
  <SenroCategoryManage tooltip="管理作品分类" aria-label="管理作品分类" @click="openCategoryManage" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroCategoryManage' })

withDefaults(
  defineProps<{
    /** 禁用 */
    disabled?: boolean
    /** Tooltip 文案 */
    tooltip?: string
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    disabled: false,
    tooltip: '管理分类',
    ariaLabel: '管理分类',
  },
)

const emit = defineEmits<{
  /** 点击入口（业务打开分类管理弹窗） */
  click: [event: MouseEvent]
}>()

function handleClick(event: MouseEvent) {
  if (event.defaultPrevented) return
  emit('click', event)
}
</script>

<template>
  <button
    type="button"
    class="senro-category-manage"
    :aria-label="ariaLabel"
    :disabled="disabled"
    @click="handleClick"
  >
    <SenroTooltip :content="tooltip" placement="top">
      <!-- 分层图标：表示多分类清单 -->
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2 2 7l10 5 10-5-10-5Z" />
        <path d="m2 12 10 5 10-5" />
        <path d="m2 17 10 5 10-5" />
      </svg>
    </SenroTooltip>
  </button>
</template>

<style lang="scss" scoped>
/* 与用户管理 / Filter 工具栏图标同规格：padding --size-6 + 16px svg */
.senro-category-manage {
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

  svg {
    display: block;
    width: var(--size-16);
    height: var(--size-16);
  }

  &:hover:not(:disabled) {
    color: var(--primary);
    border-color: var(--primary);
    background: var(--fill);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}
</style>
