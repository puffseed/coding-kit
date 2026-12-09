<!--
  业务说明：coding-ui · 全局【表格】组件
  - 结构：columns 列配置 + data 行数据驱动的轻量数据表（外层容器窄屏横向滚动兜底）
  - 能力：列宽 / 对齐配置、行 key 指定、单元格插槽（插槽名为列 key，回传 { row, index }，兜底渲染原始字段值）、
    密度（dense 紧凑档）、内置缺省态（空数据渲染 coding-ui Empty 紧凑形态）、
    可选行拖拽排序（sortable，左侧手柄列，经 DragSort handle 模式，@row-drop 由业务落库；
    canDrop 可限制同组落点，如相同分类）
  - 约定：仅承载表格结构与空态展示，行内交互（按钮 / 选择器等）经单元格插槽由业务接管；
    row 以 unknown 回传，业务侧自行收窄类型；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroTable :columns="columns" :data="list" row-key="id" empty-text="暂无数据">
    <template #name="{ row }">{{ asItem(row).name }}</template>
    <template #actions="{ row }">
      <SenroButton type="secondary" size="small" @click="handleEdit(asItem(row))">编辑</SenroButton>
    </template>
  </SenroTable>
  <SenroTable sortable :sort-disabled="filtering" :can-drop="sameCategory" :columns="columns" :data="list" row-key="_id" @row-drop="onDrop">
    <template #title="{ row }">{{ asItem(row).title }}</template>
  </SenroTable>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroTable' })

import { computed } from 'vue'
import type { DragSortCanDrop } from '@/coding-ui/Datas/SenroDragSort.vue'

/** 表格列配置 */
export interface SenroTableColumn {
  /** 列标识（行数据字段名，同时也是单元格插槽名） */
  key: string
  /** 表头文案 */
  label: string
  /** 列宽（CSS 值，如 120px） */
  width?: string
  /** 允许换行（覆盖默认 nowrap；长无空格文案需配合业务侧 word-break） */
  wrap?: boolean
  /** 单元格对齐 */
  align?: 'left' | 'center' | 'right'
}

const props = withDefaults(
  defineProps<{
    /** 列配置 */
    columns: Array<SenroTableColumn>
    /** 行数据 */
    data: Array<Record<string, unknown>>
    /** 行 key 字段名（缺省按下标） */
    rowKey?: string
    /** 表格最小宽度（窄屏横向滚动兜底，如 720px） */
    minWidth?: string
    /** 紧凑密度（12px 字号，适合多列数据表） */
    dense?: boolean
    /** 空数据缺省文案 */
    emptyText?: string
    /** 启用行拖拽排序（左侧手柄列；落点经 row-drop 回传） */
    sortable?: boolean
    /** 禁用拖拽（筛选中 / 批量态等） */
    sortDisabled?: boolean
    /** 落点校验（如仅允许相同分类） */
    canDrop?: DragSortCanDrop | null
  }>(),
  {
    rowKey: '',
    minWidth: '',
    dense: false,
    emptyText: '暂无数据',
    sortable: false,
    sortDisabled: false,
    canDrop: null,
  },
)

const emit = defineEmits<{
  /** 行拖拽落点（sortable 时；from/to 为 data 下标） */
  'row-drop': [payload: { from: number; to: number }]
}>()

/** 空态列跨度（含可选拖拽手柄列） */
const emptyColspan = computed(() => props.columns.length + (props.sortable ? 1 : 0))

function rowIdentity(row: Record<string, unknown>, index: number): string | number {
  if (props.rowKey && row[props.rowKey] != null && row[props.rowKey] !== '') {
    return String(row[props.rowKey])
  }
  return index
}

function cellClass(col: SenroTableColumn): string | undefined {
  const classes: string[] = []
  if (col.align) classes.push(`senro-table__cell--${col.align}`)
  if (col.wrap) classes.push('senro-table__cell--wrap')
  return classes.length ? classes.join(' ') : undefined
}

function cellStyle(col: SenroTableColumn): Record<string, string> | undefined {
  return col.width ? { width: col.width, maxWidth: col.width } : undefined
}

