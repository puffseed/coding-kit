<!--
  业务说明：coding-ui · 全局【导航菜单】组件（Navigations · 分组手风琴导航菜单）
  - 用途：后台管理 / 个人中心等侧栏菜单（分组标题 + 菜单项 + 激活态）
  - 能力：
    · 分组手风琴：分组标题右侧小图标触发开合；任何时刻至多展开一个分组面板
      （default-collapsed=true 时初始全收起，false 时首个分组默认展开）
    · 收起态（collapsed）：隐藏分组标题与菜单文字，仅呈现 1:1 图标命中盒，
      悬停经 SenroTooltip 右侧气泡显示菜单名
    · 激活态 / 禁用态 / 无障碍（aria-current / aria-expanded）
  - 图标：经 #icon 作用域插槽由业务注入（组件仅提供 1:1 命中方盒，宽度锁定不变形）
  - 全局适用性：不依赖任何业务组件；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroNavMenu :groups="groups" :active="active" :collapsed="rail" @select="onSelect">
    <template #icon="{ item }"><i class="iconfont" :class="item.icon" /></template>
  </SenroNavMenu>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroNavMenu' })

import { computed, onBeforeUnmount, ref, watch } from 'vue'

/** 菜单项 */
export interface SenroNavMenuItem {
  key: string
  label: string
  disabled?: boolean
}
/** 菜单分组（label 缺省 = 未分组区，菜单项恒展开、不参与手风琴） */
export interface SenroNavMenuGroup {
  key: string
  label?: string
  items: SenroNavMenuItem[]
}

const props = withDefaults(
  defineProps<{
    /** 分组菜单数据 */
    groups: SenroNavMenuGroup[]
    /** 当前激活菜单项 key */
    active?: string
    /** 收起态（图标栏）：隐藏分组标题与文字，仅 1:1 图标 + Tooltip */
    collapsed?: boolean
    /** 初始分组是否全部收起（false = 首个分组默认展开） */
    defaultCollapsed?: boolean
    /** 点击分组标题文字是否同样触发开合（false = 仅右侧小图标触发） */
    toggleOnHeaderClick?: boolean
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    groups: () => [],
    active: '',
    collapsed: false,
    defaultCollapsed: false,
    toggleOnHeaderClick: false,
    ariaLabel: '导航菜单',
  },
)

const emit = defineEmits<{
  /** 菜单项点击（disabled 项不派发） */
  select: [item: SenroNavMenuItem]
}>()

/** 当前展开分组 key（null = 全部收起；手风琴：任何时刻至多展开一个分组面板） */
const openGroup = ref<string | null>(null)

// 业务逻辑：激活菜单变化（含直达 URL 进入）或分组数据后到时自动展开其所在分组——
// 命中分组则定位展开；未命中（如后台概览等未分组菜单）则全部收起
watch(
  () => [props.active, props.groups] as const,
  ([active]) => {
    if (!active) return
    const hit = props.groups.find(
      (group) => group.label && group.items.some((item) => item.key === active),
    )
    openGroup.value = hit ? hit.key : null
  },
  { immediate: true },
)

// 分组数据变化时校正展开态（避免悬挂在已不存在的分组上）
watch(
  () => props.groups,
  (groups) => {
    if (openGroup.value && !groups.some((group) => group.key === openGroup.value)) {
      openGroup.value = groups.find((group) => group.label)?.key || null
    }
  },
)

// 初始展开态兜底：激活联动未命中（无 active / 未分组区）且非默认全收起时，
// 首个带标题分组展开——不得覆盖上方 watch 已定位的分组（刷新 / 直链进入场景）
if (
  props.groups.some((group) => group.label) &&
  openGroup.value === null &&
  !props.defaultCollapsed
) {
  openGroup.value = props.groups.find((group) => group.label)?.key ?? null
}

function isGroupOpen(group: SenroNavMenuGroup): boolean {
  return !group.label || openGroup.value === group.key
}

