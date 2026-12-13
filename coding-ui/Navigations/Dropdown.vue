<!--
  业务说明：coding-ui · 【Dropdown 下拉菜单】
  - 类型：基础——触发区悬停 / 点击后展开更多操作
  - 触发：trigger=hover（默认）/ click
  - 尺寸：size=large 36 / default 30 / small 24（触发文案与菜单项同档）
  - 菜单：items（key / label / disabled / divided / icon）或 #dropdown 自定义
  - 浮层：Teleport + fixed，跟随触发矩形；外部点击 / Esc 收起；选中后默认关闭
  - 默认插槽：触发内容；未传时渲染「下拉菜单 + 箭头」

  ========== 使用示例 ==========
  <Dropdown :items="[{ key: 'a', label: '操作一' }, { key: 'b', label: '操作二' }]" @command="onCmd" />
  <Dropdown trigger="click" size="large" :items="items">
    <Button type="primary">更多</Button>
  </Dropdown>
  <Dropdown trigger="hover">
    <span>自定义触发</span>
    <template #dropdown>
      <button type="button" @click="…">自定义项</button>
    </template>
  </Dropdown>
-->
<script setup lang="ts">
defineOptions({ name: 'Dropdown' })

import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
  type Component,
  type CSSProperties,
} from 'vue'

/** 触发方式 */
export type DropdownTrigger = 'hover' | 'click'
/** 尺寸 */
export type DropdownSize = 'large' | 'default' | 'small'
/** 弹出位置 */
export type DropdownPlacement =
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'top'
  | 'top-start'
  | 'top-end'

/** 菜单项 */
export interface DropdownItem {
  /** 唯一键（command 回传） */
  key: string
  /** 展示文案 */
  label: string
  /** 禁用 */
  disabled?: boolean
  /** 顶部分割线 */
  divided?: boolean
  /** 前置图标 */
  icon?: Component
}

const props = withDefaults(
  defineProps<{
    /** 菜单项（与 #dropdown 二选一，优先 #dropdown） */
    items?: DropdownItem[]
    /** 触发方式：hover（默认）/ click */
    trigger?: DropdownTrigger
    /** 尺寸 */
    size?: DropdownSize
    /** 弹出位置 */
    placement?: DropdownPlacement
    /** 禁用整组 */
    disabled?: boolean
    /** 选中后是否关闭（默认 true） */
    hideOnClick?: boolean
    /** 浮层 z-index */
    zIndex?: number
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    items: () => [],
    trigger: 'hover',
    size: 'default',
    placement: 'bottom',
    disabled: false,
    hideOnClick: true,
    zIndex: 1700,
    ariaLabel: '下拉菜单',
  },
)

const emit = defineEmits<{
  /** 选中菜单项（key） */
  command: [key: string, item: DropdownItem]
  /** 展开态变化 */
  'visible-change': [open: boolean]
}>()

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const panelStyle = ref<CSSProperties>({})

const HIDE_BUFFER_MS = 120
let hideTimer: ReturnType<typeof setTimeout> | undefined

function clearHideTimer() {
  if (hideTimer) {
    clearTimeout(hideTimer)
    hideTimer = undefined
  }
}

function setOpen(next: boolean) {
  if (props.disabled) return
  if (open.value === next) return
  open.value = next
  emit('visible-change', next)
}

function show() {
  clearHideTimer()
  setOpen(true)
}

function hide() {
  clearHideTimer()
  setOpen(false)
}

function toggle() {
  if (props.disabled) return
  open.value ? hide() : show()
}

/** 按 placement 贴触发矩形定位 */
function updatePosition() {
  const trigger = triggerRef.value
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  const gap = 6
  const style: CSSProperties = {
    position: 'fixed',
    zIndex: props.zIndex,
    minWidth: `${Math.max(rect.width, 120)}px`,
  }

  const place = props.placement
  if (place.startsWith('top')) {
    style.bottom = `${Math.round(window.innerHeight - rect.top + gap)}px`
  } else {
    style.top = `${Math.round(rect.bottom + gap)}px`
  }

  if (place.endsWith('-start')) {
    style.left = `${Math.round(rect.left)}px`
  } else if (place.endsWith('-end')) {
    style.left = `${Math.round(rect.right)}px`
    style.transform = 'translateX(-100%)'
  } else {
    style.left = `${Math.round(rect.left + rect.width / 2)}px`
    style.transform = 'translateX(-50%)'
  }

  panelStyle.value = style
}

