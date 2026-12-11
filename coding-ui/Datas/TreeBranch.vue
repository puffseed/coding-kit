<!--
  业务说明：Tree 递归分支（库内私有，随 Tree 使用；亦可单独递归渲染）
-->
<script setup lang="ts">
defineOptions({ name: 'TreeBranch' })

import type { TreeNode } from './Tree.vue'

defineProps<{
  nodes: TreeNode[]
  showCheckbox?: boolean
  expanded: (string | number)[]
  checked: (string | number)[]
  activeKey?: string | number | null
}>()

const emit = defineEmits<{
  'toggle-expand': [node: TreeNode]
  'toggle-check': [node: TreeNode, event: Event]
  'node-click': [node: TreeNode]
}>()

function hasChildren(node: TreeNode) {
  return !!(node.children && node.children.length) && !node.isLeaf
}

function isOpen(node: TreeNode, expanded: (string | number)[]) {
  return expanded.includes(node.key)
}
</script>

<template>
  <ul class="senro-tree__list">
    <li
      v-for="node in nodes"
      :key="node.key"
      class="senro-tree__item"
      role="treeitem"
      :aria-expanded="hasChildren(node) ? isOpen(node, expanded) : undefined"
    >
      <div
        class="senro-tree__label"
        :class="{
          'is-selected': activeKey === node.key,
          'is-disabled': node.disabled,
          'is-open': isOpen(node, expanded),
          'is-leaf': !hasChildren(node),
        }"
        @click="emit('node-click', node)"
      >
        <input
          v-if="showCheckbox"
          type="checkbox"
          class="senro-tree__checkbox"
          :checked="checked.includes(node.key)"
          :disabled="node.disabled"
          @click.stop="emit('toggle-check', node, $event)"
        />
        <template v-if="hasChildren(node)">
          <svg
            class="senro-tree__icon senro-tree__icon--folder-closed"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path
              d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 2H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"
            />
          </svg>
          <svg
            class="senro-tree__icon senro-tree__icon--folder-open"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <path
              d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 2H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"
            />
            <path d="M2 10h20" />
          </svg>
        </template>
        <svg
          v-else
          class="senro-tree__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span class="senro-tree__text">{{ node.label }}</span>
      </div>
      <div
        v-if="hasChildren(node)"
        class="senro-tree__children-wrap"
        :class="{ 'is-open': isOpen(node, expanded) }"
      >
        <div class="senro-tree__children-inner">
          <TreeBranch
            class="senro-tree__children"
            :nodes="node.children || []"
            :show-checkbox="showCheckbox"
            :expanded="expanded"
            :checked="checked"
            :active-key="activeKey"
            @toggle-expand="emit('toggle-expand', $event)"
            @toggle-check="(n, e) => emit('toggle-check', n, e)"
            @node-click="emit('node-click', $event)"
          />
        </div>
      </div>
    </li>
  </ul>
</template>
