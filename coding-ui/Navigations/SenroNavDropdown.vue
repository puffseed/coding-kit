<!--
  业务说明：coding-ui · 全局【分类下拉】组件（Navigations，页头窄屏分类切换）
  - 用途：平板 / 移动端（≤1024px）下，页头中以图标按钮触发下拉菜单展示分类项
    （如色彩库分类 / 资源库板块；桌面端由页头中区的 segmented 分类按钮承担，本组件隐藏）
  - 结构：方形图标把手（对齐页头【外观切换】按钮规格 30×30 · radius-sm · surface 底）
    + 向下划出的菜单面板（玻璃卡，分类项列表，选中项主题色高亮）
  - 交互：把手开合（aria-expanded）；选中分类后自动收起；点击面板外部 / Esc 收起
  - 通用性：分类项由 options 传入（value / label），图标可经默认插槽自定义

  ========== 使用示例 ==========
  （全局已注册，nuxt.config components · coding-ui pathPrefix: false，无需 import）
  <SenroNavDropdown
    v-model="activeKey"
    :options="[{ value: 'china', label: '中国色彩' }]"
    aria-label="色彩库分类"
  >
    <svg …自定义图标… />
  </SenroNavDropdown>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroNavDropdown' })

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export interface SenroNavOption {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    /** 当前选中分类（v-model） */
    modelValue?: string
    /** 分类项 */
    options?: SenroNavOption[]
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    options: () => [],
    ariaLabel: '分类切换',
  },
)

const emit = defineEmits<{
  /** 选中分类变化（v-model） */
  'update:modelValue': [value: string]
  /** 选中分类（点击项触发，宿主可走路由） */
  change: [value: string]
}>()

/** 菜单展开态 */
const open = ref(false)

const rootRef = ref<HTMLElement | null>(null)

function toggle() {
  open.value = !open.value
}

/** 选中分类：回传 v-model / change 并收起菜单 */
function handleSelect(value: string) {
  open.value = false
  if (value === props.modelValue) return
  emit('update:modelValue', value)
  emit('change', value)
}

/** 面板展开时：点击面板外部收起 */
function onDocPointerDown(event: PointerEvent) {
  if (!open.value) return
  if (rootRef.value?.contains(event.target as Node)) return
  open.value = false
}

function onEscKeydown(event: KeyboardEvent) {
  if (open.value && event.key === 'Escape') open.value = false
}

/** 当前选中项名称（无障碍提示用） */
const activeLabel = computed(
  () => props.options.find((item) => item.value === props.modelValue)?.label ?? '',
)

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointerDown)
  window.addEventListener('keydown', onEscKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown)
  window.removeEventListener('keydown', onEscKeydown)
})
</script>

<template>
  <div ref="rootRef" class="senro-nav-dropdown">
    <!-- 把手：方形图标钮（对齐页头外观切换按钮规格），分类图标 + 选中名称（窄屏内联展示） -->
    <button
      type="button"
      class="senro-nav-dropdown__handle"
      :class="open && 'senro-nav-dropdown__handle--open'"
      :aria-expanded="open"
      :aria-label="`${ariaLabel}：${activeLabel}`"
      @click="toggle"
    >
      <slot>
        <!-- 默认图标：分类列表 -->
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
          <path
            d="M4 6h16M4 12h16M4 18h10"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </slot>
    </button>

    <!-- 划出菜单：分类项列表，选中项主题色高亮 -->
    <Transition name="senro-nav-dropdown-drop">
      <ul v-if="open" class="senro-nav-dropdown__menu" role="listbox" :aria-label="ariaLabel">
        <li
          v-for="item in options"
          :key="item.value"
          class="senro-nav-dropdown__item"
          :class="item.value === modelValue && 'senro-nav-dropdown__item--active'"
          role="option"
          :aria-selected="item.value === modelValue"
          @click="handleSelect(item.value)"
        >
          {{ item.label }}
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style lang="scss" scoped>
/* ===== 把手：方形图标钮（对齐页头外观切换按钮规格） ===== */
.senro-nav-dropdown {
  position: relative;
  display: inline-flex;
}

.senro-nav-dropdown__handle {
  box-sizing: border-box;
  width: var(--size-30);
  height: var(--size-30);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  flex-shrink: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--title);
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;

  &:hover {
    color: var(--primary);
    border-color: var(--primary-border);
    background: var(--primary-bg);
  }

  &--open {
    color: var(--primary);
    border-color: var(--primary-border);
    background: var(--primary-bg);
  }

  &:active {
    transform: scale(0.92);
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

/* ===== 菜单面板：玻璃卡 + 分类项列表（transform-origin 顶部向下划出） ===== */
.senro-nav-dropdown__menu {
  position: absolute;
  top: calc(100% + var(--size-8));
  left: 50%;
  z-index: 9;
  min-width: max-content;
  margin: 0;
  padding: var(--size-4);
  list-style: none;
  border: var(--border-1) solid var(--glass-border);
  border-radius: var(--radius-md);
  background: var(--glass-bg-strong);
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  box-shadow: var(--shadow-md);
  transform: translateX(-50%);
  transform-origin: top center;
}

.senro-nav-dropdown__item {
  padding: var(--size-8) var(--size-16);
  border-radius: var(--radius-sm);
  color: var(--main-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover {
    background: var(--hover);
    color: var(--title);
  }

  /* 选中项：主题色底 */
  &--active {
    background: var(--primary-bg);
    color: var(--primary);
    font-weight: 600;
  }
}

/* 向下划出动画 */
.senro-nav-dropdown-drop-enter-active,
.senro-nav-dropdown-drop-leave-active {
  transition:
    opacity var(--dur-base) var(--ease-apple),
    transform var(--dur-base) var(--ease-apple);
}

.senro-nav-dropdown-drop-enter-from,
.senro-nav-dropdown-drop-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(calc(var(--size-12) * -1));
}

/* 减少动效偏好：划出动画关闭 */
@media (prefers-reduced-motion: reduce) {
  .senro-nav-dropdown-drop-enter-active,
  .senro-nav-dropdown-drop-leave-active {
    transition: none;
  }
}
</style>
