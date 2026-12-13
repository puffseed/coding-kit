<!--
  业务说明：coding-ui · 【Tabs】统一切换
  - 类型 variant：
    · basic（默认）：浅灰轨道 + 白色滑块（基础 / 副文案共用）
    · slider：主题色 Pearl 滑块（文字 / 图标+文字）
    · chip：独立边框芯片
  - 能力：尺寸三档 · 禁用项 / 整组禁用 · 图标 · 副文案 · 圆点标记
  - 面板：variant=basic 可用默认插槽或 #panel
  - 约定：v-model 绑定当前 name；items[].name 为主键（兼容 value 别名）

  ========== 使用示例 ==========
  <Tabs v-model="tab" :items="[{ name: 'a', label: '资料' }, { name: 'b', label: '设置' }]">
    <template #panel="{ item }">{{ item.label }} 内容</template>
  </Tabs>
  <Tabs v-model="mode" variant="slider" size="small" :items="modes" aria-label="模式" />
  <Tabs v-model="cat" variant="chip" :items="[{ name: 'c', label: 'Chip C' }]" />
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
  /** name 别名（兼容 value） */
  value?: string
  /** 展示文案 */
  label: string
  /** 禁用 */
  disabled?: boolean
  /** 前置图标（滑块 · 基础均可） */
  icon?: Component
  /** 主文案右侧小圆点（基础 / 副文案） */
  dot?: boolean
  /** 副文案（如 Day / Week） */
  sub?: string
}

/** 形态：基础 / 滑块 / 芯片 */
export type TabsVariant = 'basic' | 'slider' | 'chip'
/** 尺寸 */
export type TabsSize = 'large' | 'default' | 'small'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 选项列表 */
    items?: TabItem[]
    /**
     * 形态
     * - basic：白色滑块（默认，含副文案）
     * - slider：主题色 Pearl 滑块
     * - chip：独立芯片
     */
    variant?: TabsVariant
    /** 尺寸 */
    size?: TabsSize
    /** 无障碍分组标签 */
    ariaLabel?: string
    /** 整组禁用 */
    disabled?: boolean
  }>(),
  {
    items: () => [],
    variant: 'basic',
    size: 'default',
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
/** basic / slider 共用跟手滑块样式（transform + width） */
const indicatorStyle = ref<Record<string, string>>({})
/** 仅首屏 / 换项 / 换形态时无过渡落位，点击切换保持丝滑 */
const indicatorInstant = ref(false)

const isChip = computed(() => props.variant === 'chip')
const isSlider = computed(() => props.variant === 'slider')
const isBasic = computed(() => props.variant === 'basic')
const hasIndicator = computed(() => isBasic.value || isSlider.value)

const current = computed(() => {
  const list = props.items
  const key = model.value
  if (key && list.some((i) => itemKey(i) === key && !i.disabled)) return key
  const first = list.find((i) => !i.disabled)
  return first ? itemKey(first) : ''
})

const activeItem = computed(() => props.items.find((i) => itemKey(i) === current.value))

function select(item: TabItem) {
  if (props.disabled || item.disabled) return
  const key = itemKey(item)
  if (key === model.value) return
  model.value = key
  emit('change', key)
}

/** 按当前激活项量测跟手块（basic 白滑块 / slider Pearl 共用） */
function syncIndicator() {
  if (!hasIndicator.value) return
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

/** 无过渡落位后再恢复动画（挂载 / 列表变更 / 形态切换） */
function syncIndicatorInstant() {
  indicatorInstant.value = true
  syncIndicator()
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      indicatorInstant.value = false
    })
  })
}

watch(current, async () => {
  await nextTick()
  syncIndicator()
})

watch(
  () => props.items,
  async () => {
    if (model.value && !props.items.some((i) => itemKey(i) === model.value)) {
      const first = props.items.find((i) => !i.disabled)
      if (first) model.value = itemKey(first)
    }
    await nextTick()
    syncIndicatorInstant()
  },
  { deep: true },
)

