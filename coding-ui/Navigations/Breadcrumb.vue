<!--
  业务说明：coding-ui · 【Breadcrumb 面包屑】
  - 类型：基础 · 带图标 · 带下拉菜单 · 自定义分隔符（/ 或 > 等）
  - items：层级列表；末项为当前页（不可点，主色文案）；前序可链接 / 下拉
  - icon：item.icon 为 Vue 组件，或 #icon 作用域插槽
  - dropdown：项右侧小三角展开菜单；@dropdown-select 回传
  - separator：分隔符字符，默认 '/'
  - divided：前置竖线（页头 Logo 后场景）
  - 兼容：仍支持 module / current 简写（内部转 items）

  ========== 使用示例 ==========
  <Breadcrumb :items="[
    { label: '首页', href: '/' },
    { label: '其他层级标题', href: '/other' },
    { label: '当前页标题' },
  ]" />
  <Breadcrumb separator=">" :items="items" />
  <Breadcrumb :items="itemsWithIcon" />
  <Breadcrumb :items="itemsWithDropdown" @dropdown-select="onPick" />
-->
<script setup lang="ts">
defineOptions({ name: 'Breadcrumb' })

import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  type Component,
  type CSSProperties,
} from 'vue'

/** 下拉菜单项 */
export interface BreadcrumbDropdownOption {
  /** 唯一键 */
  key: string
  /** 展示文案 */
  label: string
  /** 禁用 */
  disabled?: boolean
  /** 可选跳转 */
  href?: string
}

/** 面包屑项 */
export interface BreadcrumbItem {
  /** 唯一键（缺省用下标） */
  key?: string
  /** 文案（可空：仅图标） */
  label?: string
  /** 链接；末项忽略 */
  href?: string
  /** 前置图标组件 */
  icon?: Component
  /** 下拉菜单（有值时展示小三角） */
  dropdown?: BreadcrumbDropdownOption[]
  /** 禁用点击 */
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    /** 层级列表（优先） */
    items?: BreadcrumbItem[]
    /** 分隔符，默认 '/'；可设 '>' 等 */
    separator?: string
    /** 前置竖线（页头品牌名后） */
    divided?: boolean
    /** 兼容简写：模块名 */
    module?: string
    /** 兼容简写：当前页 */
    current?: string
  }>(),
  {
    items: () => [],
    separator: '/',
    divided: false,
    module: undefined,
    current: undefined,
  },
)

const emit = defineEmits<{
  /** 点击可导航项（非末项、非下拉） */
  click: [item: BreadcrumbItem, index: number]
  /** 下拉项选中 */
  'dropdown-select': [option: BreadcrumbDropdownOption, item: BreadcrumbItem, index: number]
}>()

/** 归一化列表：items 优先；否则 module/current 简写 */
const resolvedItems = computed<BreadcrumbItem[]>(() => {
  if (props.items.length) return props.items
  const list: BreadcrumbItem[] = []
  if (props.module) list.push({ label: props.module })
  if (props.current) list.push({ label: props.current })
  return list
})

function itemKey(item: BreadcrumbItem, index: number): string {
  return item.key ?? `bc-${index}`
}

function isLast(index: number): boolean {
  return index === resolvedItems.value.length - 1
}

function canNavigate(item: BreadcrumbItem, index: number): boolean {
  if (isLast(index) || item.disabled) return false
  return Boolean(item.href) || !item.dropdown?.length
}

function onItemClick(item: BreadcrumbItem, index: number, event: MouseEvent) {
  if (isLast(index) || item.disabled) {
    event.preventDefault()
    return
  }
  if (item.dropdown?.length) return
  emit('click', item, index)
}

/* ===== 下拉浮层 ===== */

const openKey = ref<string | null>(null)
const triggerRefs = new Map<string, HTMLElement>()
const menuRef = ref<HTMLElement | null>(null)
const menuStyle = ref<CSSProperties>({})

function setTriggerRef(key: string, el: unknown) {
  if (el instanceof HTMLElement) triggerRefs.set(key, el)
  else triggerRefs.delete(key)
}

function placeMenu(key: string) {
  const trigger = triggerRefs.get(key)
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  const width = Math.max(rect.width, 120)
  let left = rect.left
  if (left + width > window.innerWidth - 8) left = window.innerWidth - 8 - width
  if (left < 8) left = 8
  menuStyle.value = {
    position: 'fixed',
    top: `${Math.round(rect.bottom + 4)}px`,
    left: `${Math.round(left)}px`,
    minWidth: `${Math.round(width)}px`,
    zIndex: 1700,
  }
}

