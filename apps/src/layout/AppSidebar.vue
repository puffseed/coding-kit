<!--
  业务说明：coding-kit 左侧侧边栏（品牌行在布局页头）
  - 分类导航全量展示，统一接入 coding-ui Tree（plain 嵌入态；手风琴模式——同级仅展开一个，各级独立）
  - 一级节点可带 tag（如「速查」）；文档叶子点击切换 ?doc= 路由，组件分节叶子进入 /component/ 路由页
  - 展开 / 收起：右缘中部圆形按钮切换（localStorage 持久化）；
    收起态 48px 图标列（一级分类），悬停图标弹出子菜单浮层（分类标题 + SeedTree 树形子级，点击叶子照常导航）
-->
<template>
  <aside v-if="!isHome" class="help-sidebar" :class="{ 'help-sidebar--collapsed': collapsed }">
    <!-- 收起态：一级分类图标列 -->
    <nav v-if="collapsed" class="help-sidebar__icons" aria-label="文档目录（收起）">
      <div
        v-for="cat in collapsedCats"
        :key="cat.key"
        class="help-sidebar__icon-wrap"
        @mouseenter="onIconEnter(cat, $event)"
        @mouseleave="hoverKey = ''"
      >
        <button
          type="button"
          class="help-sidebar__icon-btn"
          :class="{ 'help-sidebar__icon-btn--active': cat.active }"
          :aria-label="cat.label"
          :aria-expanded="hoverKey === cat.key ? 'true' : undefined"
          @click="onNavClick(cat.firstLeaf)"
        >
          <span class="help-sidebar__icon" aria-hidden="true" v-html="cat.icon" />
        </button>

        <!-- 悬停子菜单浮层：分类标题 + 树形子级（SeedTree plain 嵌入态，点击叶子照常导航） -->
        <Transition name="help-sidebar-flyout">
          <div
            v-if="hoverKey === cat.key"
            class="help-sidebar__flyout"
            :aria-label="cat.label"
          >
            <p class="help-sidebar__flyout-title">{{ cat.label }}</p>
            <SeedTree
              class="help-sidebar__flyout-tree"
              plain
              :data="cat.children"
              :current-key="flyoutCurrentKey"
              :default-expanded-keys="cat.allKeys"
              @node-click="onNavClick"
            >
              <template #icon="{ node, isLeaf }">
                <span class="help-sidebar__node-icon" v-html="docIconOf(node, isLeaf)" />
              </template>
            </SeedTree>
          </div>
        </Transition>
      </div>
    </nav>

    <!-- 展开态：树形目录 -->
    <nav v-else class="help-sidebar__nav" aria-label="文档目录">
      <SeedTree
        plain
        accordion
        :data="navTree"
        v-model:expanded="expandedKeys"
        :current-key="treeCurrentKey"
        @node-click="onNavClick"
      >
        <template #icon="{ node, isLeaf }">
          <span class="help-sidebar__node-icon" v-html="docIconOf(node, isLeaf)" />
        </template>
      </SeedTree>
    </nav>

    <!-- 右缘中部圆形按钮：展开 / 收起（定位由外层包裹层承载，避免与按钮按压态 transform 冲突跳动） -->
    <span class="help-sidebar__toggle-wrap">
      <SeedButton
        class="help-sidebar__toggle"
        category="circle"
        variant="plain"
        size="small"
        :aria-label="collapsed ? '展开侧边栏' : '收起侧边栏'"
        :aria-expanded="!collapsed"
        @click="collapsed = !collapsed"
      >
        <template #icon>
          <svg class="help-sidebar__toggle-icon" :class="{ 'help-sidebar__toggle-icon--flipped': collapsed }" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </template>
      </SeedButton>
    </span>
  </aside>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import Tree, { type TreeNode } from '@coding-ui/Datas/Tree/index.vue'
