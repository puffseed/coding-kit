<!--
  业务说明：coding-ui · 全局【选择器】组件
  - 自绘下拉 · 分组 / 清空 / 键盘导航 · placement bottom|top
  - 尺寸 size：large 36px / default 30px / small 24px
  - 定位：Teleport + fixed，规避祖先 overflow 裁剪

  ========== 使用示例 ==========
  <Select v-model="val" :options="options" />
  <Select v-model="val" size="large" clearable placement="top" :options="options" />
-->
<script setup lang="ts">
defineOptions({ name: 'Select' })

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

/** 选项 */
export interface SelectOption {
  /** 展示文本 */
  label: string
  /** 选项值 */
  value: string
  /** 禁用 */
  disabled?: boolean
  /** 分组名（同组连续排列时自动渲染分组标题） */
  group?: string
}

const props = withDefaults(
  defineProps<{
    /** 绑定值 */
    modelValue?: string
    /** 选项列表（对象或纯字符串） */
    options?: Array<SelectOption | string>
    /** 占位提示 */
    placeholder?: string
    /** 禁用 */
    disabled?: boolean
    /** 尺寸：large 36px / default 30px / small 24px */
    size?: 'large' | 'default' | 'small'
    /** 是否可清空 */
    clearable?: boolean
    /** 无选项时的提示 */
    emptyText?: string
    /** 下拉展开方向：bottom（默认）/ top */
    placement?: 'bottom' | 'top'
    /** 浮层 z-index（默认 3600，高于全站弹窗遮罩） */
    zIndex?: number
  }>(),
  {
    modelValue: '',
    options: () => [],
    placeholder: '请选择',
    disabled: false,
    size: 'default',
    clearable: false,
    emptyText: '暂无选项',
    placement: 'bottom',
    zIndex: undefined,
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: string]
  /** 选中变化 */
  change: [value: string]
}>()

/** 展开态 */
const open = ref(false)

/** 触发器 DOM */
const triggerRef = ref<HTMLElement | null>(null)

/** 面板 DOM */
const panelRef = ref<HTMLElement | null>(null)

/** 当前高亮下标 */
const activeIndex = ref(-1)

/** 面板定位样式 */
const panelStyle = ref<Record<string, string>>({})

/** 归一化选项 */
const normalizedOptions = computed<SelectOption[]>(() =>
  (props.options ?? []).map((item) =>
    typeof item === 'string' ? { label: item, value: item } : item,
  ),
)

/** 面板渲染项：分组标题与选项交错 */
type PanelItem =
  | { kind: 'group'; key: string; label: string }
  | { kind: 'option'; key: string; option: SelectOption; index: number }

/** 面板渲染项 */
const panelItems = computed<PanelItem[]>(() => {
  const items: PanelItem[] = []
  let lastGroup = ''
  normalizedOptions.value.forEach((option, index) => {
    const group = option.group ?? ''
    if (group && group !== lastGroup) {
      items.push({ kind: 'group', key: `group-${group}-${index}`, label: group })
      lastGroup = group
    }
    items.push({ kind: 'option', key: `option-${index}`, option, index })
  })
  return items
})

/** 当前选中项 */
const currentLabel = computed(() => {
  const hit = normalizedOptions.value.find((item) => item.value === props.modelValue)
  return hit ? hit.label : props.placeholder
})

/** 是否展示清空按钮 */
const showClear = computed(() => props.clearable && !props.disabled && !!props.modelValue)

