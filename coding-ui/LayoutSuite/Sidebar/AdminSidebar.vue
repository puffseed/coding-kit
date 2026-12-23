<!--
  业务说明：coding-ui · 布局套件【Sidebar】后台管理类侧边栏（variant="admin"，形态对齐 coding-kit 文档预览侧栏）
  - 展开态（234px）：SeedTree 分组树形（plain 嵌入态 + 手风琴——同级仅展开一个；一级节点可带 tag 徽标）
  - 收起态（48px）：一级分类图标列（items 一级节点 icon，缺省回退文件夹图标）；
    悬停图标弹出子菜单浮层（分类标题 + SeedTree 树形子级全量展开，顶部与图标行对齐，树内滚动定位到当前项）
  - 展开 / 收起：右缘中部骑缝圆形按钮（包裹层定位，防按压 transform 冲突跳动）；
    v-model:collapsed 双向；storageKey 传入时组件内 localStorage 持久化（业务不传则自行承接）
  - 业务接管：@node-click 全量外抛（展开树 / 收起浮层 / 图标列点击首个叶子同源）；currentKey 联动高亮
  - 高度充满父容器（height: 100%），业务自行限高

  ========== 使用示例 ==========
  <SeedSidebar variant="admin" v-model:collapsed="collapsed" storage-key="my.sidebar"
    :items="navTree" :current-key="currentKey" @node-click="onNavClick" />
-->
<script lang="ts">
export type { AdminSidebarNode } from './adminTypes'
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import SeedTree from '../../Datas/Tree/index.vue'
import SeedButton from '../../Basics/Button/index.vue'
import type { TreeNode } from '../../Datas/Tree/index.vue'
import type { AdminSidebarNode } from './adminTypes'

defineOptions({ name: 'SeedAdminSidebar' })

const props = withDefaults(
  defineProps<{
    /** 导航树（一级分类 → 可选二级分组 → 叶子） */
    items: AdminSidebarNode[]
    /** 当前高亮节点 key */
    currentKey?: string
    /** 收起态（v-model:collapsed） */
    collapsed?: boolean
    /** 收起态 localStorage 持久化键（传入则组件内承接读写；缺省由业务自行承接） */
    storageKey?: string
  }>(),
  {
    items: () => [],
    currentKey: '',
    collapsed: false,
    storageKey: '',
  },
)

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
  /** 节点点击（展开树 / 收起浮层 / 图标列同源回抛） */
  'node-click': [node: AdminSidebarNode]
}>()

const collapsedModel = computed({
  get: () => props.collapsed,
  set: (value: boolean) => emit('update:collapsed', value),
})

/* storageKey 传入时组件内承接持久化（'1' = 收起） */
if (props.storageKey && typeof localStorage !== 'undefined') {
  collapsedModel.value = localStorage.getItem(props.storageKey) === '1'
}
watch(collapsedModel, (value) => {
  if (props.storageKey && typeof localStorage !== 'undefined') {
    if (value) localStorage.setItem(props.storageKey, '1')
    else localStorage.removeItem(props.storageKey)
  }
})

function toggleCollapsed() {
  collapsedModel.value = !collapsedModel.value
}

/* ===== 展开态：SeedTree 数据适配（AdminSidebarNode → TreeNode；children 为空视为叶子） ===== */

const treeData = computed<TreeNode[]>(() => toTreeNodes(props.items))

function toTreeNodes(items: AdminSidebarNode[]): TreeNode[] {
  return items.map((item) => ({
    key: item.key,
    label: item.label,
    tag: item.tag,
    children: item.children?.length ? toTreeNodes(item.children) : undefined,
  }))
}

/** 展开态树内部展开 keys（手风琴由业务 watch / Tree 自身接管；缺省空 = 全收起） */
const expandedKeys = ref<(string | number)[]>([])

function onTreeNodeClick(node: TreeNode) {
  const source = findNode(props.items, String(node.key))
  if (source) emit('node-click', source)
}

function findNode(items: AdminSidebarNode[], key: string): AdminSidebarNode | undefined {
  for (const item of items) {
    if (item.key === key) return item
    const hit = item.children?.length ? findNode(item.children, key) : undefined
    if (hit) return hit
  }
  return undefined
}

/* ===== 收起态：图标列 + 悬停树形浮层 ===== */

/** 缺省分类图标（内联 SVG 与全站 AppIcon 同形 16px / stroke 2） */
const FALLBACK_ICON =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-7.9a2 2 0 0 1-1.69-.9L9.6 4.9A2 2 0 0 0 7.93 4H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1Z" /></svg>'

interface CollapsedCat {
  key: string
  label: string
  icon: string
  children: TreeNode[]
  allKeys: (string | number)[]
  firstLeaf: AdminSidebarNode | undefined
  /** 当前命中（currentKey 命中本分类任一叶子 / 本分类节点） */
  active: boolean
}