import SeedButton from '@coding-ui/Basics/Button/index.vue'
import { computed, nextTick, ref, watch } from 'vue'
import { HELP_CATEGORIES, HELP_DOC_INDEX, type HelpCategory, type HelpDocMeta } from '@/docs'
import { componentSections } from '@/docs/componentSections'

/** 大纲锚点前缀（树内章节子节点 key） */
const ANCHOR_PREFIX = 'anchor:'

/** 收起态持久化键 */
const COLLAPSE_STORAGE_KEY = 'coding-kit.sidebar-collapsed'

/** 一级分类图标（收起态图标列；内联 SVG 与全站 AppIcon 同形 16px / stroke 2） */
const CATEGORY_ICONS: Record<string, string> = {
  guide: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>',
  'coding-rules': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>',
  components: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /></svg>',
}
const FALLBACK_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-7.9a2 2 0 0 1-1.69-.9L9.6 4.9A2 2 0 0 0 7.93 4H4a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1Z" /></svg>'

/** 文档叶子图标（展开树 + 悬停浮层；按场景定制的内联 SVG，16px / stroke 2 与全站图标同形） */
const DOC_ICONS: Record<string, string> = {
  'components/overview': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5z" /><path d="m3 13 9 5 9-5" /></svg>',
  'components/animation': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 4 12 8-12 8V4z" /><path d="M20 3v3M21 6h-3" /></svg>',
  'components/basics': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1" /><circle cx="17" cy="17" r="4" /><path d="M3 17h8" /></svg>',
  'components/conceptual-ele': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="8" width="14" height="10" rx="3" /><path d="M12 8V4" /><circle cx="12" cy="3" r="1" fill="currentColor" stroke="none" /><circle cx="9.5" cy="12.5" r="1" fill="currentColor" stroke="none" /><circle cx="14.5" cy="12.5" r="1" fill="currentColor" stroke="none" /><path d="M9 15h6" /></svg>',
  'components/datas': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-8" /><path d="M22 20H2" /></svg>',
  'components/file-preview': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5z" /><path d="M14 3v5h5" /><circle cx="11" cy="13" r="2.5" /><path d="m13 15 3 3" /></svg>',
  'components/forms': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M7 10h6" /><path d="M17 10h.01" /></svg>',
  'components/large-model': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z" /><path d="M9 11h.01M12 11h.01M15 11h.01" /></svg>',
  'components/layoutsuite': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>',
  'components/navigations': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2z" /></svg>',
  'components/notices': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M10.3 21a2 2 0 0 0 3.4 0" /></svg>',
  'components/others': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 1 2 2v2" /><path d="M3 13v5a2 2 0 0 0 2 2h5" /><path d="M14 21v-3a2 2 0 0 1 2-2h3a2 2 0 0 0 2-2v-1" /><path d="M3 8V5a2 2 0 0 1 2-2h3" /></svg>',
}

/** 树节点图标解析：分类定制图标 → 分支（文件夹）/ 叶子（文件）回退（形态对齐 Tree 内置） */
const TREE_FILE_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5z" /><path d="M14 3v5h5" /></svg>'

function docIconOf(node: TreeNode, isLeaf: boolean): string {
  return DOC_ICONS[String(node.key)] ?? (isLeaf ? TREE_FILE_ICON : FALLBACK_ICON)
}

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
      label: stripEnglishPrefix(stripEmojiPrefix(section.title)),
      isLeaf: true,
    })),
  }
}

