<!--
  业务说明：coding-ui · 布局套件【Sidebar】模型应用类侧边栏（variant="model"，展开 234px / 收起 46px；形态对齐 LocalOrator 工作台侧栏）
  - 展开态（自上而下）：页签区（#tabs 插槽优先，缺省 SeedTabs slider，tabs 传值启用）→ 新建按钮 → #actions 自定义功能行（浏览器等）→
    历史记录标题行（右侧 SeedSearch 折叠搜索，展开时标题让位）→ 历史记录卡片（HistoryRecords：搜索按标题内置过滤）→ 底栏（#bottom 自定义如上传 + 展开/收起钮）
  - 收起态：46px 纵向图标栏——显示器（模式页签回显 / 点击展开切页签）· 新建 · #actions · 历史；底栏 #bottom + 展开钮
  - 业务接管：@tab-change / @create / @action(自定义行) 与 HistoryRecords 的 @select / @pin / @rename / @remove / @batch-remove 全量外抛
  - 展开收起经 v-model:collapsed；持久化由业务 localStorage 承接（组件不写死存储键）
  - 高度充满父容器（height: 100%），业务自行限高

  ========== 使用示例 ==========
  <SeedSidebar
    v-model:collapsed="collapsed"
    :items="records"
    :current="currentId"
    :actions="[{ key: 'browser', label: '浏览器' }]"
    @create="onCreate"
    @action="(key) => onAction(key)"
    @select="onSelect"
  >
    <template #bottom><SeedButton category="rounded" variant="plain" size="small" aria-label="上传历史"><template #icon>…</template></SeedButton></template>
  </SeedSidebar>
-->
<script lang="ts">
export type { HistoryRecordItem } from '../../LargeModel/HistoryRecords/types'

/** 自定义功能行 / 收起态图标项 */
export interface SidebarActionItem {
  /** 唯一键（@action 回抛） */
  key: string
  /** 展开态行文案 / 收起态 Tooltip */
  label: string
}
</script>

<script setup lang="ts">
import { computed, defineComponent, h, markRaw, ref, useSlots, watch, type Component } from 'vue'
import SeedButton from '../../Basics/Button/index.vue'
import SeedSearch from '../../Forms/Search/index.vue'
import SeedTabs from '../../Navigations/Tabs/index.vue'
import SeedHistoryRecords from '../../LargeModel/HistoryRecords/index.vue'
import type { HistoryRecordItem } from '../../LargeModel/HistoryRecords/types'

defineOptions({ name: 'SeedModelSidebar' })

const props = withDefaults(
  defineProps<{
    /** 历史记录清单（HistoryRecords 数据） */
    items: HistoryRecordItem[]
    /** 当前选中历史记录 id */
    current?: string
    /** 模式页签（可选显示；空数组隐藏页签区） */
    tabs?: string[]
    /** 页签图标（label → 图标组件；缺省内置 经典 / 演说 图标，其余页签无图标） */
    tabIcons?: Record<string, Component>
    /** 当前模式页签（v-model:tab） */
    tab?: string
    /** 新建按钮文案 */
    createLabel?: string
    /** 自定义功能行（新建下方；收起态为图标栏项） */
    actions?: SidebarActionItem[]
    /** 历史记录区标题 */
    historyLabel?: string
    /** 搜索框占位文案 */
    searchPlaceholder?: string
    /** 收起态（v-model:collapsed） */
    collapsed?: boolean
  }>(),
  {
    items: () => [],
    current: '',
    tabs: () => [],
    tab: '',
    createLabel: '新建',
    actions: () => [],
    historyLabel: '历史记录',
    searchPlaceholder: '搜索',
    collapsed: false,
  },
)

/**
 * update:collapsed / update:tab 双向 · tab-change 页签切换 · create 新建 · action 自定义功能行 ·
 * select / pin / rename / remove / batch-remove 历史记录卡片事件透传
 */
const emit = defineEmits([
  'update:collapsed',
  'update:tab',
  'tab-change',
  'create',
  'action',
  'select',
  'pin',
  'rename',
  'remove',
  'batch-remove',
])

const collapsedModel = computed({
  get: () => props.collapsed,
  set: (value: boolean) => emit('update:collapsed', value),
})

const tabModel = computed({
  get: () => props.tab,
  set: (value: string) => {
    emit('update:tab', value)
    emit('tab-change', value)
  },
})

