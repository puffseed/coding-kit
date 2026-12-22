<!--
  业务说明：coding-ui · LargeModel【HistoryRecords】历史记录卡片
  - 卡片列表：标题（省略号截断 + 置顶图钉角标）+ 时间行；current 命中项高亮描边；「···」圆钮悬停卡片浮现
  - 「···」菜单（悬停圆钮弹出，移入菜单保持、移出关闭；Teleport fixed 防滚动裁剪；贴边翻转；Esc / 点击外部兜底关闭）：置顶 / 重命名 / 删除（菜单内二次确认）/ 批量操作
  - 批量操作（组件内置）：菜单进入批量态 → 卡片复选（点卡片勾选）+ 内置操作条（全选 / 已选计数 / 取消 / 删除选中二次确认）；确认后 @batch-remove 派发选中项，Esc 逐级退出
  - 重命名：卡片就地输入框铺满卡面（Enter / 失焦确认，Esc 取消），@rename 抛 id + 新标题
  - 业务接管：@select / @pin / @remove / @batch 均只派发语义事件，删除确认、批量面板等由宿主承担
  - 图标内联 SVG，不依赖宿主图标体系；样式走站点 Token

  ========== 使用示例 ==========
  <SeedHistoryRecords :items="items" :current="currentId" @select="onSelect" />
  <SeedHistoryRecords :items="items" current="a1" @rename="onRename" @remove="onRemove" @batch="enterBatch" />
-->
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import SeedButton from '../../Basics/Button/index.vue'
import SeedCheckbox from '../../Forms/Checkbox/index.vue'
import type { HistoryRecordItem } from './types'

defineOptions({ name: 'SeedHistoryRecords' })

const props = withDefaults(
  defineProps<{
    /** 历史记录清单 */
    items: HistoryRecordItem[]
    /** 当前选中项 id（高亮描边 + 常显「···」圆钮） */
    current?: string
  }>(),
  {
    current: '',
  },
)

/** select 选中 · pin 置顶 · rename 重命名 · remove 单条删除（菜单内二次确认） · batch-remove 批量删除确认（确认后派发选中项） */
const emit = defineEmits(['select', 'pin', 'rename', 'remove', 'batch-remove'])

/* ===== 批量操作（组件内置：菜单进入批量态 → 卡片复选 + 内置操作条） ===== */
const batchMode = ref(false)
const selectedIds = ref<string[]>([])
const batchConfirm = ref(false)

const selectedItems = computed(() => props.items.filter((item) => selectedIds.value.includes(item.id)))

const allSelected = computed(
  () => props.items.length > 0 && selectedIds.value.length === props.items.length,
)

/* 批量态下清单变化（宿主搜索过滤 / 删除）时剪除已不在清单内的勾选项，避免误删被隐藏的记录 */
watch(
  () => props.items,
  (list) => {
    if (!batchMode.value) return
    const ids = new Set(list.map((item) => item.id))
    if (selectedIds.value.some((id) => !ids.has(id))) {
      selectedIds.value = selectedIds.value.filter((id) => ids.has(id))
    }
  },
)

function enterBatch() {
  closeMenu()
  batchMode.value = true
  selectedIds.value = []
  batchConfirm.value = false
}

function exitBatch() {
  batchMode.value = false
  selectedIds.value = []
  batchConfirm.value = false
}

function isBatchSelected(item: HistoryRecordItem): boolean {
  return selectedIds.value.includes(item.id)
}

function toggleBatchSelected(item: HistoryRecordItem) {
  selectedIds.value = isBatchSelected(item)
    ? selectedIds.value.filter((id) => id !== item.id)
    : [...selectedIds.value, item.id]
}

function toggleSelectAll() {
  selectedIds.value = allSelected.value ? [] : props.items.map((item) => item.id)
}

function handleBatchRemoveConfirm() {
  const targets = selectedItems.value
  batchConfirm.value = false
  exitBatch()
  if (!targets.length) return
  emit('batch-remove', targets)
}

/* ===== 「···」菜单（悬停圆钮弹出；Teleport fixed 定位，贴边翻转；移出圆钮与菜单后关闭，Esc / 点击外部兜底） ===== */
const menuState = ref<{ item: HistoryRecordItem; x: number; y: number } | null>(null)
const MENU_WIDTH = 128
const MENU_HEIGHT = 168
/** 移出圆钮 / 菜单后的延迟关闭（ms）：留出移入菜单的间隙 */
const MENU_LEAVE_DELAY_MS = 160
let menuCloseTimer: ReturnType<typeof setTimeout> | null = null

function positionMenu(item: HistoryRecordItem, anchor: HTMLElement) {
  const rect = anchor.getBoundingClientRect()
  let x = rect.right + 6
  if (x + MENU_WIDTH > window.innerWidth - 8) x = rect.left - MENU_WIDTH - 6
  let y = rect.top - 6
  if (y + MENU_HEIGHT > window.innerHeight - 8) y = window.innerHeight - MENU_HEIGHT - 8
  return { item, x, y }
}