/** 侧栏分节叶子去英文组件前缀（「Button-按钮」→「按钮」；正文标题不受影响） */
function stripEnglishPrefix(text: string): string {
  const idx = text.indexOf('-')
  return idx > 0 && /^[A-Za-z][A-Za-z0-9]*$/.test(text.slice(0, idx)) ? text.slice(idx + 1) : text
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

/* ===== 展开 / 收起（收起态：48px 图标列 + 悬停子菜单浮层；localStorage 持久化） ===== */

const collapsed = ref(
  typeof localStorage !== 'undefined' && localStorage.getItem(COLLAPSE_STORAGE_KEY) === '1',
)

watch(collapsed, (value) => {
  if (typeof localStorage !== 'undefined') {
    if (value) localStorage.setItem(COLLAPSE_STORAGE_KEY, '1')
    else localStorage.removeItem(COLLAPSE_STORAGE_KEY)
  }
})

/** 收起态当前悬停的分类 key（控制子菜单浮层显隐） */
const hoverKey = ref('')

/** 悬停进入：显示浮层（顶部与图标行对齐）并滚动树形到当前页对应项 */
function onIconEnter(cat: (typeof collapsedCats.value)[number], event: MouseEvent) {
  hoverKey.value = cat.key
  /* currentTarget 仅在派发期间有效：先落引用再进 nextTick */
  const wrap = (event.currentTarget as HTMLElement | null) ?? null
  if (!wrap) return
  void nextTick(() => {
    if (hoverKey.value !== cat.key) return
    const flyout = wrap.querySelector<HTMLElement>('.help-sidebar__flyout')
    if (!flyout) return

    /* 浮层内树滚动到当前项顶部（当前项可能深处全量展开的树中） */
    const target =
      flyout.querySelector<HTMLElement>('.senro-tree__label.is-selected') ??
      flyout.querySelector<HTMLElement>('.help-sidebar__flyout-title')
    const tree = flyout.querySelector<HTMLElement>('.help-sidebar__flyout-tree')
    if (target && tree) {
      const treeRect = tree.getBoundingClientRect()
      const targetRect = target.getBoundingClientRect()
      tree.scrollTop = Math.max(tree.scrollTop + targetRect.top - treeRect.top - 8, 0)
    }
  })
}

/** 收起态图标列数据：一级分类（label / icon / 子级树 / 首个叶子 / 全量展开键 / 当前是否命中） */
const collapsedCats = computed(() =>
  navTree.value.map((node) => {
    const categoryKey = String(node.key).replace(/^cat:/, '')
    const children = node.children ?? []
    const leaves: TreeNode[] = []
    const allKeys: (string | number)[] = []
    for (const child of children) {
      allKeys.push(child.key)
      if (child.children?.length) {
        leaves.push(...child.children)
        for (const leaf of child.children) allKeys.push(leaf.key)
      } else {
        leaves.push(child)
      }
    }
    return {
      key: String(node.key),
      label: node.label,
      icon: CATEGORY_ICONS[categoryKey] ?? FALLBACK_ICON,
      children,
      allKeys,
      firstLeaf: leaves[0] ?? node,
      active:
        treeCurrentKey.value === String(node.key) ||
        leaves.some((leaf) => String(leaf.key) === treeCurrentKey.value) ||
        (treeCurrentKey.value.startsWith(ANCHOR_PREFIX) &&
          sectionOwner.value[treeCurrentKey.value] !== undefined &&
          children.some(
            (child) =>
              String(child.key) === sectionOwner.value[treeCurrentKey.value] ||
              (child.children ?? []).some((leaf) => String(leaf.key) === sectionOwner.value[treeCurrentKey.value]),
          )),
    }
  }),
)

/** 浮层树高亮 key：树内存在当前 key（含锚点）用它，否则回退所属文档节点（如 FilePre-文件预览） */
const flyoutCurrentKey = computed(() => {
  const key = treeCurrentKey.value
  if (!key) return ''
  const leafKeys = new Set(collapsedCats.value.flatMap((cat) => cat.allKeys.map(String)))
  return leafKeys.has(key) ? key : activeDocKey.value
})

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
  /* 分类 / 分组节点：仅由 Tree 自身展开收起，不派发导航（默认展开态由路由 watch 手风琴接管） */
  if (key.startsWith('cat:') || key.startsWith('group:')) return
  /* 分类「概览」叶子：进入组件预览分类的概览态（渲染 coding-ui README 速查文档） */
  const overviewMatch = key.match(/^components\/([^/]+)\/overview$/)
  if (overviewMatch) {
    void router.push(`/component/${encodeURIComponent(overviewMatch[1])}/overview`)
    return
  }
  /* 组件分节锚点：进入对应分节预览 */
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
  position: relative;
  display: flex;
  flex-direction: column;
  width: 234px;
  flex-shrink: 0;
  min-height: 0;
  align-self: stretch;
  border-right: var(--solid);
  background: var(--surface);
  /* 收起态子菜单浮层 / 右缘切换钮须外溢：不裁切（滚动由 __nav 自身承接） */
  overflow: visible;
  transition: width 0.25s ease;

  /* 双类名提高特异性：保证收起态宽度稳定压过基类 / 其他来源的展开宽度 */
  &--collapsed,
  &.help-sidebar--collapsed {
    width: 48px;
    min-width: 48px;
    max-width: 48px;
  }
}