/** 缺省页签图标（经典 / 演说；stroke 2 与全站 AppIcon 同形，label 精确匹配命中） */
function strokeIcon(paths: string): Component {
  return markRaw(
    defineComponent({
      name: 'SidebarTabIcon',
      setup() {
        return () =>
          h('svg', { viewBox: '0 0 24 24', width: 12, height: 12, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', innerHTML: paths })
      },
    }),
  )
}
const DEFAULT_TAB_ICONS: Record<string, Component> = {
  经典: strokeIcon('<circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /><path d="M12 3a9 9 0 0 1 9 9" opacity=".4" />'),
  演说: strokeIcon('<rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M12 16v3" /><path d="M8 21h8" /><path d="M9 8.5h6M9 11h4" />'),
}

const tabItems = computed(() =>
  props.tabs.map((label) => ({
    name: label,
    label,
    icon: props.tabIcons?.[label] ?? DEFAULT_TAB_ICONS[label],
  })),
)

/* ===== 收起态模式切换钮：展示「将切往」模式的图标，点击切换模式并展开侧栏（形态对齐 LocalOrator） ===== */
const FALLBACK_MODE_ICON = strokeIcon('<rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8" /><path d="M12 17v4" />')

const railModeTarget = computed(() => {
  const labels = props.tabs
  if (!labels.length) return ''
  const idx = labels.indexOf(props.tab)
  return labels[(idx + 1) % labels.length] ?? labels[0]
})

const railModeIcon = computed<Component | null>(() => {
  if (!railModeTarget.value) return null
  return props.tabIcons?.[railModeTarget.value] ?? DEFAULT_TAB_ICONS[railModeTarget.value] ?? FALLBACK_MODE_ICON
})

function onRailModeClick() {
  /* 仅切换模式（图标随之联动），保持收起态不展开 */
  if (railModeTarget.value) tabModel.value = railModeTarget.value
}

/** #tabs 插槽：宿主自定义页签区（如自绘模式切换）；提供后覆盖内置 SeedTabs 渲染 */
const slots = useSlots()
const hasTabsSlot = computed(() => !!slots.tabs)

/* ===== 历史记录搜索：SeedSearch 折叠展开式搜索（芯片 ↔ 胶囊，清空即恢复全量） ===== */
const searchKeyword = ref('')
/** 搜索聚焦态（激活 = 聚焦或有关键词；激活时标签淡出让位，形态对齐 LocalOrator search-row） */
const searchFocused = ref(false)
const searchActive = computed(() => searchFocused.value || searchKeyword.value.length > 0)

const filteredItems = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()
  if (!keyword) return props.items
  return props.items.filter((item) => item.title.toLowerCase().includes(keyword))
})

/* 置顶稿件固定列表顶部（组内保持原顺序，不改业务数据） */
const sortedItems = computed(() =>
  [...filteredItems.value].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned)),
)

function toggleCollapsed() {
  collapsedModel.value = !collapsedModel.value
}

function onAction(key: string) {
  emit('action', key)
}

/* ===== 收起态「历史」悬停浮层（对齐展开侧栏：搜索 + 卡片列表；可移入浮层不消失） ===== */
const railHistoryOpen = ref(false)
let railCloseTimer: ReturnType<typeof setTimeout> | null = null

function cancelRailClose() {
  if (railCloseTimer) {
    clearTimeout(railCloseTimer)
    railCloseTimer = null
  }
}

function scheduleRailClose() {
  cancelRailClose()
  railCloseTimer = setTimeout(() => {
    railHistoryOpen.value = false
    railCloseTimer = null
  }, 160)
}

function openRailHistory() {
  cancelRailClose()
  railHistoryOpen.value = true
}

function closeRailHistory() {
  cancelRailClose()
  railHistoryOpen.value = false
}

/* 展开 / 再收起侧栏时收起态浮层随之关闭 */
watch(collapsedModel, () => closeRailHistory())

/* ===== 展开过渡防变形：宽度过渡期间内容锁定目标宽并被裁剪，结束后恢复 ===== */
const animating = ref(false)
let animatingTimer: ReturnType<typeof setTimeout> | null = null

watch(collapsedModel, (value) => {
  animating.value = true
  if (animatingTimer) clearTimeout(animatingTimer)
  animatingTimer = setTimeout(() => {
    animating.value = false
    animatingTimer = null
  }, 320)
})
</script>

