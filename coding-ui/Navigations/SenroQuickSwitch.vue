<!--
  业务说明：coding-ui · 全局【快捷切换】选择器组件（QuickSwitch）
  - 选择器形态：触发按钮 + 下拉面板，用于少数高频板块的快速跳转
  - 交互：点击触发按钮切换展开 / 收起；点击外部或 Esc 关闭
  - 浮层 Teleport 到 body + fixed 定位（触发元素矩形实时计算，滚动 / 缩放跟随重算）
  - 受控组件：不内置路由跳转，选中项经 change 事件交由业务接管
  - 支持突出项（featured）：强调色高亮 + 徽标，用于 AI 概念项
  - 图标：默认渲染 item.icon（iconfont 类名），可用 #icon 作用域插槽自定义（内联 SVG 等）

  ========== 使用示例 ==========
  <SenroQuickSwitch :items="items" :active-key="activeKey" @change="handleChange">
    <template #icon="{ item }">
      <ModuleIcon :module="item.key" />
    </template>
  </SenroQuickSwitch>
-->
<script setup lang="ts">
defineOptions({ name: 'SenroQuickSwitch' })

import { computed, onBeforeUnmount, ref, watch } from 'vue'

export interface SenroQuickSwitchItem {
  /** 唯一标识（同时用于选中态匹配） */
  key: string
  /** 展示文字 */
  label: string
  /** 是否突出显示（AI 概念项：强调色高亮 + 徽标） */
  featured?: boolean
  /** iconfont 图标类名（可选；与 #icon 插槽二选一） */
  icon?: string
}

const props = withDefaults(
  defineProps<{
    /** 切换项列表 */
    items: SenroQuickSwitchItem[]
    /** 当前选中项 key（为空时触发按钮展示占位文字） */
    activeKey?: string
    /** 未选中任何项时触发按钮的占位文字 */
    placeholder?: string
    /** 浮层 z-index（下拉档位 200~1400，默认 1200） */
    zIndex?: number
  }>(),
  {
    activeKey: '',
    placeholder: '快捷切换',
    zIndex: 1200,
  },
)

const emit = defineEmits<{
  /** 选中切换项（面板随即收起，跳转行为由业务接管） */
  change: [item: SenroQuickSwitchItem]
}>()

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
/** 面板 fixed 定位样式（由触发元素实时矩形计算） */
const panelStyle = ref<Record<string, string>>({})

/** 当前选中项（决定触发按钮文字） */
const activeItem = computed(() => props.items.find((item) => item.key === props.activeKey))

/** 面板定位：贴触发按钮下方、右缘对齐（Teleport 后挂 body，不受父级裁切） */
function updatePosition() {
  const trigger = triggerRef.value
  if (!trigger) return
  const rect = trigger.getBoundingClientRect()
  panelStyle.value = {
    position: 'fixed',
    top: `${rect.bottom + 6}px`,
    left: `${rect.right}px`,
    transform: 'translateX(-100%)',
    zIndex: String(props.zIndex),
  }
}

/** 点击触发按钮：展开 / 收起切换 */
function togglePanel() {
  open.value = !open.value
}

function handleSelect(item: SenroQuickSwitchItem) {
  open.value = false
  emit('change', item)
}

/** 外部点击关闭 */
function onDocPointerDown(event: PointerEvent) {
  const target = event.target as Node
  if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
  open.value = false
}

/** Esc 关闭 */
function onDocKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  open.value = false
}

/** 面板显示期间跟随滚动 / 缩放重算定位，并挂载外部点击 / 键盘监听 */
watch(open, (value) => {
  if (value) {
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    document.addEventListener('pointerdown', onDocPointerDown)
    document.addEventListener('keydown', onDocKeydown)
  } else {
    window.removeEventListener('scroll', updatePosition, true)
    window.removeEventListener('resize', updatePosition)
    document.removeEventListener('pointerdown', onDocPointerDown)
    document.removeEventListener('keydown', onDocKeydown)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
  document.removeEventListener('pointerdown', onDocPointerDown)
  document.removeEventListener('keydown', onDocKeydown)
})
</script>

<template>
  <div ref="triggerRef" class="senro-quick-switch">
    <button
      type="button"
      class="senro-quick-switch__trigger"
      :class="{ 'is-open': open }"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :aria-label="activeItem ? `快捷切换：当前 ${activeItem.label}` : '快捷切换'"
      @click="togglePanel"
    >
      <span class="senro-quick-switch__trigger-text">{{ activeItem?.label || placeholder }}</span>
      <!-- 下拉箭头：展开时旋转 180° -->
      <svg
        class="senro-quick-switch__arrow"
        viewBox="0 0 24 24"
        width="14"
        height="14"
        aria-hidden="true"
      >
        <path
          d="m6 9 6 6 6-6"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <Teleport to="body">
      <Transition name="senro-quick-switch-drop">
        <div
          v-if="open"
          ref="panelRef"
          class="senro-quick-switch__panel"
          :style="panelStyle"
          role="listbox"
          aria-label="快捷切换面板"
        >
          <button
            v-for="item in items"
            :key="item.key"
            type="button"
            class="senro-quick-switch__option"
            :class="{
              'senro-quick-switch__option--active': item.key === activeKey,
              'senro-quick-switch__option--featured': item.featured,
            }"
            role="option"
            :aria-selected="item.key === activeKey"
            @click="handleSelect(item)"
          >
            <span class="senro-quick-switch__option-icon">
              <slot name="icon" :item="item">
                <i v-if="item.icon" class="iconfont" :class="item.icon" aria-hidden="true" />
              </slot>
            </span>
            <span class="senro-quick-switch__option-label">{{ item.label }}</span>
            <!-- 突出项徽标（AI 概念） -->
            <span v-if="item.featured" class="senro-quick-switch__badge">AI</span>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.senro-quick-switch {
  position: relative;
  display: inline-flex;
}