function onDocPointerDown(event: PointerEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (triggerRef.value?.contains(target)) return
  if (panelRef.value?.contains(target)) return
  hide()
}

function onDocKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    event.stopPropagation()
    hide()
  }
}

watch(open, (value) => {
  if (value) {
    void nextTick(updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    document.addEventListener('pointerdown', onDocPointerDown, true)
    document.addEventListener('keydown', onDocKeydown)
  } else {
    window.removeEventListener('scroll', updatePosition, true)
    window.removeEventListener('resize', updatePosition)
    document.removeEventListener('pointerdown', onDocPointerDown, true)
    document.removeEventListener('keydown', onDocKeydown)
  }
})

onBeforeUnmount(() => {
  clearHideTimer()
  open.value = false
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  document.removeEventListener('keydown', onDocKeydown)
})

function onTriggerEnter() {
  if (props.trigger !== 'hover' || props.disabled) return
  show()
}

function onTriggerLeave() {
  if (props.trigger !== 'hover' || props.disabled) return
  clearHideTimer()
  hideTimer = setTimeout(hide, HIDE_BUFFER_MS)
}

function onPanelEnter() {
  if (props.trigger !== 'hover') return
  clearHideTimer()
}

function onPanelLeave() {
  if (props.trigger !== 'hover') return
  hide()
}

function onTriggerClick() {
  if (props.trigger !== 'click' || props.disabled) return
  toggle()
}

function onCommand(item: DropdownItem) {
  if (item.disabled || props.disabled) return
  emit('command', item.key, item)
  if (props.hideOnClick) hide()
}

const sizeClass = computed(() => `senro-dropdown--${props.size}`)

defineExpose({ show, hide, toggle })
</script>

<template>
  <div
    ref="triggerRef"
    class="senro-dropdown"
    :class="[sizeClass, { 'senro-dropdown--open': open, 'senro-dropdown--disabled': disabled }]"
    @mouseenter="onTriggerEnter"
    @mouseleave="onTriggerLeave"
  >
    <div
      class="senro-dropdown__trigger"
      role="button"
      :tabindex="disabled ? -1 : 0"
      :aria-expanded="open"
      :aria-haspopup="true"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
      @click="onTriggerClick"
      @keydown.enter.prevent="onTriggerClick"
      @keydown.space.prevent="onTriggerClick"
    >
      <slot>
        <span class="senro-dropdown__link">
          <span>下拉菜单</span>
          <svg
            class="senro-dropdown__arrow"
            viewBox="0 0 12 12"
            width="10"
            height="10"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="m3 4.5 3 3 3-3"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </span>
      </slot>
    </div>

    <Teleport to="body">
      <Transition name="senro-dropdown-fade">
        <div
          v-if="open"
          ref="panelRef"
          class="senro-dropdown__panel"
          :class="sizeClass"
          :style="panelStyle"
          role="menu"
          :aria-label="ariaLabel"
          @mouseenter="onPanelEnter"
          @mouseleave="onPanelLeave"
          @pointerdown.stop
        >
          <slot name="dropdown">
            <template v-for="item in items" :key="item.key">
              <div
                v-if="item.divided"
                class="senro-dropdown__divider"
                role="separator"
              />
              <button
                type="button"
                class="senro-dropdown__item"
                :class="{ 'senro-dropdown__item--disabled': item.disabled }"
                role="menuitem"
                :disabled="item.disabled"
                @click="onCommand(item)"
              >
                <span v-if="item.icon" class="senro-dropdown__item-icon" aria-hidden="true">
                  <component :is="item.icon" />
                </span>
                <slot name="item" :item="item">
                  <span class="senro-dropdown__item-label">{{ item.label }}</span>
                </slot>
              </button>
            </template>
          </slot>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.senro-dropdown {
  position: relative;
  display: inline-flex;
  align-items: center;
  vertical-align: middle;

  &--disabled {
    opacity: 0.55;
    cursor: not-allowed;

    .senro-dropdown__trigger {
      pointer-events: none;
    }
  }

  &--large {
    --senro-dd-fs: var(--fs-14);
    --senro-dd-lh: var(--lh-22);
    --senro-dd-item-h: var(--size-36);
    --senro-dd-pad-x: var(--size-14);
  }

  &--default {
    --senro-dd-fs: var(--fs-14);
    --senro-dd-lh: var(--lh-22);
    --senro-dd-item-h: var(--size-30);
    --senro-dd-pad-x: var(--size-12);
  }

  &--small {
    --senro-dd-fs: var(--fs-12);
    --senro-dd-lh: var(--lh-20);
    --senro-dd-item-h: var(--size-24);
    --senro-dd-pad-x: var(--size-8);
  }
}

.senro-dropdown__trigger {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  outline: none;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
    border-radius: var(--radius-xs);
  }
}

