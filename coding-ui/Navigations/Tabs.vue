<!--
  业务说明：coding-ui · 【Tabs 标签 / 分段 / 芯片】统一切换组件
  - 形态 variant：
    · tabs（默认）：浅灰轨道 + 白色滑块跟手（原 Tabs / Segmented）
    · segmented：主题色 Pearl 滑块跟手（原 Category segmented）
    · chip：独立药丸芯片（原 Category chip）
  - 能力：禁用项 · 尺寸三档 · 图标 / 计数 / 色点 / 副文案 / 圆点标记 · toggleable · 整组禁用
  - 面板：variant=tabs 可用默认插槽或 #panel；分段 / 芯片通常只做切换条
  - 约定：v-model 绑定当前 name；items[].name 为主键（兼容 value 别名）

  ========== 使用示例 ==========
  <Tabs v-model="tab" :items="[{ name: 'a', label: '资料' }, { name: 'b', label: '设置' }]">
    <template #panel="{ item }">{{ item.label }} 内容</template>
  </Tabs>
  <Tabs v-model="mode" variant="segmented" size="small" :items="modes" aria-label="模式" />
  <Tabs v-model="cat" variant="chip" toggleable :items="chips" />
-->
<script setup lang="ts">
defineOptions({ name: 'Tabs' })

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Component,
} from 'vue'

/** 切换项 */
export interface TabItem {
  /** 唯一名（推荐） */
  name?: string
  /** name 别名（兼容原 Category / Segmented 的 value） */
  value?: string
  /** 展示文案 */
  label: string
  /** 禁用 */
  disabled?: boolean
  /** 前置图标 */
  icon?: Component
  /** 条目计数 */
  count?: number
  /** 代表色圆点（chip / segmented） */
  swatch?: string
  /** 主文案右侧小圆点标记（tabs） */
  dot?: boolean
  /** 副文案（tabs，如百分比 / 说明） */
  sub?: string
}

/** 形态 */
export type TabsVariant = 'tabs' | 'segmented' | 'chip'
/** 尺寸 */
export type TabsSize = 'large' | 'default' | 'small'

/** @deprecated 请改用 TabItem */
export type CategoryOption = TabItem
/** @deprecated 请改用 TabsVariant */
export type CategoryVariant = TabsVariant
/** @deprecated 请改用 TabsSize */
export type CategorySize = TabsSize

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 选项列表 */
    items?: TabItem[]
    /**
     * 形态
     * - tabs：白色滑块（默认，吸收原 Segmented）
     * - segmented：主题色 Pearl 滑块（原 Category segmented）
     * - chip：独立芯片（原 Category chip）
     */
    variant?: TabsVariant
    /** 尺寸 */
    size?: TabsSize
    /** 再次点击已选中项时回退为空串（chip / segmented 常用） */
    toggleable?: boolean
    /** 无障碍分组标签 */
    ariaLabel?: string
    /** 整组禁用 */
    disabled?: boolean
  }>(),
  {
    items: () => [],
    variant: 'tabs',
    size: 'default',
    toggleable: false,
    ariaLabel: '标签切换',
    disabled: false,
  },
)

const emit = defineEmits<{
  change: [name: string]
}>()

/** 解析选项主键 */
function itemKey(item: TabItem): string {
  return String(item.name || item.value || '')
}

const rootRef = ref<HTMLElement | null>(null)
const itemRefs = ref<HTMLElement[]>([])
const indicatorStyle = ref<Record<string, string>>({})
const gliderStyle = ref<{ transform: string; width: string; opacity: number }>({
  transform: 'translateX(0)',
  width: '0px',
  opacity: 0,
})
const gliderInstant = ref(true)

const isChip = computed(() => props.variant === 'chip')
const isSegmented = computed(() => props.variant === 'segmented')
const isTabs = computed(() => props.variant === 'tabs')
const needsSlider = computed(() => isTabs.value || isSegmented.value)

const current = computed(() => {
  const list = props.items
  const key = model.value
  if (key && list.some((i) => itemKey(i) === key && !i.disabled)) return key
  if (props.toggleable && !key) return ''
  const first = list.find((i) => !i.disabled)
  return first ? itemKey(first) : ''
})

const activeItem = computed(() => props.items.find((i) => itemKey(i) === current.value))

