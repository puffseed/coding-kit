<!--
  业务说明：coding-kit 左侧侧边栏（品牌行在布局页头）
  - 分类导航全量展示，统一接入 coding-ui Tree（plain 嵌入态；手风琴模式——同级仅展开一个，各级独立）
  - 一级节点可带 tag（如「速查」）；文档叶子点击切换 ?doc= 路由，组件分节叶子进入 /component/ 路由页
-->
<template>
  <aside v-if="!isHome" class="help-sidebar">
    <nav class="help-sidebar__nav" aria-label="文档目录">
      <SeedTree
        plain
        accordion
        :data="navTree"
        v-model:expanded="expandedKeys"
        :current-key="treeCurrentKey"
        @node-click="onNavClick"
      />
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import Tree, { type TreeNode } from '@coding-ui/Datas/Tree/index.vue'
import { computed, ref, watch } from 'vue'
import { HELP_CATEGORIES, HELP_DOC_INDEX, type HelpCategory, type HelpDocMeta } from '@/docs'
import { componentSections } from '@/docs/componentSections'

/** 大纲锚点前缀（树内章节子节点 key） */
const ANCHOR_PREFIX = 'anchor:'

const route = useRoute()
const router = useRouter()

/** 首页：不展示侧栏树形（经首页入口进入后才展示） */
const isHome = computed(() => route.path === '/' && !route.params.category)

const visibleCategories = computed(() => HELP_CATEGORIES)

function overviewDoc(category: HelpCategory): HelpDocMeta | undefined {
  return category.docs.find((doc) => doc.key === `${category.key}/overview`)
}

function plainDocs(category: HelpCategory): HelpDocMeta[] {
  const overviewKey = `${category.key}/overview`
  return category.docs.filter((doc) => doc.key !== overviewKey)
}

/** 文档叶子节点：组件分类挂静态分节子节点（Element 风格：点分节进入分节路由页） */
function docNode(doc: HelpDocMeta): TreeNode {
  const sections = componentSections(doc.key)
  if (!sections.length) return { key: doc.key, label: stripEmojiPrefix(doc.title), isLeaf: true }
  return {
    key: doc.key,
    label: stripEmojiPrefix(doc.title),
    children: sections.map((section) => ({
      key: `${ANCHOR_PREFIX}${section.id}`,
      label: stripEmojiPrefix(section.title),
      isLeaf: true,
    })),
  }
}

/** 去除文案前缀的 Emoji 装饰（侧栏树节点图标去除；正文标题保留） */
function stripEmojiPrefix(text: string): string {
  return text.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '')
}

/** 分类 → Tree 数据（一级分类 · 可选二级分组 · 叶子文档） */
function buildNavTree(categories: HelpCategory[]): TreeNode[] {
  return categories.map((category) => {
    const children: TreeNode[] = []
    const overview = overviewDoc(category)
    if (overview) {
      children.push({ key: overview.key, label: stripEmojiPrefix(overview.title), isLeaf: true })
    }
    if (category.groups?.length) {
      for (const group of category.groups) {
        children.push({
          key: `group:${group.key}`,
          label: stripEmojiPrefix(group.label),
          children: group.docs.map((doc) => ({ key: doc.key, label: stripEmojiPrefix(doc.title), isLeaf: true })),
        })
      }
    } else {
      for (const doc of plainDocs(category)) {
        children.push(docNode(doc))
      }
    }
    return { key: `cat:${category.key}`, label: stripEmojiPrefix(category.label), tag: category.badge, children }
  })
}

/** 分类 → Tree 数据（一级分类 · 可选二级分组 · 叶子文档）；首页不经树入口（页头品牌区返回） */
const navTree = computed(() => buildNavTree(visibleCategories.value))

/** 分节锚点 → 所属文档键（components/<x>） */
const sectionOwner = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {}
  for (const category of HELP_CATEGORIES) {
    for (const doc of category.docs) {
      for (const section of componentSections(doc.key)) {
        map[`${ANCHOR_PREFIX}${section.id}`] = doc.key
      }
    }
  }
  return map
})