function cancelMenuClose() {
  if (menuCloseTimer) {
    clearTimeout(menuCloseTimer)
    menuCloseTimer = null
  }
}

function openMenu(item: HistoryRecordItem, event: MouseEvent) {
  cancelMenuClose()
  const anchor = (event.currentTarget as HTMLElement | null)?.closest('button') as HTMLElement | null
  if (!anchor) return
  menuState.value = positionMenu(item, anchor)
}

/** 悬停圆钮弹出菜单 */
function onMoreEnter(item: HistoryRecordItem, event: MouseEvent) {
  openMenu(item, event)
}

/** 移出圆钮：延迟关闭（期间移入菜单则取消） */
function onMoreLeave() {
  cancelMenuClose()
  menuCloseTimer = setTimeout(() => {
    menuState.value = null
    menuCloseTimer = null
  }, MENU_LEAVE_DELAY_MS)
}

/** 移入菜单：取消延迟关闭 */
function onMenuEnter() {
  cancelMenuClose()
}

/** 移出菜单：延迟关闭 */
function onMenuLeave() {
  onMoreLeave()
}

function closeMenu() {
  cancelMenuClose()
  menuState.value = null
  confirmState.value = null
}

function onDocMousedown(event: MouseEvent) {
  if (!menuState.value) return
  const target = event.target as HTMLElement | null
  if (target?.closest('.senro-history-menu') || target?.closest('[data-history-more]')) return
  closeMenu()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  if (renameState.value) cancelRename()
  else if (batchConfirm.value) batchConfirm.value = false
  else if (batchMode.value) exitBatch()
  else closeMenu()
}

document.addEventListener('mousedown', onDocMousedown)
document.addEventListener('keydown', onDocKeydown)
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocMousedown)
  document.removeEventListener('keydown', onDocKeydown)
  cancelMenuClose()
})

function handlePin() {
  const target = menuState.value?.item
  if (!target) return
  emit('pin', target, !target.pinned)
  closeMenu()
}
const confirmState = ref<{ id: string; title: string } | null>(null)

function handleRemove() {
  const target = menuState.value?.item
  if (!target) return
  confirmState.value = { id: target.id, title: target.title || '--' }
}

function handleRemoveConfirm() {
  const target = menuState.value?.item
  confirmState.value = null
  if (!target) return
  emit('remove', target)
  closeMenu()
}

function handleRemoveCancel() {
  confirmState.value = null
  closeMenu()
}

function handleBatch() {
  enterBatch()
}

/* ===== 重命名（就地输入框；Enter / 失焦确认，Esc 取消） ===== */
const renameState = ref<{ id: string; value: string } | null>(null)
const renameInputRef = ref<HTMLInputElement | null>(null)

/** v-for 内模板 ref 会收集为数组，改用函数 ref 捕获唯一的重命名输入框 */
function setRenameInput(el: unknown) {
  renameInputRef.value = (el as HTMLInputElement | null) ?? null
}

function startRename() {
  const target = menuState.value?.item
  if (!target) return
  closeMenu()
  renameState.value = { id: target.id, value: target.title }
  void nextTick(() => {
    renameInputRef.value?.focus()
    renameInputRef.value?.select()
  })
}

function confirmRename() {
  if (!renameState.value) return
  const { id, value } = renameState.value
  const title = value.trim()
  renameState.value = null
  if (!title) return
  emit('rename', id, title)
}

function cancelRename() {
  renameState.value = null
}

function handleSelect(item: HistoryRecordItem) {
  if (batchMode.value) {
    toggleBatchSelected(item)
    return
  }
  if (renameState.value?.id === item.id) return
  emit('select', item)
}
</script>