function handleRowDrop(payload: { from: number; to: number }) {
  emit('row-drop', { from: payload.from, to: payload.to })
}
</script>

<template>
  <div class="senro-table" :class="{ 'senro-table--dense': dense, 'senro-table--sortable': sortable }">
    <table class="senro-table__inner" :style="minWidth ? { minWidth } : undefined">
      <thead>
        <tr>
          <th v-if="sortable" class="senro-table__drag-cell" scope="col">
            <span class="senro-table__drag-label" aria-hidden="true" />
          </th>
          <th
            v-for="col in columns"
            :key="col.key"
            :class="cellClass(col)"
            :style="cellStyle(col)"
            scope="col"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <!-- 可排序：DragSort display:contents，行直接参与 tbody 布局 -->
        <SenroDragSort
          v-if="sortable && data.length"
          :model-value="data"
          mode="handle"
          :item-key="rowKey"
          :disabled="sortDisabled"
          :auto-reorder="false"
          :can-drop="canDrop"
          handle-title="拖拽排序"
          @drop="handleRowDrop"
        >
          <template #default="{ item: row, index, itemAttrs, handleAttrs, dragging, dropTarget }">
            <tr
              v-bind="itemAttrs"
              class="senro-table__row"
              :class="{
                'senro-table__row--dragging': dragging,
                'senro-table__row--drop': dropTarget,
              }"
            >
              <td class="senro-table__drag-cell">
                <span
                  class="senro-table__drag-handle"
                  :class="{ 'senro-table__drag-handle--disabled': sortDisabled }"
                  v-bind="handleAttrs"
                >⠿</span>
              </td>
              <td
                v-for="col in columns"
                :key="col.key"
                :class="cellClass(col)"
                :style="cellStyle(col)"
              >
                <slot :name="col.key" :row="row" :index="index">{{ row[col.key] }}</slot>
              </td>
            </tr>
          </template>
        </SenroDragSort>
        <template v-else>
          <tr v-for="(row, index) in data" :key="rowIdentity(row, index)">
            <td
              v-for="col in columns"
              :key="col.key"
              :class="cellClass(col)"
              :style="cellStyle(col)"
            >
              <slot :name="col.key" :row="row" :index="index">{{ row[col.key] }}</slot>
            </td>
          </tr>
        </template>
        <tr v-if="!data.length">
          <td :colspan="emptyColspan">
            <SenroEmpty compact :description="emptyText" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style lang="scss" scoped>
.senro-table {
  overflow-x: auto;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
}

.senro-table__inner {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--fs-14);
  line-height: var(--lh-22);

  th,
  td {
    padding: var(--size-8) var(--size-10);
    text-align: left;
    vertical-align: middle;
    border-bottom: var(--border-1) solid var(--separator);
    white-space: nowrap;
  }

  th {
    color: var(--secondary-text);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    font-weight: 500;
  }

  tbody tr:last-child td {
    border-bottom: none;
  }
}

.senro-table__cell--center {
  text-align: center;
}

.senro-table__cell--right {
  text-align: right;
}

/* 允许换行列：长无空格文案不再横向撑开整表 */
.senro-table__cell--wrap {
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  vertical-align: top;
}

/* 拖拽手柄列 */
.senro-table__drag-cell {
  width: var(--size-32);
  padding-left: var(--size-8);
  padding-right: 0;
  vertical-align: middle;
}

.senro-table__drag-handle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-20);
  color: var(--secondary-text);
  font-size: var(--fs-14);
  line-height: 1;
  cursor: grab;
  user-select: none;

  &:active {
    cursor: grabbing;
  }

  &--disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
}

.senro-table__row--dragging {
  opacity: 0.45;
}

.senro-table__row--drop td {
  box-shadow: inset 0 2px 0 var(--primary);
}

/* 紧凑密度：多列数据表 */
.senro-table--dense .senro-table__inner {
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

/* 空态行：内边距交给 Empty 自身控制 */
.senro-table__inner tbody tr:last-child td[colspan] {
  padding: 0;
}
</style>