/** 路由驱动的高亮：组件分节页高亮分节节点，文档页高亮文档节点；首页不高亮 */
const activeDocKey = computed(() => {
  /* 组件分节路由为字面量路径（component/<category>/:section?），params 里没有 category，从 path 解析 */
  const categoryMatch = route.path.match(/^\/component\/([^/]+)/)
  if (categoryMatch) return `components/${categoryMatch[1]}`
  if (route.path === '/doc') {
    const fromQuery = typeof route.query.doc === 'string' ? route.query.doc : ''
    if (fromQuery && HELP_DOC_INDEX.has(fromQuery)) return fromQuery
  }
  return ''
})

const treeCurrentKey = computed(() => {
  /* 首页：侧栏树隐藏，无需高亮 */
  if (route.path === '/' && !route.params.category) return ''
  return route.params.section ? `${ANCHOR_PREFIX}${String(route.params.section)}` : activeDocKey.value
})

const expandedKeys = ref<(string | number)[]>([])

/** 展开当前文档所在分类 / 分组路径；组件分类连同当前文档叶子一起展开 */
function collectExpandKeys(docKey: string, categories: HelpCategory[]): (string | number)[] {
  const keys: (string | number)[] = []
  for (const category of categories) {
    if (!category.docs.some((doc) => doc.key === docKey)) continue
    keys.push(`cat:${category.key}`)
    const group = category.groups?.find((item) => item.docs.some((doc) => doc.key === docKey))
    if (group) keys.push(`group:${group.key}`)
    if (componentSections(docKey).length) keys.push(docKey)
  }
  return keys
}

watch(
  () => [treeCurrentKey.value, navTree.value] as const,
  ([current]) => {
    const docKey = current.startsWith(ANCHOR_PREFIX) ? sectionOwner.value[current] : current
    // 手风琴：只保留当前文档路径，勿合并旧展开态（否则同级会多开）
    expandedKeys.value = collectExpandKeys(docKey, visibleCategories.value)
  },
  { immediate: true },
)

function onNavClick(node: TreeNode) {
  const key = String(node.key)
  /* 分类 / 分组 / 组件分类节点：仅由 Tree 自身展开收起，不派发导航（默认展开态由路由 watch 手风琴接管） */
  if (key.startsWith('cat:') || key.startsWith('group:') || key.startsWith('components/')) return
  if (key.startsWith(ANCHOR_PREFIX)) {
    const docKey = sectionOwner.value[key]
    if (!docKey) return
    const category = docKey.replace(/^components\//, '')
    void router.push(`/component/${encodeURIComponent(category)}/${encodeURIComponent(key.slice(ANCHOR_PREFIX.length))}`)
    return
  }
  void router.push({ path: '/doc', query: { doc: key } })
}
</script>

<style lang="scss" scoped>
.help-sidebar {
  display: flex;
  flex-direction: column;
  width: 260px;
  flex-shrink: 0;
  min-height: 0;
  align-self: stretch;
  border-right: var(--solid);
  background: var(--surface);
  overflow: hidden;
}

.help-sidebar__nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: var(--size-12) var(--size-12) var(--size-16);

  /* 滚动条默认透明（占位不变），悬停侧边栏后才显形 */
  &::-webkit-scrollbar {
    width: var(--size-8);
  }

  &::-webkit-scrollbar-thumb {
    background: transparent;
    border: 2px solid transparent;
    border-radius: var(--radius-pill);
    background-clip: content-box;
  }
}

/* 悬停侧边栏：滚动条滑块显形；滑块自身悬停加深 */
.help-sidebar:hover .help-sidebar__nav::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb);
  background-clip: content-box;
}

.help-sidebar:hover .help-sidebar__nav::-webkit-scrollbar-thumb:hover {
  background: var(--scrollbar-thumb-hover);
  background-clip: content-box;
}

@media (max-width: 768px) {
  .help-sidebar {
    width: 260px;
  }
}
</style>
