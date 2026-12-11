<!--
  业务说明：coding-ui · 【Transfer 穿梭框】
  - 能力：左右列表互传 · 全选 · 可搜索过滤 · 禁用单项
  - 约定：v-model 为右侧（目标）已选 key 数组；data 为全量选项

  ========== 使用示例 ==========
  <Transfer v-model="chosen" :data="list" filterable />
-->
<script setup lang="ts">
defineOptions({ name: 'Transfer' })

import { computed, ref } from 'vue'

/** 穿梭项 */
export interface TransferItem {
  /** 唯一键 */
  key: string | number
  /** 展示文案 */
  label: string
  /** 禁用不可操作 */
  disabled?: boolean
}

const model = defineModel<(string | number)[]>({ default: () => [] })

const props = withDefaults(
  defineProps<{
    /** 全量数据 */
    data?: TransferItem[]
    /** 开启搜索 */
    filterable?: boolean
    /** 左侧标题 */
    leftTitle?: string
    /** 右侧标题 */
    rightTitle?: string
    /** 搜索占位 */
    filterPlaceholder?: string
  }>(),
  {
    data: () => [],
    filterable: false,
    leftTitle: '列表',
    rightTitle: '已选',
    filterPlaceholder: '搜索',
  },
)

const emit = defineEmits<{
  change: [value: (string | number)[], direction: 'left' | 'right', moved: (string | number)[]]
}>()

const leftQuery = ref('')
const rightQuery = ref('')
const leftChecked = ref<(string | number)[]>([])
const rightChecked = ref<(string | number)[]>([])

const rightKeys = computed(() => new Set(model.value))

const leftSource = computed(() => props.data.filter((d) => !rightKeys.value.has(d.key)))
const rightSource = computed(() => props.data.filter((d) => rightKeys.value.has(d.key)))

function match(item: TransferItem, q: string) {
  if (!q.trim()) return true
  return item.label.toLowerCase().includes(q.trim().toLowerCase())
}

const leftList = computed(() => leftSource.value.filter((i) => match(i, leftQuery.value)))
const rightList = computed(() => rightSource.value.filter((i) => match(i, rightQuery.value)))

function toggleLeftCheck(key: string | number, disabled?: boolean) {
  if (disabled) return
  const set = new Set(leftChecked.value)
  if (set.has(key)) set.delete(key)
  else set.add(key)
  leftChecked.value = [...set]
}

function toggleRightCheck(key: string | number, disabled?: boolean) {
  if (disabled) return
  const set = new Set(rightChecked.value)
  if (set.has(key)) set.delete(key)
  else set.add(key)
  rightChecked.value = [...set]
}

function allCheckable(list: TransferItem[]) {
  return list.filter((i) => !i.disabled).map((i) => i.key)
}

function isAllChecked(list: TransferItem[], checked: (string | number)[]) {
  const keys = allCheckable(list)
  return keys.length > 0 && keys.every((k) => checked.includes(k))
}

function toggleAll(side: 'left' | 'right') {
  const list = side === 'left' ? leftList.value : rightList.value
  const pool = side === 'left' ? leftChecked : rightChecked
  const keys = allCheckable(list)
  if (isAllChecked(list, pool.value)) {
    pool.value = pool.value.filter((k) => !keys.includes(k))
  } else {
    pool.value = [...new Set([...pool.value, ...keys])]
  }
}

function moveToRight() {
  const moved = leftChecked.value.filter((k) => {
    const item = props.data.find((d) => d.key === k)
    return item && !item.disabled && !rightKeys.value.has(k)
  })
  if (!moved.length) return
  const next = [...model.value, ...moved]
  model.value = next
  leftChecked.value = []
  emit('change', next, 'right', moved)
}

function moveToLeft() {
  const moved = rightChecked.value.filter((k) => {
    const item = props.data.find((d) => d.key === k)
    return item && !item.disabled
  })
  if (!moved.length) return
  const movedSet = new Set(moved)
  const next = model.value.filter((k) => !movedSet.has(k))
  model.value = next
  rightChecked.value = []
  emit('change', next, 'left', moved)
}
</script>