function toggleDropdown(key: string, item: BreadcrumbItem, index: number) {
  if (item.disabled || isLast(index) || !item.dropdown?.length) return
  if (openKey.value === key) {
    openKey.value = null
    return
  }
  openKey.value = key
  void nextTick(() => placeMenu(key))
}

function closeDropdown() {
  openKey.value = null
}

function onDropdownPick(
  option: BreadcrumbDropdownOption,
  item: BreadcrumbItem,
  index: number,
) {
  if (option.disabled) return
  emit('dropdown-select', option, item, index)
  closeDropdown()
}

function onDocPointerDown(event: PointerEvent) {
  if (!openKey.value) return
  const target = event.target as Node | null
  const trigger = triggerRefs.get(openKey.value)
  if (trigger?.contains(target)) return
  if (menuRef.value?.contains(target)) return
  closeDropdown()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeDropdown()
}

function onWinResize() {
  if (openKey.value) placeMenu(openKey.value)
}

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', onDocPointerDown, true)
  document.addEventListener('keydown', onDocKeydown)
  window.addEventListener('resize', onWinResize)
}

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  document.removeEventListener('keydown', onDocKeydown)
  window.removeEventListener('resize', onWinResize)
})

const openItem = computed(() => {
  if (!openKey.value) return null
  const index = resolvedItems.value.findIndex((item, i) => itemKey(item, i) === openKey.value)
  if (index < 0) return null
  return { item: resolvedItems.value[index], index }
})
</script>

<template>
  <nav
    class="senro-breadcrumb"
    :class="{ 'senro-breadcrumb--divided': divided }"
    aria-label="面包屑"
  >
    <ol class="senro-breadcrumb__list">
      <li
        v-for="(item, index) in resolvedItems"
        :key="itemKey(item, index)"
        class="senro-breadcrumb__li"
      >
        <span
          v-if="index > 0"
          class="senro-breadcrumb__separator"
          aria-hidden="true"
        >{{ separator }}</span>

        <!-- 末项：当前页 -->
        <span
          v-if="isLast(index)"
          class="senro-breadcrumb__item senro-breadcrumb__item--current"
          aria-current="page"
        >
          <span v-if="item.icon || $slots.icon" class="senro-breadcrumb__icon" aria-hidden="true">
            <slot name="icon" :item="item" :index="index">
              <component :is="item.icon" v-if="item.icon" />
            </slot>
          </span>
          <span v-if="item.label" class="senro-breadcrumb__label">{{ item.label }}</span>
        </span>

        <!-- 带下拉 -->
        <span
          v-else-if="item.dropdown?.length"
          :ref="(el) => setTriggerRef(itemKey(item, index), el)"
          class="senro-breadcrumb__item senro-breadcrumb__item--dropdown"
          :class="{ 'senro-breadcrumb__item--open': openKey === itemKey(item, index) }"
        >
          <a
            v-if="item.href"
            class="senro-breadcrumb__link"
            :href="item.href"
            :aria-disabled="item.disabled || undefined"
            @click="onItemClick(item, index, $event)"
          >
            <span v-if="item.icon || $slots.icon" class="senro-breadcrumb__icon" aria-hidden="true">
              <slot name="icon" :item="item" :index="index">
                <component :is="item.icon" v-if="item.icon" />
              </slot>
            </span>
            <span v-if="item.label" class="senro-breadcrumb__label">{{ item.label }}</span>
          </a>
          <span
            v-else
            class="senro-breadcrumb__link"
            :class="{ 'senro-breadcrumb__link--disabled': item.disabled }"
          >
            <span v-if="item.icon || $slots.icon" class="senro-breadcrumb__icon" aria-hidden="true">
              <slot name="icon" :item="item" :index="index">
                <component :is="item.icon" v-if="item.icon" />
              </slot>
            </span>
            <span v-if="item.label" class="senro-breadcrumb__label">{{ item.label }}</span>
          </span>
          <button
            type="button"
            class="senro-breadcrumb__caret"
            :disabled="item.disabled"
            :aria-expanded="openKey === itemKey(item, index)"
            aria-label="展开下级"
            @click.stop="toggleDropdown(itemKey(item, index), item, index)"
          >
            <svg viewBox="0 0 12 12" width="10" height="10" fill="none" aria-hidden="true">
              <path
                d="m3 4.5 3 3 3-3"
                stroke="currentColor"
                stroke-width="1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </span>

        <!-- 普通可导航 / 纯文案 -->
        <a
          v-else-if="item.href && canNavigate(item, index)"
          class="senro-breadcrumb__item senro-breadcrumb__link"
          :href="item.href"
          @click="onItemClick(item, index, $event)"
        >
          <span v-if="item.icon || $slots.icon" class="senro-breadcrumb__icon" aria-hidden="true">
            <slot name="icon" :item="item" :index="index">
              <component :is="item.icon" v-if="item.icon" />
            </slot>
          </span>
          <span v-if="item.label" class="senro-breadcrumb__label">{{ item.label }}</span>
        </a>
        <button
          v-else-if="canNavigate(item, index)"
          type="button"
          class="senro-breadcrumb__item senro-breadcrumb__link"
          :disabled="item.disabled"
          @click="emit('click', item, index)"
        >
          <span v-if="item.icon || $slots.icon" class="senro-breadcrumb__icon" aria-hidden="true">
            <slot name="icon" :item="item" :index="index">
              <component :is="item.icon" v-if="item.icon" />
            </slot>
          </span>
          <span v-if="item.label" class="senro-breadcrumb__label">{{ item.label }}</span>
        </button>
        <span
          v-else
          class="senro-breadcrumb__item senro-breadcrumb__link senro-breadcrumb__link--plain"
        >
          <span v-if="item.icon || $slots.icon" class="senro-breadcrumb__icon" aria-hidden="true">
            <slot name="icon" :item="item" :index="index">
              <component :is="item.icon" v-if="item.icon" />
            </slot>
          </span>
          <span v-if="item.label" class="senro-breadcrumb__label">{{ item.label }}</span>
        </span>
      </li>
    </ol>

    <slot />

    <Teleport to="body">
      <ul
        v-if="openKey && openItem"
        ref="menuRef"
        class="senro-breadcrumb__menu"
        :style="menuStyle"
        role="menu"
      >
        <li
          v-for="opt in openItem.item.dropdown"
          :key="opt.key"
          role="none"
        >
          <a
            v-if="opt.href && !opt.disabled"
            class="senro-breadcrumb__menu-item"
            role="menuitem"
            :href="opt.href"
            @click.prevent="onDropdownPick(opt, openItem.item, openItem.index)"
          >
            {{ opt.label }}
          </a>
          <button
            v-else
            type="button"
            class="senro-breadcrumb__menu-item"
            role="menuitem"
            :disabled="opt.disabled"
            @click="onDropdownPick(opt, openItem.item, openItem.index)"
          >
            {{ opt.label }}
          </button>
        </li>
      </ul>
    </Teleport>
  </nav>