watch(
  () => props.variant,
  async () => {
    await nextTick()
    syncIndicatorInstant()
  },
)

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  if (!model.value && current.value) model.value = current.value
  nextTick(() => {
    syncIndicatorInstant()
    document.fonts?.ready.then(syncIndicatorInstant)
  })
  window.addEventListener('resize', syncIndicator)
  if (rootRef.value && 'ResizeObserver' in window) {
    /* 字重变化导致宽度微调时跟手续动画，勿瞬时打断 */
    resizeObserver = new ResizeObserver(() => syncIndicator())
    resizeObserver.observe(rootRef.value)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncIndicator)
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div
    class="senro-tabs"
    :class="[
      `senro-tabs--${variant}`,
      {
        'senro-tabs--large': size === 'large',
        'senro-tabs--small': size === 'small',
        'is-disabled': disabled,
      },
    ]"
  >
    <div
      ref="rootRef"
      class="senro-tabs__nav"
      :role="isChip ? 'group' : isBasic ? 'tablist' : 'radiogroup'"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
    >
      <!-- basic 白滑块 / slider Pearl：同一跟手层 -->
      <div
        v-if="hasIndicator"
        class="senro-tabs__indicator"
        :class="{ 'senro-tabs__indicator--instant': indicatorInstant }"
        :style="indicatorStyle"
        aria-hidden="true"
      />

      <button
        v-for="(item, index) in items"
        :key="itemKey(item) || index"
        type="button"
        class="senro-tabs__tab"
        :class="{
          'is-active': itemKey(item) === current,
          'is-disabled': item.disabled,
        }"
        :role="isChip ? undefined : isBasic ? 'tab' : 'radio'"
        :aria-selected="isBasic ? itemKey(item) === current : undefined"
        :aria-checked="!isBasic && !isChip ? itemKey(item) === current : undefined"
        :aria-pressed="isChip ? itemKey(item) === current : undefined"
        :aria-current="isSlider && itemKey(item) === current ? 'true' : undefined"
        :disabled="disabled || item.disabled"
        @click="select(item)"
      >
        <span v-if="item.icon" class="senro-tabs__icon" aria-hidden="true">
          <component :is="item.icon" :size="12" />
        </span>
        <span class="senro-tabs__label">{{ item.label }}</span>
        <i v-if="item.dot" class="senro-tabs__mark" aria-hidden="true" />
        <em v-if="item.sub" class="senro-tabs__sub">{{ item.sub }}</em>
      </button>
    </div>

    <div
      v-if="isBasic && ($slots.panel || $slots.default)"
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

/* ===== variant=basic：浅灰轨道 + 白色滑块 ===== */
.senro-tabs--basic {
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
      transform var(--dur-base, 250ms) var(--ease-apple, ease),
      width var(--dur-base, 250ms) var(--ease-apple, ease),
      opacity var(--dur-fast, 0.15s) var(--ease-apple, ease);
    will-change: transform, width;

    &--instant {
      transition: none !important;
    }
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

/* ===== variant=slider：主题色 Pearl 滑块 ===== */
.senro-tabs--slider {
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
    transition: color var(--dur-base, 250ms) var(--ease-apple, ease);

    &:hover:not(:disabled):not(.is-active) {
      color: var(--main-text);
    }

    &.is-active {
      color: #ffffff;
      font-weight: 600;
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

  /* Pearl 跟手块：与 basic 同套 transform 过渡（ease-apple） */
  .senro-tabs__indicator {
    position: absolute;
    top: var(--size-4);
    bottom: var(--size-4);
    left: 0;
    z-index: 0;
    height: auto;
    overflow: hidden;
    pointer-events: none;
    border: none;
    border-radius: var(--radius-pill);
    background: var(--primary);
    box-shadow:
      inset 0 1.5px 5px rgba(255, 255, 255, 0.3),
      inset 0 -0.5px 1.5px rgba(0, 0, 0, 0.7),
      inset 0 -2px 5px rgba(255, 255, 255, 0.5),
      0 6px 12px rgba(0, 0, 0, 0.18),
      0 2px 3px -2px rgba(0, 0, 0, 0.4);
    transition:
      transform var(--dur-base, 250ms) var(--ease-apple, ease),
      width var(--dur-base, 250ms) var(--ease-apple, ease),
      opacity var(--dur-fast, 0.15s) var(--ease-apple, ease);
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

  &.senro-tabs--large .senro-tabs__tab {
    height: var(--size-36);
    padding: 0 var(--size-16);
    font-size: var(--fs-14);
  }

  @media (max-width: 1360px) {
    .senro-tabs__tab {
      padding: 0 var(--size-8);
      letter-spacing: 0;
    }
  }
}

/* ===== variant=chip：独立药丸 ===== */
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

  &.senro-tabs--large .senro-tabs__tab {
    height: var(--size-36);
    padding: 0 var(--size-24);
    font-size: var(--fs-14);
  }
}

/* ===== 共用装饰 ===== */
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
  .senro-tabs__indicator {
    transition: none;
  }
}
</style>