function select(item: TabItem) {
  if (props.disabled || item.disabled) return
  const key = itemKey(item)
  const next = props.toggleable && model.value === key ? '' : key
  if (next === model.value) return
  model.value = next
  emit('change', next)
}

function updateTabsIndicator() {
  if (!isTabs.value) return
  const root = rootRef.value
  if (!root) return
  const active = root.querySelector<HTMLElement>('.senro-tabs__tab.is-active')
  if (!active) {
    indicatorStyle.value = { opacity: '0' }
    return
  }
  indicatorStyle.value = {
    width: `${active.offsetWidth}px`,
    transform: `translateX(${active.offsetLeft}px)`,
    opacity: '1',
  }
}

function syncGlider() {
  if (!isSegmented.value) return
  const index = props.items.findIndex((o) => itemKey(o) === model.value)
  const el = itemRefs.value[index]
  if (!el) {
    gliderStyle.value = { ...gliderStyle.value, opacity: 0 }
    return
  }
  gliderStyle.value = {
    transform: `translateX(${el.offsetLeft}px)`,
    width: `${el.offsetWidth}px`,
    opacity: 1,
  }
}

function syncGliderInstant() {
  gliderInstant.value = true
  syncGlider()
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      gliderInstant.value = false
    })
  })
}

function syncSlider() {
  if (isTabs.value) updateTabsIndicator()
  else if (isSegmented.value) syncGlider()
}

watch(current, async () => {
  await nextTick()
  syncSlider()
})

watch(
  () => props.items,
  async () => {
    if (model.value && !props.items.some((i) => itemKey(i) === model.value)) {
      if (props.toggleable) model.value = ''
      else {
        const first = props.items.find((i) => !i.disabled)
        if (first) model.value = itemKey(first)
      }
    }
    await nextTick()
    if (isSegmented.value) syncGliderInstant()
    else syncSlider()
  },
  { deep: true },
)

watch(
  () => props.variant,
  async () => {
    await nextTick()
    if (isSegmented.value) syncGliderInstant()
    else syncSlider()
  },
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (!model.value && current.value) model.value = current.value
  if (isSegmented.value) {
    nextTick(syncGliderInstant)
    document.fonts?.ready.then(syncGliderInstant)
  } else {
    updateTabsIndicator()
  }
  window.addEventListener('resize', syncSlider)
  if (rootRef.value && 'ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => {
      if (isSegmented.value) syncGliderInstant()
      else syncSlider()
    })
    resizeObserver.observe(rootRef.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncSlider)
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div
    class="senro-tabs"
    :class="[
      `senro-tabs--${variant}`,
      `senro-tabs--${size}`,
      { 'is-disabled': disabled },
    ]"
  >
    <div
      ref="rootRef"
      class="senro-tabs__nav"
      :role="isChip ? 'group' : isTabs ? 'tablist' : 'radiogroup'"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
    >
      <!-- tabs：白色滑块 -->
      <div
        v-if="isTabs"
        class="senro-tabs__indicator"
        :style="indicatorStyle"
        aria-hidden="true"
      />
      <!-- segmented：主题色 Pearl 滑块 -->
      <span
        v-if="isSegmented"
        class="senro-tabs__glider"
        :class="{ 'senro-tabs__glider--instant': gliderInstant }"
        :style="gliderStyle"
        aria-hidden="true"
      />

      <button
        v-for="(item, index) in items"
        :key="itemKey(item) || index"
        :ref="(el) => { if (el && needsSlider) itemRefs[index] = el as HTMLElement }"
        type="button"
        class="senro-tabs__tab"
        :class="{
          'is-active': itemKey(item) === current,
          'is-disabled': item.disabled,
        }"
        :role="isChip ? undefined : isTabs ? 'tab' : 'radio'"
        :aria-selected="isTabs ? itemKey(item) === current : undefined"
        :aria-checked="!isTabs && !isChip ? itemKey(item) === current : undefined"
        :aria-pressed="isChip ? itemKey(item) === current : undefined"
        :aria-current="isSegmented && itemKey(item) === current ? 'true' : undefined"
        :disabled="disabled || item.disabled"
        @click="select(item)"
      >
        <span
          v-if="item.swatch"
          class="senro-tabs__swatch"
          :style="{ background: item.swatch }"
          aria-hidden="true"
        />
        <span v-if="item.icon" class="senro-tabs__icon" aria-hidden="true">
          <component :is="item.icon" :size="12" />
        </span>
        <span class="senro-tabs__label">{{ item.label }}</span>
        <i v-if="item.dot" class="senro-tabs__mark" aria-hidden="true" />
        <em v-if="item.sub" class="senro-tabs__sub">{{ item.sub }}</em>
        <span v-if="item.count !== undefined" class="senro-tabs__sep" aria-hidden="true" />
        <span v-if="item.count !== undefined" class="senro-tabs__count">{{ item.count }}</span>
      </button>
    </div>

    <div
      v-if="isTabs && ($slots.panel || $slots.default)"
      class="senro-tabs__panel"
      role="tabpanel"
    >
      <slot name="panel" :item="activeItem" :name="current" />
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-tabs {
  width: 100%;

  &.is-disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
}

