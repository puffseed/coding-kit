<!--
  业务说明：coding-ui · 布局套件【Sidebar】侧边栏（大模型问答形态，展开 256px / 收起 46px；参考 LocalOrator 工作台侧栏）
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
    <template #bottom><SeedButton category="circle" variant="plain" aria-label="上传历史"><template #icon>…</template></SeedButton></template>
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
import { computed, ref, useSlots, watch } from 'vue'
import SeedSearch from '../../Forms/Search/index.vue'
import SeedTabs from '../../Navigations/Tabs/index.vue'
import SeedHistoryRecords from '../../LargeModel/HistoryRecords/index.vue'
import type { HistoryRecordItem } from '../../LargeModel/HistoryRecords/types'

defineOptions({ name: 'SeedSidebar' })

const props = withDefaults(
  defineProps<{
    /** 历史记录清单（HistoryRecords 数据） */
    items: HistoryRecordItem[]
    /** 当前选中历史记录 id */
    current?: string
    /** 模式页签（可选显示；空数组隐藏页签区） */
    tabs?: string[]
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

const tabItems = computed(() => props.tabs.map((label) => ({ name: label, label })))

/** #tabs 插槽：宿主自定义页签区（如自绘模式切换）；提供后覆盖内置 SeedTabs 渲染 */
const slots = useSlots()
const hasTabsSlot = computed(() => !!slots.tabs)

/* ===== 历史记录搜索：SeedSearch 折叠展开式搜索（芯片 ↔ 胶囊，清空即恢复全量） ===== */
const searchKeyword = ref('')
/** 搜索展开态（聚焦或有关键词）：标题行让位隐藏，避免胶囊与标题重叠 */
const searchExpanded = ref(false)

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
</script>

<template>
  <aside class="senro-sidebar" :class="{ 'senro-sidebar--collapsed': collapsedModel }" aria-label="侧边栏">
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

      <div class="senro-sidebar__history-head">
        <svg v-show="!searchExpanded" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6l4 2" />
        </svg>
        <span v-show="!searchExpanded" class="senro-sidebar__history-title">{{ historyLabel }}</span>
        <span v-show="!searchExpanded" class="senro-sidebar__history-flex" />
        <!-- 折叠展开式搜索（SeedSearch）：折叠主色芯片 ↔ 聚焦展开胶囊（展开时标题让位），可清空 -->
        <SeedSearch
          v-model="searchKeyword"
          class="senro-sidebar__search"
          size="small"
          :placeholder="searchPlaceholder"
          :aria-label="searchPlaceholder"
          @focus="() => (searchExpanded = true)"
          @blur="() => (searchExpanded = searchKeyword.length > 0)"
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
        <button type="button" class="senro-sidebar__icon-btn" aria-label="收起侧栏" @click="toggleCollapsed">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      </div>
    </template>

    <!-- ===== 收起态：46px 纵向图标栏 ===== -->
    <template v-else>
      <div class="senro-sidebar__rail">
        <div class="senro-sidebar__rail-top">
          <svg v-if="tabItems.length" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="senro-sidebar__rail-icon" aria-hidden="true">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M8 21h8" />
            <path d="M12 17v4" />
          </svg>
          <button type="button" class="senro-sidebar__icon-btn" aria-label="新建" @click="emit('create')">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          <button
            v-for="action in actions"
            :key="action.key"
            type="button"
            class="senro-sidebar__icon-btn"
            :aria-label="action.label"
            :title="action.label"
            @click="onAction(action.key)"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </button>
          <button
            type="button"
            class="senro-sidebar__icon-btn"
            aria-label="历史记录浮层"
            @mouseenter="openRailHistory"
            @mouseleave="scheduleRailClose"
            @click="toggleCollapsed"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          </button>
        </div>

        <span class="senro-sidebar__rail-flex" />

        <div class="senro-sidebar__rail-bottom">
          <slot name="bottom" />
          <button type="button" class="senro-sidebar__icon-btn" aria-label="展开侧栏" @click="toggleCollapsed">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <!-- 收起态「历史」悬停浮层：样式对齐展开侧栏（搜索 + 卡片列表）；可移入浮层不消失，Esc / 移出延时关闭 -->
      <div
        v-if="railHistoryOpen"
        class="senro-sidebar__popper"
        @mouseenter="cancelRailClose"
        @mouseleave="scheduleRailClose"
      >
        <div class="senro-sidebar__popper-head">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span class="senro-sidebar__history-title">{{ historyLabel }}</span>
          <span class="senro-sidebar__history-flex" />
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