function toggleGroup(group: SenroNavMenuGroup) {
  if (!group.label) return
  openGroup.value = openGroup.value === group.key ? null : group.key
}

function isItemActive(item: SenroNavMenuItem): boolean {
  return !!props.active && item.key === props.active
}

function handleSelect(item: SenroNavMenuItem) {
  if (item.disabled) return
  emit('select', item)
}

/** 收起态下悬停气泡文案 */
function itemTip(item: SenroNavMenuItem): string {
  return props.collapsed ? item.label : ''
}

/* ===== 收起态分组悬浮菜单列表（首字徽标悬停弹出） ===== */

/** 当前悬浮展示的分组（null = 关闭） */
const flyoutGroup = ref<SenroNavMenuGroup | null>(null)
const flyoutStyle = ref<{ left: string; top: string }>({ left: '0px', top: '0px' })
let flyoutCloseTimer = 0

/** 打开悬浮列表：fixed 定位到徽标右侧（垂直贴徽标顶，视口内钳制） */
function openFlyout(group: SenroNavMenuGroup, event: MouseEvent | FocusEvent) {
  window.clearTimeout(flyoutCloseTimer)
  const el = event.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  const top = Math.min(Math.max(rect.top, 8), Math.max(8, window.innerHeight - 8))
  flyoutStyle.value = { left: `${rect.right + 8}px`, top: `${top}px` }
  flyoutGroup.value = group
}

/** 关闭（延迟 140ms：预留徽标 → 悬浮框之间的鼠标移动间隙，悬浮框内 mouseenter 可取消） */
function scheduleFlyoutClose() {
  window.clearTimeout(flyoutCloseTimer)
  flyoutCloseTimer = window.setTimeout(() => {
    flyoutGroup.value = null
  }, 140)
}

function cancelFlyoutClose() {
  window.clearTimeout(flyoutCloseTimer)
}

function closeFlyout() {
  window.clearTimeout(flyoutCloseTimer)
  flyoutGroup.value = null
}

/** 悬浮列表菜单项点击：关闭悬浮框并派发 select */
function handleFlyoutSelect(item: SenroNavMenuItem) {
  if (item.disabled) return
  closeFlyout()
  handleSelect(item)
}

onBeforeUnmount(() => window.clearTimeout(flyoutCloseTimer))

const resolvedAriaLabel = computed(() => props.ariaLabel || '导航菜单')
</script>