/* ===== variant=tabs：浅灰轨道 + 白色滑块（原 Tabs / Segmented） ===== */
.senro-tabs--tabs {
  .senro-tabs__nav {
    position: relative;
    display: inline-flex;
    flex-wrap: nowrap;
    align-items: stretch;
    align-self: flex-start;
    max-width: 100%;
    gap: var(--size-4, 4px);
    padding: 2px;
    overflow: auto;
    border-radius: 9px;
    background: var(--surface-muted, var(--fill, #dadadb));
  }

  .senro-tabs__indicator {
    position: absolute;
    top: 2px;
    left: 0;
    z-index: 0;
    height: calc(100% - 4px);
    pointer-events: none;
    border: 0.5px solid color-mix(in srgb, var(--title) 4%, transparent);
    border-radius: 7px;
    background: var(--surface, #fff);
    box-shadow:
      0 3px 8px color-mix(in srgb, var(--title) 12%, transparent),
      0 3px 1px color-mix(in srgb, var(--title) 4%, transparent);
    transition:
      transform var(--dur-base, 0.2s) var(--ease-apple, ease),
      width var(--dur-base, 0.2s) var(--ease-apple, ease),
      opacity var(--dur-fast, 0.15s) var(--ease-apple, ease);
  }

  .senro-tabs__tab {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--size-4, 4px);
    min-width: 88px;
    height: var(--size-30, 30px);
    padding: 0 var(--size-12, 12px);
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--title);
    font-family: inherit;
    font-size: var(--fs-12, 12px);
    line-height: var(--lh-20, 20px);
    white-space: nowrap;
    cursor: pointer;
    opacity: 0.6;
    transition: opacity var(--dur-fast, 0.2s) var(--ease-apple, ease);

    &.is-active {
      font-weight: 600;
      opacity: 1;
    }

    &.is-disabled,
    &:disabled {
      cursor: not-allowed;
      opacity: 0.35;
    }

    &:hover:not(:disabled):not(.is-active) {
      opacity: 0.85;
    }

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 1px;
    }
  }

  &.senro-tabs--small .senro-tabs__tab {
    min-width: 72px;
    height: var(--size-24, 24px);
  }

  &.senro-tabs--large .senro-tabs__tab {
    min-width: 110px;
    height: var(--size-36, 36px);
    font-size: var(--fs-14, 14px);
  }
}