<template>
  <div class="senro-history" role="list" aria-label="历史记录">
    <slot v-if="!items.length" name="empty">
      <p class="senro-history__empty">暂无历史记录</p>
    </slot>

    <template v-else>
      <article
        v-for="item in items"
        :key="item.id"
      class="senro-history__card"
      role="listitem"
      :class="{
        'senro-history__card--active': item.id === current,
        'senro-history__card--menu-open': menuState?.item.id === item.id,
        'senro-history__card--renaming': renameState?.id === item.id,
        'senro-history__card--checked': batchMode && isBatchSelected(item),
      }"
    >
      <!-- 重命名态：输入框铺满卡片（Enter / 失焦确认，Esc 取消） -->
      <input
        v-if="renameState?.id === item.id"
        :ref="setRenameInput"
        v-model="renameState.value"
        class="senro-history__rename"
        type="text"
        :maxlength="60"
        aria-label="重命名"
        @click.stop
        @keydown.enter.prevent="confirmRename"
        @keydown.esc.prevent="cancelRename"
        @blur="confirmRename"
      />

      <template v-else>
        <!-- 批量操作态：Checkbox 多选框（点卡片即切换勾选） -->
        <SeedCheckbox
          v-if="batchMode"
          class="senro-history__check"
          :model-value="isBatchSelected(item)"
          :aria-label="`选择：${item.title || '--'}`"
          @update:model-value="toggleBatchSelected(item)"
          @click.stop
        />

        <button
          type="button"
          class="senro-history__main"
          @click="handleSelect(item)"
        >
          <span class="senro-history__title">
            <svg
              v-if="item.pinned"
              class="senro-history__pin"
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
              <path d="M12 17v5" />
              <path d="M9 10.8V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6.8a3 3 0 0 0 .6 1.8l1.4 2H7l1.4-2a3 3 0 0 0 .6-1.8Z" />
            </svg>
            {{ item.title || '--' }}
          </span>
          <span v-if="item.time" class="senro-history__time">{{ item.time }}</span>
        </button>

        <!-- 「···」圆钮：仅悬停卡片浮现（批量态隐藏）；悬停弹出菜单 -->
        <button
          v-if="!batchMode"
          type="button"
          class="senro-history__more"
          :class="{ 'senro-history__more--visible': menuState?.item.id === item.id }"
          data-history-more
          :aria-label="`更多操作：${item.title || '--'}`"
          :aria-expanded="menuState?.item.id === item.id"
          @mouseenter="onMoreEnter(item, $event)"
          @mouseleave="onMoreLeave"
          @click.stop="menuState?.item.id === item.id ? closeMenu() : openMenu(item, $event)"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
      </template>
    </article>
    </template>

    <!-- 批量操作态：内置操作条（全选 / 已选计数 · 取消 · 删除选中——小图标按钮） -->
    <div v-if="batchMode" class="senro-history__batch-bar">
      <template v-if="!batchConfirm">
        <SeedButton
          category="circle"
          size="small"
          variant="plain"
          :aria-label="allSelected ? '全不选' : '全选'"
          @click="toggleSelectAll"
        >
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m3 7 2 2 4-4" />
              <path d="m3 17 2 2 4-4" />
              <path d="M13 6h8" />
              <path d="M13 12h8" />
              <path d="M13 18h8" />
            </svg>
          </template>
        </SeedButton>
        <span class="senro-history__batch-count">已选 {{ selectedIds.length }} 项</span>
        <span class="senro-history__batch-flex" />
        <SeedButton category="circle" size="small" variant="plain" aria-label="取消批量" @click="exitBatch">
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </template>
        </SeedButton>
        <SeedButton
          category="circle"
          size="small"
          type="danger"
          variant="plain"
          aria-label="删除选中"
          :disabled="!selectedIds.length"
          @click="batchConfirm = true"
        >
          <template #icon>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </template>
        </SeedButton>
      </template>

      <template v-else>
        <span class="senro-history__batch-count">确认删除已选 {{ selectedIds.length }} 项？</span>
        <span class="senro-history__batch-flex" />
        <SeedButton size="small" variant="plain" @click="batchConfirm = false">取消</SeedButton>
        <SeedButton size="small" type="danger" variant="pearl" @click="handleBatchRemoveConfirm">确认删除</SeedButton>
      </template>
    </div>

    <!-- 「···」操作菜单（Teleport fixed 防滚动裁剪；贴边翻转） -->
    <Teleport to="body">
      <div
        v-if="menuState"
        class="senro-history-menu"
        role="menu"
        @mouseenter="onMenuEnter"
        @mouseleave="onMenuLeave"
        :style="{ left: `${menuState.x}px`, top: `${menuState.y}px` }"
      >
        <!-- 删除二次确认面板（菜单内切换；确认才派发 @remove） -->
        <div v-if="confirmState" class="senro-history-menu__confirm">
          <p class="senro-history-menu__confirm-text">
            确认删除「{{ confirmState.title }}」？
          </p>
          <div class="senro-history-menu__confirm-actions">
            <button type="button" class="senro-history-menu__btn" @click.stop="handleRemoveCancel">取消</button>
            <button type="button" class="senro-history-menu__btn senro-history-menu__btn--danger" @click.stop="handleRemoveConfirm">删除</button>
          </div>
        </div>

        <template v-else>
          <button type="button" class="senro-history-menu__item" role="menuitem" @click.stop="handlePin">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 17v5" />
              <path d="M9 10.8V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6.8a3 3 0 0 0 .6 1.8l1.4 2H7l1.4-2a3 3 0 0 0 .6-1.8Z" />
            </svg>
            {{ menuState.item.pinned ? '取消置顶' : '置顶' }}
          </button>
          <button type="button" class="senro-history-menu__item" role="menuitem" @click.stop="startRename">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            </svg>
            重命名
          </button>
          <button type="button" class="senro-history-menu__item senro-history-menu__item--danger" role="menuitem" @click.stop="handleRemove">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            删除
          </button>
          <button type="button" class="senro-history-menu__item" role="menuitem" @click.stop="handleBatch">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h4" />
              <path d="M3 12h4" />
              <path d="M3 18h4" />
              <path d="m13 5 3 3 5-6" />
              <path d="m13 17 3 3 5-6" />
            </svg>
            批量操作
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