</template>

<style lang="scss" scoped>
.senro-breadcrumb {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: 100%;
  color: var(--secondary-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);

  &--divided {
    padding-left: var(--size-12);
    border-left: var(--border-1) solid var(--separator);
  }
}

.senro-breadcrumb__list {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  min-width: 0;
}

.senro-breadcrumb__li {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.senro-breadcrumb__separator {
  margin: 0 var(--size-8);
  color: var(--secondary-text);
  opacity: 0.7;
  user-select: none;
}

.senro-breadcrumb__item {
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  min-width: 0;
}

.senro-breadcrumb__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-14);
  height: var(--size-14);
  color: inherit;

  :deep(svg) {
    width: var(--size-14);
    height: var(--size-14);
  }
}

.senro-breadcrumb__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.senro-breadcrumb__link {
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  margin: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--secondary-text);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  transition: color var(--dur-fast) ease;

  &:hover:not(:disabled):not(.senro-breadcrumb__link--disabled) {
    color: var(--primary);
  }

  &:disabled,
  &--disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  &--plain {
    cursor: default;
  }
}

.senro-breadcrumb__item--current {
  color: var(--main-text);
  cursor: default;
}

.senro-breadcrumb__item--dropdown {
  gap: var(--size-2);
}

.senro-breadcrumb__caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-16);
  height: var(--size-16);
  margin: 0;
  padding: 0;
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: inherit;
  cursor: pointer;
  transition: color var(--dur-fast) ease, background var(--dur-fast) ease;

  &:hover:not(:disabled) {
    color: var(--primary);
    background: var(--fill);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.senro-breadcrumb__item--open .senro-breadcrumb__caret {
  color: var(--primary);
}
</style>

<style lang="scss">
/* Teleport 菜单挂 body */
.senro-breadcrumb__menu {
  margin: 0;
  padding: var(--size-4);
  list-style: none;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-raised, var(--surface));
  box-shadow: var(--shadow-md);
}

.senro-breadcrumb__menu-item {
  display: block;
  width: 100%;
  box-sizing: border-box;
  height: var(--size-30);
  margin: 0;
  padding: 0 var(--size-10);
  border: none;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--main-text);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background var(--dur-fast) ease;

  &:hover:not(:disabled) {
    background: var(--fill);
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}
</style>