/* ===== variant=segmented：主题色 Pearl 滑块（原 Category segmented） ===== */
.senro-tabs--segmented {
  .senro-tabs__nav {
    position: relative;
    display: inline-flex;
    flex-wrap: nowrap;
    align-self: flex-start;
    gap: var(--size-4);
    max-width: 100%;
    padding: var(--size-4);
    overflow-x: auto;
    border-radius: var(--radius-md);
    background: var(--fill);
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .senro-tabs__tab {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: var(--size-6);
    height: var(--size-30);
    padding: 0 var(--size-12);
    border: none;
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--secondary-text);
    font-family: inherit;
    font-size: var(--fs-12);
    font-weight: 500;
    line-height: var(--lh-20);
    white-space: nowrap;
    cursor: pointer;
    transition: color var(--dur-fast) ease;

    &:hover:not(:disabled):not(.is-active) {
      color: var(--main-text);
    }

    &.is-active {
      color: #ffffff;
      font-weight: 600;

      .senro-tabs__sep,
      .senro-tabs__count {
        opacity: 0.7;
      }
    }

    &:disabled,
    &.is-disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
  }

  .senro-tabs__glider {
    position: absolute;
    top: var(--size-4);
    bottom: var(--size-4);
    left: 0;
    z-index: 0;
    overflow: hidden;
    border-radius: var(--radius-pill);
    background-color: var(--primary);
    box-shadow:
      inset 0 1.5px 5px rgba(255, 255, 255, 0.3),
      inset 0 -0.5px 1.5px rgba(0, 0, 0, 0.7),
      inset 0 -2px 5px rgba(255, 255, 255, 0.5),
      0 6px 12px rgba(0, 0, 0, 0.18),
      0 2px 3px -2px rgba(0, 0, 0, 0.4);
    transition:
      transform var(--dur-base) var(--ease-out),
      width var(--dur-base) var(--ease-out),
      opacity var(--dur-fast) ease;
    will-change: transform, width;

    &--instant {
      transition: none !important;
    }

    &::before {
      content: '';
      position: absolute;
      top: -100%;
      right: -15%;
      bottom: 25%;
      left: -15%;
      pointer-events: none;
      border-radius: 50%;
      background-color: rgba(255, 255, 255, 0.12);
    }

    &::after {
      content: '';
      position: absolute;
      top: 12%;
      right: 6%;
      bottom: 40%;
      left: 6%;
      pointer-events: none;
      border-radius: 22px 22px 0 0;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.3) 0%,
        rgba(0, 0, 0, 0) 50%,
        rgba(0, 0, 0, 0) 100%
      );
      box-shadow: inset 0 4px 4px -4px rgba(255, 255, 255, 0.8);
    }
  }

  &.senro-tabs--small .senro-tabs__tab {
    height: var(--size-24);
    padding: 0 var(--size-8);
  }

  @media (max-width: 1360px) {
    .senro-tabs__tab {
      padding: 0 var(--size-8);
      letter-spacing: 0;
    }
  }
}

/* ===== variant=chip：独立药丸（原 Category chip） ===== */
.senro-tabs--chip {
  .senro-tabs__nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--size-8);
    max-width: 100%;
  }

  .senro-tabs__tab {
    display: inline-flex;
    align-items: center;
    gap: var(--size-8);
    height: var(--size-30);
    margin: 0;
    padding: 0 var(--size-20);
    border: var(--border-1) solid var(--border);
    border-radius: var(--radius-pill);
    background: var(--surface);
    color: var(--main-text);
    font-family: inherit;
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    white-space: nowrap;
    cursor: pointer;
    transition:
      border-color var(--dur-fast) ease,
      background var(--dur-fast) ease,
      color var(--dur-fast) ease;

    &:hover:not(:disabled) {
      border-color: var(--primary-border);
      color: var(--primary);
    }

    &.is-active {
      border-color: var(--primary-border);
      background: var(--primary-bg);
      color: var(--primary);
      font-weight: 500;
    }

    &:disabled,
    &.is-disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 2px;
    }
  }

  &.senro-tabs--small .senro-tabs__tab {
    height: var(--size-24);
    padding: 0 var(--size-12);
  }
}

/* ===== 共用装饰 ===== */
.senro-tabs__swatch {
  width: var(--size-10);
  height: var(--size-10);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}

.senro-tabs__icon {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  color: currentColor;

  :deep(svg) {
    display: block;
    width: 12px;
    height: 12px;
  }
}

.senro-tabs__sep {
  flex-shrink: 0;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.4;
}

.senro-tabs__count {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  opacity: 0.65;
}

.senro-tabs__mark {
  flex-shrink: 0;
  width: var(--size-6);
  height: var(--size-6);
  border-radius: 50%;
  background: var(--border);
  transition: background var(--dur-fast) ease;
}

.senro-tabs__tab.is-active .senro-tabs__mark {
  background: var(--primary);
}

.senro-tabs__sub {
  font-style: normal;
  font-size: var(--fs-12);
  opacity: 0.75;
}

.senro-tabs__panel {
  margin-top: var(--size-12, 12px);
  color: var(--title);
  font-size: var(--fs-14, 14px);
}

@media (prefers-reduced-motion: reduce) {
  .senro-tabs__indicator,
  .senro-tabs__glider {
    transition: none;
  }
}
</style>