.senro-quick-switch__trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--size-6);
  height: var(--size-32);
  padding: 0 var(--size-12);
  border: var(--border-1) solid var(--glass-border);
  border-radius: var(--radius-md);
  background: var(--glass-bg-strong);
  color: var(--main-text);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  cursor: pointer;
  /* 突出：常显淡主题光晕（puffseed：主色光晕随主题 Token 联动，特色主题下呈对应主题色） */
  box-shadow: 0 0 var(--size-12) color-mix(in srgb, var(--primary, #0a84ff) 22%, transparent);
  transition:
    color var(--dur-fast) var(--ease-apple),
    border-color var(--dur-fast) var(--ease-apple),
    background var(--dur-fast) var(--ease-apple),
    box-shadow var(--dur-fast) var(--ease-apple);

  /* 动态环绕光环：conic 流光沿描边外圈旋转（角度变量动画，老浏览器回退为静态光环） */
  &::before {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: inherit;
    padding: 2px;
    background: conic-gradient(
      from var(--senro-qs-ring-angle, 0deg),
      transparent 0deg,
      transparent 190deg,
      color-mix(in srgb, var(--primary, #0a84ff) 30%, transparent) 250deg,
      var(--primary) 325deg,
      var(--accent) 360deg
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    mask-composite: exclude;
    animation: senro-quick-switch-orbit 3.2s linear infinite;
    opacity: 0.7;
    pointer-events: none;
    transition: opacity var(--dur-fast) var(--ease-apple);
  }

  &:hover {
    color: var(--primary);
    border-color: var(--primary-border);
    box-shadow: 0 0 var(--size-20) color-mix(in srgb, var(--primary, #0a84ff) 40%, transparent);

    &::before {
      opacity: 1;
    }
  }

  &.is-open {
    color: var(--primary);
    border-color: var(--primary-border);
    background: var(--primary-bg);
    box-shadow: 0 0 var(--size-20) color-mix(in srgb, var(--primary, #0a84ff) 40%, transparent);

    &::before {
      opacity: 1;
    }
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

/* 环绕角度变量：注册为 <angle> 才能参与动画（不支持时光环静止仍可见） */
@property --senro-qs-ring-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

@keyframes senro-quick-switch-orbit {
  to {
    --senro-qs-ring-angle: 360deg;
  }
}

.senro-quick-switch__arrow {
  flex-shrink: 0;
  transition: transform var(--dur-fast) var(--ease-apple);

  .is-open & {
    transform: rotate(180deg);
  }
}

.senro-quick-switch__panel {
  /* puffseed：宽度贴合最宽选项内容（AI社群含 AI 徽标），不再固定撑到 176px 导致右侧大片留白 */
  width: max-content;
  min-width: 148px;
  padding: var(--size-8);
  border: var(--border-1) solid var(--glass-border);
  border-radius: var(--radius-md);
  /* 浮层比卡片高一档表面色 */
  background: var(--surface-raised);
  box-shadow: var(--shadow-md);
}

.senro-quick-switch__option {
  display: flex;
  align-items: center;
  /* puffseed：图标与文字间距放宽一档——扳手等满框图形图标视觉上贴字，统一 10px 保证呼吸感 */
  gap: var(--size-10);
  width: 100%;
  /* puffseed：选项统一 32px 高（与触发按钮同档），垂直留白由高度承载 */
  height: var(--size-32);
  padding: 0 var(--size-12);
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--main-text);
  font-family: inherit;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: left;
  cursor: pointer;
  transition:
    background var(--dur-fast) var(--ease-apple),
    color var(--dur-fast) var(--ease-apple);

  &:hover {
    background: var(--hover);
    color: var(--primary);
  }

  &--active {
    background: var(--primary-bg);
    color: var(--primary);
  }

  /* puffseed：相邻选项间留出 8px 垂直间隙——hover / 激活背景块之间保持清晰分隔 */
  & + & {
    margin-top: var(--size-8);
  }

  /* 突出项（AI 概念）：强调色高亮 */
  &--featured {
    color: var(--primary);

    .senro-quick-switch__option-icon {
      color: var(--primary);
      /* AI 概念图标：轻微光晕突出显示 */
      filter: drop-shadow(0 0 4px var(--primary-border));
    }
  }

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
}

.senro-quick-switch__option-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--wh-16);
  height: var(--wh-16);
  color: var(--main-text);
  font-size: var(--wh-16);
  line-height: 1;
  transition: color var(--dur-fast) var(--ease-apple);

  svg {
    width: 100%;
    height: 100%;
  }
}

.senro-quick-switch__option-label {
  flex: 1;
  min-width: 0;
}

.senro-quick-switch__badge {
  flex-shrink: 0;
  padding: 0 var(--size-6);
  border-radius: var(--radius-sm);
  background: var(--primary);
  color: #fff;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  letter-spacing: 0.04em;
}

/* 下拉展开 / 收起过渡 */
.senro-quick-switch-drop-enter-active,
.senro-quick-switch-drop-leave-active {
  transition:
    opacity var(--dur-fast) var(--ease-apple),
    transform var(--dur-fast) var(--ease-apple);
}

.senro-quick-switch-drop-enter-from,
.senro-quick-switch-drop-leave-to {
  opacity: 0;
  transform: translateX(-100%) translateY(-4px) !important;
}

/* 减少动效偏好：环绕光环静止（保留静态光环的突出效果） */
@media (prefers-reduced-motion: reduce) {
  .senro-quick-switch__trigger::before {
    animation: none;
  }
}
</style>