<template>
  <div class="senro-transfer" role="group" aria-label="穿梭框">
    <section class="senro-transfer__panel">
      <header class="senro-transfer__header">
        <label class="senro-transfer__check-all">
          <input
            type="checkbox"
            :checked="isAllChecked(leftList, leftChecked)"
            :disabled="!allCheckable(leftList).length"
            @change="toggleAll('left')"
          />
          <span>{{ leftTitle }}</span>
        </label>
        <span class="senro-transfer__count">{{ leftList.length }}</span>
      </header>
      <div v-if="filterable" class="senro-transfer__filter">
        <input v-model="leftQuery" type="search" :placeholder="filterPlaceholder" />
      </div>
      <ul class="senro-transfer__list">
        <li
          v-for="item in leftList"
          :key="item.key"
          class="senro-transfer__item"
          :class="{ 'senro-transfer__item--disabled': item.disabled }"
        >
          <label>
            <input
              type="checkbox"
              :checked="leftChecked.includes(item.key)"
              :disabled="item.disabled"
              @change="toggleLeftCheck(item.key, item.disabled)"
            />
            <span>{{ item.label }}</span>
          </label>
        </li>
        <li v-if="!leftList.length" class="senro-transfer__empty">暂无数据</li>
      </ul>
    </section>

    <div class="senro-transfer__ops">
      <button type="button" class="senro-transfer__btn" :disabled="!leftChecked.length" aria-label="移到右侧" @click="moveToRight">
        →
      </button>
      <button type="button" class="senro-transfer__btn" :disabled="!rightChecked.length" aria-label="移到左侧" @click="moveToLeft">
        ←
      </button>
    </div>

    <section class="senro-transfer__panel">
      <header class="senro-transfer__header">
        <label class="senro-transfer__check-all">
          <input
            type="checkbox"
            :checked="isAllChecked(rightList, rightChecked)"
            :disabled="!allCheckable(rightList).length"
            @change="toggleAll('right')"
          />
          <span>{{ rightTitle }}</span>
        </label>
        <span class="senro-transfer__count">{{ rightList.length }}</span>
      </header>
      <div v-if="filterable" class="senro-transfer__filter">
        <input v-model="rightQuery" type="search" :placeholder="filterPlaceholder" />
      </div>
      <ul class="senro-transfer__list">
        <li
          v-for="item in rightList"
          :key="item.key"
          class="senro-transfer__item"
          :class="{ 'senro-transfer__item--disabled': item.disabled }"
        >
          <label>
            <input
              type="checkbox"
              :checked="rightChecked.includes(item.key)"
              :disabled="item.disabled"
              @change="toggleRightCheck(item.key, item.disabled)"
            />
            <span>{{ item.label }}</span>
          </label>
        </li>
        <li v-if="!rightList.length" class="senro-transfer__empty">暂无数据</li>
      </ul>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.senro-transfer {
  display: inline-flex;
  align-items: stretch;
  gap: var(--size-12, 12px);
  max-width: 100%;

  &__panel {
    width: min(240px, 40vw);
    min-height: 280px;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border, #e4e4e7);
    border-radius: var(--radius-md, 8px);
    background: var(--surface, #fff);
    overflow: hidden;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--size-8, 8px);
    padding: var(--size-8, 8px) var(--size-12, 12px);
    border-bottom: 1px solid var(--border, #e4e4e7);
    background: var(--surface-muted, var(--bg-subtle, #fafafa));
    font-size: var(--fs-12, 12px);
    color: var(--title);
  }

  &__check-all {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
  }

  &__count {
    color: var(--muted);
  }

  &__filter {
    padding: var(--size-8, 8px);

    input {
      width: 100%;
      height: var(--size-32, 32px);
      padding: 0 var(--size-8, 8px);
      border: 1px solid var(--border);
      border-radius: var(--radius-sm, 6px);
      background: var(--surface);
      color: var(--title);
      font-size: var(--fs-12, 12px);

      &:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 1px;
      }
    }
  }

  &__list {
    list-style: none;
    margin: 0;
    padding: var(--size-4, 4px);
    overflow: auto;
    flex: 1;
  }

  &__item {
    border-radius: var(--radius-xs, 4px);

    label {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      cursor: pointer;
      font-size: var(--fs-12, 12px);
      color: var(--title);
    }

    &:hover {
      background: var(--hover-bg, color-mix(in srgb, var(--primary) 8%, transparent));
    }

    &--disabled {
      opacity: 0.45;

      label {
        cursor: not-allowed;
      }
    }
  }

  &__empty {
    padding: var(--size-16, 16px);
    text-align: center;
    color: var(--muted);
    font-size: var(--fs-12, 12px);
  }

  &__ops {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--size-8, 8px);
  }

  &__btn {
    width: var(--size-32, 32px);
    height: var(--size-32, 32px);
    border-radius: var(--radius-sm, 6px);
    border: 1px solid var(--border);
    background: var(--primary);
    color: #fff;
    cursor: pointer;
    font-size: var(--fs-14, 14px);
    transition: opacity var(--dur-fast, 0.2s) var(--ease-apple, ease);

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      background: var(--muted);
    }

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
  }
}
</style>