const collapsedCats = computed<CollapsedCat[]>(() =>
  props.items.map((item) => {
    const children = toTreeNodes(item.children ?? [])
    const allKeys: (string | number)[] = []
    const leafKeys: string[] = []
    for (const child of children) {
      allKeys.push(child.key)
      if (child.children?.length) {
        for (const leaf of child.children) {
          allKeys.push(leaf.key)
          leafKeys.push(String(leaf.key))
        }
      } else {
        leafKeys.push(String(child.key))
      }
    }
    const current = props.currentKey
    return {
      key: item.key,
      label: item.label,
      icon: item.icon ?? FALLBACK_ICON,
      children,
      allKeys,
      firstLeaf: item.children?.length ? item.children[0] : item,
      active: current === item.key || leafKeys.includes(current),
    }
  }),
)

/** 浮层树高亮 key：树内存在当前 key 用它，否则回退所属一级节点（保证总能定位） */
const flyoutCurrentKey = computed(() => {
  const key = props.currentKey
  if (!key) return ''
  const all = new Set(collapsedCats.value.flatMap((cat) => cat.allKeys.map(String)))
  return all.has(key) ? key : ''
})

/** 悬停分类 key（控制浮层显隐） */
const hoverKey = ref('')

/** 悬停进入：显示浮层（顶部与图标行对齐）并滚动树形到当前项 */
function onIconEnter(cat: CollapsedCat, event: MouseEvent) {
  hoverKey.value = cat.key
  /* currentTarget 仅在派发期间有效：先落引用再进 nextTick */
  const wrap = (event.currentTarget as HTMLElement | null) ?? null
  if (!wrap) return
  void nextTick(() => {
    if (hoverKey.value !== cat.key) return
    const flyout = wrap.querySelector<HTMLElement>('.senro-admin-sidebar__flyout')
    if (!flyout) return
    const target =
      flyout.querySelector<HTMLElement>('.senro-tree__label.is-selected') ??
      flyout.querySelector<HTMLElement>('.senro-admin-sidebar__flyout-title')
    const tree = flyout.querySelector<HTMLElement>('.senro-admin-sidebar__flyout-tree')
    if (target && tree) {
      const treeRect = tree.getBoundingClientRect()
      const targetRect = target.getBoundingClientRect()
      tree.scrollTop = Math.max(tree.scrollTop + targetRect.top - treeRect.top - 8, 0)
    }
  })
}

function onFlyoutNodeClick(node: TreeNode) {
  const source = findNode(props.items, String(node.key))
  if (source) emit('node-click', source)
}
</script>

<template>
  <aside
    class="senro-admin-sidebar"
    :class="{ 'senro-admin-sidebar--collapsed': collapsedModel }"
    aria-label="侧边栏"
  >
    <!-- 收起态：一级分类图标列 -->
    <nav v-if="collapsedModel" class="senro-admin-sidebar__icons" aria-label="导航（收起）">
      <div
        v-for="cat in collapsedCats"
        :key="cat.key"
        class="senro-admin-sidebar__icon-wrap"
        @mouseenter="onIconEnter(cat, $event)"
        @mouseleave="hoverKey = ''"
      >
        <button
          type="button"
          class="senro-admin-sidebar__icon-btn"
          :class="{ 'senro-admin-sidebar__icon-btn--active': cat.active }"
          :aria-label="cat.label"
          :aria-expanded="hoverKey === cat.key ? 'true' : undefined"
          @click="cat.firstLeaf && emit('node-click', cat.firstLeaf)"
        >
          <span class="senro-admin-sidebar__icon" aria-hidden="true" v-html="cat.icon" />
        </button>

        <!-- 悬停子菜单浮层：分类标题 + 树形子级（顶部与图标行对齐；树滚动定位当前项） -->
        <Transition name="senro-admin-sidebar-flyout">
          <div v-if="hoverKey === cat.key" class="senro-admin-sidebar__flyout" :aria-label="cat.label">
            <p class="senro-admin-sidebar__flyout-title">{{ cat.label }}</p>
            <SeedTree
              class="senro-admin-sidebar__flyout-tree"
              plain
              :data="cat.children"
              :current-key="flyoutCurrentKey"
              :default-expanded-keys="cat.allKeys"
              @node-click="onFlyoutNodeClick"
            />
          </div>
        </Transition>
      </div>
    </nav>

    <!-- 展开态：分组树形 -->
    <nav v-else class="senro-admin-sidebar__nav" aria-label="导航">
      <SeedTree
        plain
        accordion
        :data="treeData"
        v-model:expanded="expandedKeys"
        :current-key="currentKey"
        @node-click="onTreeNodeClick"
      />
    </nav>

    <!-- 右缘中部骑缝圆形按钮：展开 / 收起（定位由包裹层承载，防按压 transform 冲突跳动） -->
    <span class="senro-admin-sidebar__toggle-wrap">
      <SeedButton
        class="senro-admin-sidebar__toggle"
        category="circle"
        variant="plain"
        size="small"
        :aria-label="collapsedModel ? '展开侧边栏' : '收起侧边栏'"
        :aria-expanded="!collapsedModel"
        @click="toggleCollapsed"
      >
        <template #icon>
          <svg
            class="senro-admin-sidebar__toggle-icon"
            :class="{ 'senro-admin-sidebar__toggle-icon--flipped': collapsedModel }"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m15 6-6 6 6 6" />
          </svg>
        </template>
      </SeedButton>
    </span>
  </aside>
</template>

<style lang="scss" scoped src="./admin.scss"></style>