/** 计算面板位置（跟随触发器） */
function updatePanelPosition() {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const z = props.zIndex != null ? String(props.zIndex) : '3600'

  if (props.placement === 'top') {
    panelStyle.value = {
      position: 'fixed',
      bottom: `${window.innerHeight - rect.top + 6}px`,
      left: `${rect.left}px`,
      minWidth: `${rect.width}px`,
      zIndex: z,
    }
    return
  }
  panelStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + 6}px`,
    left: `${rect.left}px`,
    minWidth: `${rect.width}px`,
    zIndex: z,
  }
}

/** 将当前高亮项滚动到面板可视区（打开面板 / 键盘移动高亮时调用） */
function scrollActiveIntoView() {
  const panel = panelRef.value
  if (!panel || activeIndex.value < 0) return
  const target = panel.querySelector('.senro-select__option--highlight') as HTMLElement | null
  target?.scrollIntoView({ block: 'nearest' })
}

/** 打开下拉 */
function openPanel() {
  if (props.disabled || open.value) return
  open.value = true
  const hit = normalizedOptions.value.findIndex((item) => item.value === props.modelValue)
  activeIndex.value = hit >= 0 ? hit : -1
  updatePanelPosition()
  nextTick(scrollActiveIntoView)
}

/** 关闭下拉 */
function closePanel() {
  open.value = false
  activeIndex.value = -1
}

/** 切换下拉 */
function togglePanel() {
  if (props.disabled) return
  if (open.value) closePanel()
  else openPanel()
}

/** 选中选项 */
function selectOption(item: SelectOption) {
  if (item.disabled) return
  emit('update:modelValue', item.value)
  emit('change', item.value)
  closePanel()
}

/** 清空 */
function clearValue() {
  emit('update:modelValue', '')
  emit('change', '')
}

/** 高亮移动 */
function moveActive(step: number) {
  const list = normalizedOptions.value
  if (!list.length) return
  let index = activeIndex.value
  for (let i = 0; i < list.length; i += 1) {
    index = (index + step + list.length) % list.length
    if (!list[index].disabled) break
  }
  activeIndex.value = index
  nextTick(scrollActiveIntoView)
}

/** 键盘操作 */
function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'Escape') {
    closePanel()
    return
  }
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    if (!open.value) {
      openPanel()
      return
    }
    moveActive(event.key === 'ArrowDown' ? 1 : -1)
    return
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (!open.value) {
      openPanel()
      return
    }
    const item = normalizedOptions.value[activeIndex.value]
    if (item) selectOption(item)
  }
}

/** 点击外部关闭 */
function onDocumentPointerdown(event: PointerEvent) {
  if (!open.value) return
  const target = event.target as Node
  if (triggerRef.value?.contains(target)) return
  if (panelRef.value?.contains(target)) return
  closePanel()
}

/** 视口变化时重新定位 */
function onViewportChange() {
  if (open.value) updatePanelPosition()
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerdown)
  window.addEventListener('resize', onViewportChange)
  window.addEventListener('scroll', onViewportChange, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerdown)
  window.removeEventListener('resize', onViewportChange)
  window.removeEventListener('scroll', onViewportChange, true)
})

watch(
  () => props.options,
  () => {
    if (open.value) nextTick(updatePanelPosition)
  },
)
</script>
<template>
  <div
    class="senro-select"
    :class="{
      'senro-select--large': size === 'large',
      'senro-select--small': size === 'small',
      'senro-select--open': open,
      'senro-select--disabled': disabled,
    }"
  >
    <div
      ref="triggerRef"
      class="senro-select__trigger"
      role="combobox"
      :aria-expanded="open"
      :aria-disabled="disabled"
      tabindex="0"
      @click="togglePanel"
      @keydown="onKeydown"
    >
      <span v-if="$slots.prefix" class="senro-select__prefix" aria-hidden="true">
        <slot name="prefix" />
      </span>
      <span class="senro-select__value" :class="{ 'senro-select__value--placeholder': !modelValue }">
        {{ currentLabel }}
      </span>
      <span class="senro-select__suffix" aria-hidden="true">
        <button
          v-if="showClear"
          type="button"
          class="senro-select__clear"
          aria-label="清空选择"
          @click.stop="clearValue"
        >
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none">
            <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
        <svg class="senro-select__arrow" viewBox="0 0 24 24" width="14" height="14" fill="none">
          <path
            d="m7 10 5 5 5-5"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
    </div>

    <Teleport to="body">
      <Transition name="senro-select-fade">
        <div
          v-if="open"
          ref="panelRef"
          class="senro-select__panel"
          :class="{
            'senro-select__panel--top': placement === 'top',
            'senro-select__panel--large': size === 'large',
            'senro-select__panel--small': size === 'small',
          }"
          :style="panelStyle"
          role="listbox"
        >
          <p v-if="!normalizedOptions.length" class="senro-select__empty">{{ emptyText }}</p>
          <ul v-else class="senro-select__list">
            <template v-for="item in panelItems" :key="item.key">
              <li v-if="item.kind === 'group'" class="senro-select__group">{{ item.label }}</li>
              <li
                v-else
                class="senro-select__option"
                :class="{
                  'senro-select__option--active': item.option.value === modelValue,
                  'senro-select__option--highlight': item.index === activeIndex,
                  'senro-select__option--disabled': item.option.disabled,
                }"
                role="option"
                :aria-selected="item.option.value === modelValue"
                @click="selectOption(item.option)"
                @mouseenter="activeIndex = item.index"
              >
                <slot name="option" :option="item.option" :selected="item.option.value === modelValue">
                  <span class="senro-select__option-label">{{ item.option.label }}</span>
                </slot>
              </li>
            </template>
          </ul>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.senro-select {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  min-width: 0;
}

.senro-select__trigger {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  width: 100%;
  min-width: 0;
  height: var(--size-30);
  padding: 0 var(--size-12);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--fill);
  color: var(--title);
  cursor: pointer;
  user-select: none;
  transition: border-color var(--dur-fast) ease, box-shadow var(--dur-fast) ease, background var(--dur-fast) ease;

  &:hover {
    border-color: var(--primary-border);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-select--open .senro-select__trigger {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-bg);
}

.senro-select--disabled .senro-select__trigger {
  opacity: 0.55;
  cursor: not-allowed;
}

.senro-select__prefix {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  color: var(--secondary-text);
}

.senro-select__value {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--title);
  font-family: inherit;
  font-size: var(--fs-14);
  line-height: var(--lh-22);

  &--placeholder {
    color: var(--secondary-text);
  }
}

.senro-select__suffix {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  color: var(--secondary-text);
}

.senro-select__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-16);
  height: var(--size-16);
  padding: 0;
  border: none;
  border-radius: var(--radius-pill);
  background: var(--separator);
  color: var(--secondary-text);
  cursor: pointer;

  &:hover {
    color: var(--title);
  }
}

.senro-select__arrow {
  transition: transform var(--dur-fast) ease;
}

.senro-select--open .senro-select__arrow {
  transform: rotate(180deg);
}

/* ===== 尺寸：large 36px / default 30px（基线）/ small 24px ===== */
.senro-select--large .senro-select__trigger {
  height: var(--size-36);

  .senro-select__value {
    font-size: var(--fs-14);
    line-height: var(--lh-22);
  }
}

.senro-select--small .senro-select__trigger {
  height: var(--size-24);
  padding: 0 var(--size-8);

  .senro-select__value {
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }
}
</style>
<style lang="scss" scoped>
/* 下拉面板（Teleport 到 body）：fixed 定位 + 独立滚动区；层级须高于全站弹窗遮罩（3100） */
.senro-select__panel {
  position: fixed;
  z-index: 3600;
  max-height: var(--size-300, 300px);
  overflow-y: auto;
  padding: var(--size-8);
  border: var(--border-1) solid var(--separator);
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  box-shadow: var(--shadow-lg);
  overscroll-behavior: contain;
}

.senro-select__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--size-8);
}

.senro-select__group {
  padding: var(--size-6) var(--size-12) var(--size-6);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-weight: 500;
}

.senro-select__option {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  height: var(--size-30);
  padding: 0 var(--size-12);
  border-radius: var(--radius-sm);
  color: var(--main-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;
  box-sizing: border-box;

  &:hover {
    background: var(--fill);
  }
}

.senro-select__panel--large .senro-select__option {
  height: var(--size-36);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
}

.senro-select__panel--small .senro-select__option {
  height: var(--size-24);
  padding: 0 var(--size-8);
}

.senro-select__option--highlight {
  background: var(--fill);
}

.senro-select__option--active {
  background: var(--primary-bg);
  color: var(--primary);
  font-weight: 500;
}

.senro-select__option--disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.senro-select__option-label {
  flex: 1;
  min-width: 0;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.senro-select__empty {
  margin: 0;
  padding: var(--size-12);
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: center;
}

/* 面板出场动画 */
.senro-select-fade-enter-active,
.senro-select-fade-leave-active {
  transition: opacity var(--dur-fast) ease, transform var(--dur-fast) ease;
}

.senro-select-fade-enter-from,
.senro-select-fade-leave-to {
  opacity: 0;
  transform: translateY(calc(var(--size-4) * -0.5));
}

/* 向上展开（placement="top"）：面板自下方淡入，动画方向与展开方向一致 */
.senro-select__panel--top {
  transform-origin: bottom;

  &.senro-select-fade-enter-from,
  &.senro-select-fade-leave-to {
    transform: translateY(calc(var(--size-4) * 0.5));
  }
}
</style>
