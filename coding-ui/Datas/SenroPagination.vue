<!--
  业务说明：coding-ui · 全局【分页】组件
  - 结构：总数文案 + 上一页 / 页码指示 / 下一页 + 每页数量选择器
  - 能力：总数展示、越界自动收敛（total / pageSize 变化时页码回缩到合法区间）、
    每页数量档位可配置（默认 8 / 20 / 50）
  - 用法：v-model:page 绑定当前页（1 起始），v-model:pageSize 绑定每页数量；
    组件只负责页码与档位状态，数据切片由业务侧按 page / pageSize 自行计算

  ========== 使用示例 ==========
  <SenroPagination
    v-model:page="page"
    v-model:pageSize="pageSize"
    :total="list.length"
    :page-sizes="[8, 20, 50]"
  />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroPagination' })

import { computed, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 数据总数 */
    total: number
    /** 每页数量档位 */
    pageSizes?: number[]
    /** 禁用 */
    disabled?: boolean
    /** 数量单位文案（默认「条」） */
    unit?: string
  }>(),
  {
    pageSizes: () => [8, 20, 50],
    disabled: false,
    unit: '条',
  },
)

/** 当前页（1 起始） */
const page = defineModel<number>('page', { default: 1 })
/** 每页数量 */
const pageSize = defineModel<number>('pageSize', { default: 8 })

/** 总页数 */
const totalPages = computed(() => Math.max(1, Math.ceil(props.total / pageSize.value)))

/** 展示与跳转使用的安全页码（越界收敛） */
const safePage = computed(() => Math.min(Math.max(1, page.value), totalPages.value))

/* 总数 / 每页数量变化后，页码回缩到合法区间 */
watch(totalPages, (value) => {
  if (page.value > value) page.value = value
})
watch(pageSize, () => {
  if (page.value > totalPages.value) page.value = totalPages.value
})

/** 翻页 */
function go(delta: number): void {
  if (props.disabled) return
  const next = safePage.value + delta
  if (next < 1 || next > totalPages.value) return
  page.value = next
}

/** 数量档位选项（Select 选项值为字符串，回传时转回数值） */
const sizeOptions = computed(() =>
  props.pageSizes.map((size) => ({ label: `${size} ${props.unit} / 页`, value: String(size) })),
)

/** 切换每页数量 */
function onSizeChange(value: string): void {
  const next = Number(value)
  if (!props.pageSizes.includes(next) || next === pageSize.value) return
  pageSize.value = next
}
</script>

<template>
  <nav class="senro-pagination" :class="{ 'senro-pagination--disabled': disabled }" aria-label="分页">
    <!-- 总数 -->
    <span class="senro-pagination__total">共 {{ total }} {{ unit }}</span>

    <!-- 上一页 / 页码 / 下一页 -->
    <div class="senro-pagination__nav">
      <button
        type="button"
        class="senro-pagination__btn"
        :disabled="disabled || safePage <= 1"
        aria-label="上一页"
        @click="go(-1)"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path d="m14.5 6.5-5.5 5.5 5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <span class="senro-pagination__pages" aria-live="polite">{{ safePage }} / {{ totalPages }}</span>
      <button
        type="button"
        class="senro-pagination__btn"
        :disabled="disabled || safePage >= totalPages"
        aria-label="下一页"
        @click="go(1)"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path d="m9.5 6.5 5.5 5.5-5.5 5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>

    <!-- 每页数量（puffseed：档位下拉向上展开——分页条贴近视口底部，向下展开会被页脚 / 视口边缘遮挡） -->
    <div class="senro-pagination__size">
      <SenroSelect
        size="small"
        placement="top"
        :model-value="String(pageSize)"
        :options="sizeOptions"
        :disabled="disabled || pageSizes.length <= 1"
        aria-label="每页数量"
        @update:model-value="onSizeChange"
      />
    </div>
  </nav>
</template>

<style lang="scss" scoped>
.senro-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--size-16);
}

.senro-pagination--disabled {
  opacity: 0.55;
  pointer-events: none;
}

.senro-pagination__total {
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  white-space: nowrap;
}

.senro-pagination__nav {
  display: flex;
  align-items: center;
  gap: var(--size-8);
}

.senro-pagination__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-30);
  height: var(--size-30);
  padding: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--main-text);
  cursor: pointer;
  transition:
    border-color var(--dur-fast) ease,
    background var(--dur-fast) ease,
    color var(--dur-fast) ease;

  &:hover:not(:disabled) {
    border-color: var(--primary-border);
    background: var(--primary-bg);
    color: var(--primary);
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

.senro-pagination__pages {
  min-width: var(--size-48);
  color: var(--title);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* 数量选择器：固定宽度，避免 Select 默认 width:100% 拉伸 */
.senro-pagination__size {
  width: 108px;
}
</style>