<template>
  <aside
    class="senro-sidebar"
    :class="{ 'senro-sidebar--collapsed': collapsedModel, 'senro-sidebar--animating': animating }"
    aria-label="侧边栏"
  >
    <!-- ===== 展开态 ===== -->
    <template v-if="!collapsedModel">
      <!-- 页签区：#tabs 插槽优先（宿主自定义模式切换等），缺省渲染内置 SeedTabs -->
      <div v-if="hasTabsSlot || tabItems.length" class="senro-sidebar__tabs">
        <slot name="tabs">
          <SeedTabs v-model="tabModel" variant="slider" size="small" :items="tabItems" aria-label="模式页签" />
        </slot>
      </div>

      <div class="senro-sidebar__nav">
        <button type="button" class="senro-sidebar__row" @click="emit('create')">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>{{ createLabel }}</span>
        </button>

        <!-- 自定义功能行（浏览器等） -->
        <slot name="actions">
          <button
            v-for="action in actions"
            :key="action.key"
            type="button"
            class="senro-sidebar__row"
            @click="onAction(action.key)"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
            <span>{{ action.label }}</span>
          </button>
        </slot>
      </div>

      <div
        class="senro-sidebar__search-row"
        :class="{ 'senro-sidebar__search-row--active': searchActive }"
      >
        <div class="senro-sidebar__history-label" :aria-hidden="searchActive">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span class="senro-sidebar__history-title">{{ historyLabel }}</span>
        </div>
        <!-- 折叠展开式搜索（SeedSearch）：24×24 主色芯片常驻右侧，激活时铺满整行（标签淡出让位，形态对齐 LocalOrator） -->
        <SeedSearch
          v-model="searchKeyword"
          class="senro-sidebar__search"
          size="small"
          :placeholder="searchPlaceholder"
          :aria-label="searchPlaceholder"
          @focus="searchFocused = true"
          @blur="searchFocused = false"
        />
      </div>

      <div class="senro-sidebar__list">
        <SeedHistoryRecords
          :items="sortedItems"
          :current="current"
          @select="(item) => emit('select', item)"
          @pin="(item, pinned) => emit('pin', item, pinned)"
          @rename="(id, title) => emit('rename', id, title)"
          @remove="(item) => emit('remove', item)"
          @batch-remove="(targets) => emit('batch-remove', targets)"
        />
      </div>

      <div class="senro-sidebar__bottom">
        <slot name="bottom" />
        <span class="senro-sidebar__bottom-flex" />
        <SeedButton category="rounded" variant="plain" size="small" aria-label="收起侧栏" @click="toggleCollapsed">
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </template>
        </SeedButton>
      </div>
    </template>

    <!-- ===== 收起态：46px 纵向图标栏 ===== -->
    <template v-else>
      <div class="senro-sidebar__rail">
        <div class="senro-sidebar__rail-top">
          <SeedButton
            v-if="tabItems.length"
            category="rounded"
            variant="pearl"
            type="primary"
            size="small"
            :aria-label="railModeTarget ? `切换到${railModeTarget}` : '模式页签'"
            @click="onRailModeClick"
          >
            <template #icon>
              <svg v-if="!railModeIcon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
              </svg>
              <component :is="railModeIcon" v-else />
            </template>
          </SeedButton>
          <SeedButton category="rounded" variant="plain" size="small" aria-label="新建" @click="emit('create')">
            <template #icon>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </template>
          </SeedButton>
          <SeedButton
            v-for="action in actions"
            :key="action.key"
            category="rounded"
            variant="plain"
            size="small"
            :aria-label="action.label"
            @click="onAction(action.key)"
          >
            <template #icon>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </template>
          </SeedButton>
          <SeedButton
            category="rounded"
            variant="plain"
            size="small"
            aria-label="历史记录浮层"
            @mouseenter="openRailHistory"
            @mouseleave="scheduleRailClose"
            @click="toggleCollapsed"
          >
            <template #icon>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </template>
          </SeedButton>
        </div>

        <span class="senro-sidebar__rail-flex" />

        <div class="senro-sidebar__rail-bottom">
          <slot name="bottom" />
          <SeedButton category="rounded" variant="plain" size="small" aria-label="展开侧栏" @click="toggleCollapsed">
            <template #icon>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </template>
          </SeedButton>
        </div>
      </div>

      <!-- 收起态「历史」悬停浮层：样式对齐展开侧栏（搜索 + 卡片列表）；可移入浮层不消失，Esc / 移出延时关闭 -->
      <div
        v-if="railHistoryOpen"
        class="senro-sidebar__popper"
        @mouseenter="cancelRailClose"
        @mouseleave="scheduleRailClose"
      >
        <div
          class="senro-sidebar__search-row"
          :class="{ 'senro-sidebar__search-row--active': searchActive }"
        >
          <div class="senro-sidebar__history-label">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            <span class="senro-sidebar__history-title">{{ historyLabel }}</span>
          </div>
          <SeedSearch
            v-model="searchKeyword"
            class="senro-sidebar__search"
            size="small"
            :placeholder="searchPlaceholder"
            :aria-label="searchPlaceholder"
          />
        </div>
        <div class="senro-sidebar__popper-list">
          <SeedHistoryRecords
            :items="sortedItems"
            :current="current"
            @select="(item) => { emit('select', item); closeRailHistory() }"
            @pin="(item, pinned) => emit('pin', item, pinned)"
            @rename="(id, title) => emit('rename', id, title)"
            @remove="(item) => emit('remove', item)"
            @batch-remove="(targets) => { emit('batch-remove', targets); closeRailHistory() }"
          />
        </div>
      </div>
    </template>
  </aside>
</template>

<style lang="scss" scoped src="./index.scss"></style>
