<!--
  业务说明：coding-ui · 【Tabs 标签页】
  - 能力：选项切换 · 滑块指示器跟手 · 禁用项 · 尺寸三档
  - 交互：参考 segmented pill + 白色 indicator 滑动
  - 约定：v-model 绑定当前 name；可用默认插槽自定义面板，或 items + #panel

  ========== 使用示例 ==========
  <Tabs v-model="tab" :items="[{ name: 'a', label: '资料' }, { name: 'b', label: '设置' }]">
    <template #panel="{ item }">{{ item.label }} 内容</template>
  </Tabs>
-->
<script setup lang="ts">
defineOptions({ name: 'Tabs' })

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/** 标签项 */
export interface TabItem {
  /** 唯一名 */
  name: string
  /** 展示文案 */
  label: string
  /** 禁用 */
  disabled?: boolean
}

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    /** 标签列表 */
    items?: TabItem[]
    /** 尺寸 */
    size?: 'large' | 'default' | 'small'
  }>(),
  {
    items: () => [],
    size: 'default',
  },
)

const emit = defineEmits<{
  change: [name: string]
}>()

const rootRef = ref<HTMLElement | null>(null)
const indicatorStyle = ref<Record<string, string>>({})

const current = computed(() => {
  if (model.value && props.items.some((i) => i.name === model.value && !i.disabled)) {
    return model.value
  }
  const first = props.items.find((i) => !i.disabled)
  return first?.name || ''
})

const activeItem = computed(() => props.items.find((i) => i.name === current.value))

function select(name: string, disabled?: boolean) {
  if (disabled) return
  model.value = name
  emit('change', name)
}

function updateIndicator() {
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

watch(current, async () => {
  await nextTick()
  updateIndicator()
})

watch(
  () => props.items,
  async () => {
    if (!props.items.some((i) => i.name === model.value)) {
      const first = props.items.find((i) => !i.disabled)
      if (first) model.value = first.name
    }
    await nextTick()
    updateIndicator()
  },
  { deep: true },
)

onMounted(() => {
  if (!model.value && current.value) model.value = current.value
  updateIndicator()
  window.addEventListener('resize', updateIndicator)
})

onBeforeUnmount(() => window.removeEventListener('resize', updateIndicator))
</script>

<template>
  <div class="senro-tabs" :class="[`senro-tabs--${size}`]">
    <div ref="rootRef" class="senro-tabs__nav" role="tablist">
      <div class="senro-tabs__indicator" :style="indicatorStyle" aria-hidden="true" />
      <button
        v-for="item in items"
        :key="item.name"
        type="button"
        class="senro-tabs__tab"
        :class="{ 'is-active': item.name === current, 'is-disabled': item.disabled }"
        role="tab"
        :aria-selected="item.name === current"
        :disabled="item.disabled"
        @click="select(item.name, item.disabled)"
      >
        {{ item.label }}
      </button>
    </div>
    <div v-if="$slots.panel || $slots.default" class="senro-tabs__panel" role="tabpanel">
      <slot name="panel" :item="activeItem" :name="current" />
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-tabs {
  width: 100%;

  &__nav {
    position: relative;
    display: inline-flex;
    align-items: stretch;
    padding: 2px;
    background: var(--surface-muted, #dadadb);
    border-radius: 9px;
    max-width: 100%;
    overflow: auto;
  }

  &__indicator {
    position: absolute;
    top: 2px;
    left: 0;
    height: calc(100% - 4px);
    background: var(--surface, #fff);
    border: 0.5px solid color-mix(in srgb, var(--title) 4%, transparent);
    box-shadow:
      0 3px 8px color-mix(in srgb, var(--title) 12%, transparent),
      0 3px 1px color-mix(in srgb, var(--title) 4%, transparent);
    border-radius: 7px;
    transition:
      transform var(--dur-base, 0.2s) var(--ease-apple, ease),
      width var(--dur-base, 0.2s) var(--ease-apple, ease),
      opacity var(--dur-fast, 0.15s) var(--ease-apple, ease);
    z-index: 0;
    pointer-events: none;
  }

  &__tab {
    position: relative;
    z-index: 1;
    min-width: 88px;
    height: var(--size-30, 30px);
    padding: 0 var(--size-12, 12px);
    border: 0;
    background: transparent;
    color: var(--title);
    opacity: 0.6;
    font-size: var(--fs-12, 12px);
    cursor: pointer;
    white-space: nowrap;
    border-radius: 7px;
    transition: opacity var(--dur-fast, 0.2s) var(--ease-apple, ease);

    &.is-active {
      opacity: 1;
      font-weight: 600;
    }

    &.is-disabled,
    &:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }

    &:focus-visible {
      outline: 2px solid var(--primary);
      outline-offset: 1px;
    }
  }

  &--small &__tab {
    min-width: 72px;
    height: var(--size-24, 24px);
  }

  &--large &__tab {
    min-width: 110px;
    height: var(--size-36, 36px);
    font-size: var(--fs-14, 14px);
  }

  &__panel {
    margin-top: var(--size-12, 12px);
    color: var(--title);
    font-size: var(--fs-14, 14px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-tabs__indicator {
    transition: none;
  }
}
</style>