<template>
  <nav
    class="senro-nav-menu"
    :class="{ 'senro-nav-menu--collapsed': collapsed }"
    :aria-label="resolvedAriaLabel"
  >
    <div v-for="group in groups" :key="group.key" class="senro-nav-menu__section">
      <!-- 分组标题（收起态整行隐藏；未分组区无标题） -->
      <p v-if="group.label && !collapsed" class="senro-nav-menu__group" role="presentation">
        <span class="senro-nav-menu__group-label">{{ group.label }}</span>
        <span class="senro-nav-menu__group-rule" aria-hidden="true" />
        <button
          type="button"
          class="senro-nav-menu__group-toggle"
          :aria-expanded="isGroupOpen(group)"
          :aria-label="`${isGroupOpen(group) ? '收起' : '展开'}「${group.label}」分组菜单`"
          @click="toggleGroup(group)"
        >
          <svg
            viewBox="0 0 24 24"
            :class="{ 'is-open': isGroupOpen(group) }"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </p>
      <!-- 收起态分组标记：名称前缀首字徽标，悬停 / 聚焦弹出本组菜单列表悬浮框 -->
      <span
        v-else-if="group.label && collapsed"
        class="senro-nav-menu__group-rail"
        role="presentation"
      >
        <button
          type="button"
          class="senro-nav-menu__group-rail-btn"
          :aria-label="group.label"
          :aria-expanded="flyoutGroup?.key === group.key"
          @mouseenter="openFlyout(group, $event)"
          @focus="openFlyout(group, $event)"
          @mouseleave="scheduleFlyoutClose"
          @blur="scheduleFlyoutClose"
          @keydown.esc="closeFlyout"
        >
          {{ group.label.slice(0, 1) }}
        </button>
      </span>

      <template v-if="isGroupOpen(group)">
        <SenroTooltip
          v-for="item in group.items"
          :key="item.key"
          :content="itemTip(item)"
          placement="right"
        >
          <button
            type="button"
            class="senro-nav-menu__item"
            :class="{ 'is-active': isItemActive(item), 'is-disabled': item.disabled }"
            :aria-current="isItemActive(item) ? 'page' : undefined"
            :aria-label="item.label"
            @click="handleSelect(item)"
          >
            <!-- 图标 1:1 命中方盒（16×16 居中，业务图标经作用域插槽注入，宽度锁定不变形） -->
            <span class="senro-nav-menu__item-icon" aria-hidden="true">
              <slot name="icon" :item="item" :active="isItemActive(item)" />
            </span>
            <span class="senro-nav-menu__item-label">{{ item.label }}</span>
          </button>
        </SenroTooltip>
      </template>
    </div>
  </nav>

  <!-- 收起态分组悬浮菜单列表（Teleport 到 body：宿主侧栏 overflow hidden 会裁剪内嵌浮层） -->
  <Teleport to="body">
    <div
      v-if="flyoutGroup"
      class="senro-nav-menu__flyout"
      :style="flyoutStyle"
      role="menu"
      :aria-label="flyoutGroup.label"
      @mouseenter="cancelFlyoutClose"
      @mouseleave="scheduleFlyoutClose"
      @keydown.esc="closeFlyout"
    >
      <p class="senro-nav-menu__flyout-title">
        <span class="senro-nav-menu__flyout-title-label">{{ flyoutGroup.label }}</span>
        <!-- 发丝分隔线 + 圆点：对齐展开态分组标题视觉语言 -->
        <span class="senro-nav-menu__flyout-rule" aria-hidden="true" />
      </p>
      <button
        v-for="item in flyoutGroup.items"
        :key="item.key"
        type="button"
        class="senro-nav-menu__flyout-item"
        :class="{ 'is-active': isItemActive(item), 'is-disabled': item.disabled }"
        role="menuitem"
        :aria-label="item.label"
        @click="handleFlyoutSelect(item)"
      >
        <span class="senro-nav-menu__item-icon" aria-hidden="true">
          <slot name="icon" :item="item" :active="isItemActive(item)" />
        </span>
        <span class="senro-nav-menu__flyout-item-label">{{ item.label }}</span>
      </button>
    </div>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-nav-menu {
  display: flex;
  flex-direction: column;
  gap: var(--size-4);
  width: 100%;
  min-width: 0;
}

.senro-nav-menu__section {
  display: flex;
  flex-direction: column;
  gap: var(--size-4);
}

/* 分组标题：label + 发丝分隔线 + 手风琴小图标（1:1 命中区） */
.senro-nav-menu__group {
  display: flex;
  align-items: center;
  gap: var(--size-4);
  min-width: 0;
  margin: var(--size-8) 0 0;
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

/* 收起态分组标记：名称前缀首字徽标（悬停 / 聚焦弹出本组菜单列表） */
.senro-nav-menu__group-rail {
  display: flex;
  justify-content: center;
  margin: var(--size-8) 0 0;
}

.senro-nav-menu__group-rail-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-24, var(--size-24));
  height: var(--size-24, var(--size-24));
  padding: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: 1;
  cursor: pointer;
  transition: color var(--dur-fast) ease, background-color var(--dur-fast) ease,
    border-color var(--dur-fast) ease;

  &:hover {
    color: var(--primary);
    border-color: color-mix(in srgb, var(--primary) 40%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }
}

