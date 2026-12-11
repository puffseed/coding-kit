<!--
  业务说明：coding-ui · 【Tree 树形控件】
  - 能力：基础展开 · 可选择（复选）· defaultExpandedKeys / defaultCheckedKeys · 节点禁用
  - 交互：文件夹开合（grid 动画）· 选中高亮 · 左侧引导线
  - 约定：data 为树；可用 v-model:expanded / v-model:checked 受控；递归见 TreeBranch.vue

  ========== 使用示例 ==========
  <Tree :data="nodes" show-checkbox :default-expanded-keys="['src']" @node-click="onClick" />
-->
<script setup lang="ts">
defineOptions({ name: 'Tree' })

import { computed, ref, watch } from 'vue'
import TreeBranch from './TreeBranch.vue'

/** 树节点 */
export interface TreeNode {
  key: string | number
  label: string
  children?: TreeNode[]
  disabled?: boolean
  isLeaf?: boolean
}

const props = withDefaults(
  defineProps<{
    /** 树数据 */
    data?: TreeNode[]
    /** 显示复选框 */
    showCheckbox?: boolean
    /** 默认展开 */
    defaultExpandedKeys?: (string | number)[]
    /** 默认勾选 */
    defaultCheckedKeys?: (string | number)[]
    /** 当前高亮节点 */
    currentKey?: string | number | null
  }>(),
  {
    data: () => [],
    showCheckbox: false,
    defaultExpandedKeys: () => [],
    defaultCheckedKeys: () => [],
    currentKey: null,
  },
)

const expandedKeys = defineModel<(string | number)[]>('expanded')
const checkedKeys = defineModel<(string | number)[]>('checked')

const emit = defineEmits<{
  'node-click': [node: TreeNode]
  'check-change': [keys: (string | number)[], node: TreeNode, checked: boolean]
  'expand-change': [keys: (string | number)[], node: TreeNode, expanded: boolean]
}>()

const innerExpanded = ref<(string | number)[]>([...props.defaultExpandedKeys])
const innerChecked = ref<(string | number)[]>([...props.defaultCheckedKeys])
const activeKey = ref<string | number | null>(props.currentKey)

watch(
  () => props.currentKey,
  (v) => {
    activeKey.value = v
  },
)

const expanded = computed({
  get: (): (string | number)[] =>
    expandedKeys.value != null ? expandedKeys.value : innerExpanded.value,
  set: (v: (string | number)[]) => {
    if (expandedKeys.value != null) expandedKeys.value = v
    else innerExpanded.value = v
  },
})

const checked = computed({
  get: (): (string | number)[] =>
    checkedKeys.value != null ? checkedKeys.value : innerChecked.value,
  set: (v: (string | number)[]) => {
    if (checkedKeys.value != null) checkedKeys.value = v
    else innerChecked.value = v
  },
})

function hasChildren(node: TreeNode) {
  return !!(node.children && node.children.length) && !node.isLeaf
}

function toggleExpand(node: TreeNode) {
  if (!hasChildren(node) || node.disabled) return
  const set = new Set(expanded.value)
  const open = !set.has(node.key)
  if (open) set.add(node.key)
  else set.delete(node.key)
  expanded.value = [...set]
  emit('expand-change', expanded.value, node, open)
}

function walkKeys(node: TreeNode, set: Set<string | number>, add: boolean) {
  if (node.disabled) return
  if (add) set.add(node.key)
  else set.delete(node.key)
  node.children?.forEach((c) => walkKeys(c, set, add))
}

function toggleCheck(node: TreeNode, event?: Event) {
  event?.stopPropagation()
  if (node.disabled) return
  const set = new Set(checked.value)
  const on = !set.has(node.key)
  walkKeys(node, set, on)
  checked.value = [...set]
  emit('check-change', checked.value, node, on)
}

function onNodeClick(node: TreeNode) {
  if (node.disabled) return
  activeKey.value = node.key
  if (hasChildren(node)) toggleExpand(node)
  emit('node-click', node)
}

defineExpose({ expanded, checked, activeKey })
</script>

<template>
  <div class="senro-tree" role="tree">
    <TreeBranch
      :nodes="data"
      :show-checkbox="showCheckbox"
      :expanded="expanded"
      :checked="checked"
      :active-key="activeKey"
      @toggle-expand="toggleExpand"
      @toggle-check="toggleCheck"
      @node-click="onNodeClick"
    />
  </div>
</template>

<style lang="scss" scoped>
.senro-tree {
  width: 100%;
  border: 1px solid var(--border, #e4e4e7);
  border-radius: var(--radius-md, 8px);
  padding: var(--size-16, 16px);
  background: var(--surface, #fff);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--title) 5%, transparent);

  :deep(.senro-tree__list) {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  :deep(.senro-tree__children) {
    margin-left: 11px;
    padding-left: 11px;
    border-left: 1px solid var(--border, #e4e4e7);
  }

  :deep(.senro-tree__item) {
    position: relative;
    margin-top: 4px;
  }

  :deep(.senro-tree__children .senro-tree__item::before) {
    content: '';
    position: absolute;
    left: -11px;
    top: 14px;
    width: 11px;
    height: 1px;
    background: var(--border, #e4e4e7);
  }

  :deep(.senro-tree__label) {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 8px;
    border-radius: var(--radius-xs, 4px);
    cursor: pointer;
    font-size: var(--fs-14, 14px);
    color: var(--title);
    min-height: var(--size-32, 28px);
    user-select: none;
    transition: background-color var(--dur-fast, 0.2s) var(--ease-apple, ease);
  }

  :deep(.senro-tree__label:hover:not(.is-disabled)) {
    background: color-mix(in srgb, var(--title) 6%, transparent);
  }

  :deep(.senro-tree__label.is-selected) {
    background: color-mix(in srgb, var(--primary) 10%, transparent);
    font-weight: 500;
  }

  :deep(.senro-tree__label.is-disabled) {
    opacity: 0.45;
    cursor: not-allowed;
  }

  :deep(.senro-tree__icon) {
    width: 16px;
    height: 16px;
    color: var(--muted, #71717a);
    flex-shrink: 0;
  }

  :deep(.senro-tree__icon--folder-open) {
    display: none;
  }

  :deep(.senro-tree__label.is-open .senro-tree__icon--folder-open) {
    display: block;
    color: var(--title);
  }

  :deep(.senro-tree__label.is-open .senro-tree__icon--folder-closed) {
    display: none;
  }

  :deep(.senro-tree__text) {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  :deep(.senro-tree__children-wrap) {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.3s var(--ease-apple, ease);
  }

  :deep(.senro-tree__children-wrap.is-open) {
    grid-template-rows: 1fr;
  }

  :deep(.senro-tree__children-inner) {
    overflow: hidden;
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-tree :deep(.senro-tree__children-wrap) {
    transition: none;
  }
}
</style>