.senro-dropdown__link {
  display: inline-flex;
  align-items: center;
  gap: var(--size-4);
  color: var(--primary);
  font-size: var(--senro-dd-fs);
  line-height: var(--senro-dd-lh);
  user-select: none;
}

.senro-dropdown__arrow {
  flex-shrink: 0;
  transition: transform var(--dur-fast) ease;
}

.senro-dropdown--open .senro-dropdown__arrow {
  transform: rotate(180deg);
}
</style>

<style lang="scss">
/* Teleport 面板挂 body */
.senro-dropdown__panel {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--size-6);
  padding: var(--size-4);
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface-raised, var(--surface));
  box-shadow: var(--shadow-md);
  transform-origin: top center;
}

.senro-dropdown__panel.senro-dropdown--large {
  --senro-dd-fs: var(--fs-14);
  --senro-dd-lh: var(--lh-22);
  --senro-dd-item-h: var(--size-36);
  --senro-dd-pad-x: var(--size-14);
}

.senro-dropdown__panel.senro-dropdown--default {
  --senro-dd-fs: var(--fs-14);
  --senro-dd-lh: var(--lh-22);
  --senro-dd-item-h: var(--size-30);
  --senro-dd-pad-x: var(--size-12);
}

.senro-dropdown__panel.senro-dropdown--small {
  --senro-dd-fs: var(--fs-12);
  --senro-dd-lh: var(--lh-20);
  --senro-dd-item-h: var(--size-24);
  --senro-dd-pad-x: var(--size-8);
}

.senro-dropdown__item {
  display: flex;
  align-items: center;
  gap: var(--size-6);
  box-sizing: border-box;
  width: 100%;
  height: var(--senro-dd-item-h, var(--size-30));
  margin: 0;
  padding: 0 var(--senro-dd-pad-x, var(--size-12));
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--main-text);
  font-family: inherit;
  font-size: var(--senro-dd-fs, var(--fs-14));
  line-height: var(--senro-dd-lh, var(--lh-22));
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover:not(:disabled):not(.senro-dropdown__item--disabled) {
    background: var(--fill);
    color: var(--primary);
  }

  &:disabled,
  &--disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}

.senro-dropdown__item-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--size-14);
  height: var(--size-14);
  color: inherit;

  svg {
    width: var(--size-14);
    height: var(--size-14);
  }
}

.senro-dropdown__divider {
  height: 0;
  margin: 0;
  border: none;
  border-top: var(--border-1) solid var(--separator);
}

.senro-dropdown-fade-enter-active,
.senro-dropdown-fade-leave-active {
  transition:
    opacity var(--dur-fast) ease,
    transform var(--dur-fast) ease;
}

.senro-dropdown-fade-enter-from,
.senro-dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(calc(var(--size-4) * -1));
}

@media (prefers-reduced-motion: reduce) {
  .senro-dropdown-fade-enter-active,
  .senro-dropdown-fade-leave-active {
    transition: none;
  }
}
</style>