/* 收起态分组悬浮菜单列表（Teleport 挂 body，fixed 定位于徽标右侧） */
.senro-nav-menu__flyout {
  position: fixed;
  z-index: 1400;
  min-width: 168px;
  max-height: min(60vh, 420px);
  overflow-y: auto;
  padding: var(--size-8);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  /* 遮罩投影语义色（非主题变量），固定值不随外观联动 */
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.14);
}

/* 悬浮列表标题：对齐展开态分组标题（label + 发丝分隔线 + 圆点） */
.senro-nav-menu__flyout-title {
  display: flex;
  align-items: center;
  gap: var(--size-4);
  margin: 0 0 var(--size-4);
  padding: 0 var(--size-8) var(--size-4);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.senro-nav-menu__flyout-rule {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;

  &::before {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  &::after {
    content: '';
    flex-shrink: 0;
    width: var(--size-4);
    height: var(--size-4);
    border-radius: 50%;
    background: var(--border);
  }
}

.senro-nav-menu__flyout-item {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  width: 100%;
  height: var(--size-32);
  padding: 0 var(--size-8);
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--main-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: left;
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover:not(.is-disabled) {
    background: var(--fill);
    font-weight: 600;
  }

  &.is-active {
    background: var(--primary-bg, var(--fill));
    color: var(--primary);
    font-weight: 600;
  }

  &.is-disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.senro-nav-menu__flyout-item-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.senro-nav-menu__group-label {
  flex-shrink: 0;
  white-space: nowrap;
}

.senro-nav-menu__group-rule {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;

  &::before {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  &::after {
    content: '';
    flex-shrink: 0;
    width: var(--size-4);
    height: var(--size-4);
    border-radius: 50%;
    background: var(--border);
  }
}

.senro-nav-menu__group-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-16);
  height: var(--size-16);
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--secondary-text);
  cursor: pointer;
  transition: color var(--dur-fast) ease, background-color var(--dur-fast) ease;

  svg {
    display: block;
    width: var(--size-12);
    height: var(--size-12);
    transition: transform var(--dur-fast) ease;
  }

  svg.is-open {
    transform: rotate(180deg);
  }

  &:hover {
    color: var(--title);
    background: var(--fill);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: var(--border-1);
  }
}

/* 菜单项：固定高 32px（与收起态 1:1 激活块同高）；文字 12px，悬停加粗 */
.senro-nav-menu__item {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  width: 100%;
  height: var(--size-32);
  padding: 0 var(--size-10);
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--main-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: left;
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover:not(.is-disabled) {
    background: var(--fill);
    font-weight: 600;
  }

  &.is-active {
    background: var(--primary-bg, var(--fill));
    color: var(--primary);
    font-weight: 600;
  }

  &.is-disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

/* 图标 1:1 命中方盒（16×16 居中；iconfont 宽字形 / 自定义 SVG 均锁定比例不变形） */
.senro-nav-menu__item-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-16);
  height: var(--size-16);
  font-size: var(--size-14, var(--fs-14));
  line-height: 1;
  overflow: hidden;
  color: var(--secondary-text);

  :deep(svg) {
    display: block;
    width: var(--size-16);
    height: var(--size-16);
  }
}

.senro-nav-menu__item.is-active .senro-nav-menu__item-icon,
.senro-nav-menu__item:hover:not(.is-disabled) .senro-nav-menu__item-icon {
  color: inherit;
}

.senro-nav-menu__item-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 收起态（图标栏）：分组容器交叉轴居中 + 菜单项锁定 32×32 命中块（1:1 激活块） */
.senro-nav-menu--collapsed .senro-nav-menu__section {
  align-items: center;
}

.senro-nav-menu--collapsed .senro-nav-menu__item {
  width: var(--size-32);
  flex: none;
  align-self: center;
  justify-content: center;
  padding: 0;

  .senro-nav-menu__item-label {
    display: none;
  }
}
</style>