/* 右缘中部圆形按钮：展开 / 收起（包裹层定位；按钮不做 transform，防按压跳动） */
.help-sidebar__toggle-wrap {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translate(50%, -50%);
  z-index: 30;
}

.help-sidebar__toggle {
  background: var(--surface);

  &:hover {
    background: var(--fill);
  }
}

.help-sidebar__toggle-icon {
  transition: transform var(--dur-fast) ease;

  /* 收起态箭头反向（指向右侧 = 展开） */
  &--flipped {
    transform: rotate(180deg);
  }
}

/* 收起态：一级分类图标列 */
.help-sidebar__icons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-4);
  width: 100%;
  padding: var(--size-12) 0;
  /* 悬停子菜单浮层经此外溢：禁止裁切（图标数量少，无需滚动） */
  overflow: visible;
}

.help-sidebar__icon-wrap {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
}

.help-sidebar__icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover,
  &:focus-visible {
    background: var(--fill);
    color: var(--primary);
  }

  &--active {
    background: var(--primary-bg);
    color: var(--primary);
  }
}

.help-sidebar__icon {
  display: inline-flex;
  color: inherit;
}

/* 悬停子菜单浮层：贴图标右侧弹出 */
.help-sidebar__flyout {
  position: absolute;
  /* 顶部与图标行对齐（wrap 即图标行容器） */
  top: 0;
  left: 100%;
  z-index: 40;
  min-width: 180px;
  max-width: 260px;
  padding: var(--size-10);
  margin-left: 8px;
  border: var(--solid);
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: var(--shadow-lg);

  /* 悬停桥：补齐浮层与图标列之间视觉留白（间隙内 mouseleave 不断开） */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -8px;
    width: 8px;
    height: 100%;
  }
}

.help-sidebar__flyout-title {
  margin: 0 0 var(--size-6);
  color: var(--title);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-weight: 700;
}

/* 浮层树形子级：限宽限高内部滚动 */
.help-sidebar__flyout-tree {
  max-height: min(420px, 62vh);
  overflow-y: auto;
}

/* 浮层进出场：右移淡入 */
.help-sidebar-flyout-enter-active,
.help-sidebar-flyout-leave-active {
  transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.help-sidebar-flyout-enter-from,
.help-sidebar-flyout-leave-to {
  opacity: 0;
  transform: translateX(-4px);
}

.help-sidebar__nav {
  flex: 1;
  min-height: 0;
  /* 收起宽度过渡期间树形仍为旧宽：横向一律裁剪，防底部短暂横向滚动条 */
  overflow-x: hidden;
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
    width: 234px;

    &--collapsed {
      width: 48px;
    }
  }

  /* 树节点自定义图标：1:1 命中 16px 命中方盒（形态对齐 Tree 内置图标） */
  .help-sidebar__node-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 16px;
    height: 16px;

    :deep(svg) {
      display: block;
      width: 16px;
      height: 16px;
      flex-shrink: 0;
    }
  }
}
</style>
