<!--
  业务说明：coding-ui · 通用抽屉（侧滑 / 底滑面板，全局抽屉统一基座）
  - 方向（placement）：
    · left  从左往右开（左缘滑入）
    · right 从右往左开（右缘滑入，默认）
    · top   从上往下开（顶缘滑入）
    · bottom 从下往上开（底缘滑入）
  - 结构：遮罩 + 面板（页头标题 / header 插槽 + 关闭小图标 + 默认插槽内容 + 可选 footer）
  - 交互：点遮罩关闭（maskClosable）、Esc 关闭、打开时锁定页面滚动（lockScroll）
  - 层级：zIndex 对齐全站弹层档位（前台 1000 / 后台 3100 / 叠层 3200）
  - 约定：Teleport 到 body + fixed；样式走站点 Token；不写死业务

  ========== 使用示例 ==========
  <Drawer v-model="open" title="管理类型" placement="right" :z-index="3300">
    内容…
    <template #footer>
      <Button @click="open = false">完成</Button>
    </template>
  </Drawer>
-->
<script setup lang="ts">
defineOptions({ name: 'Drawer' })

import { computed, onUnmounted, useSlots, watch } from 'vue'

/** 抽屉滑入方向 */
export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom'

/** 遮罩风格：dim 半透明黑（默认）/ blur 毛玻璃 */
export type DrawerMask = 'dim' | 'blur'

const props = withDefaults(
  defineProps<{
    /** 标题（未提供 header 插槽时展示） */
    title?: string
    /** 滑入方向 */
    placement?: DrawerPlacement
    /** 面板尺寸：左右为宽度、上下为高度（CSS 值） */
    size?: string
    /** 是否展示右上角关闭按钮 */
    showClose?: boolean
    /** 点击遮罩是否关闭 */
    maskClosable?: boolean
    /** 遮罩风格 */
    mask?: DrawerMask
    /** 打开时是否锁定页面滚动 */
    lockScroll?: boolean
    /** 遮罩层级 */
    zIndex?: number
    /** 无障碍标签（缺省回退 title） */
    ariaLabel?: string
  }>(),
  {
    title: '',
    placement: 'right',
    size: '',
    showClose: true,
    maskClosable: true,
    mask: 'dim',
    lockScroll: true,
    zIndex: undefined,
    ariaLabel: undefined,
  },
)

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  close: []
}>()

const slots = useSlots()

const hasHeader = computed(() => Boolean(props.title || slots.header))
const hasFooter = computed(() => Boolean(slots.footer))

const overlayStyle = computed(() => (props.zIndex ? { zIndex: props.zIndex } : undefined))

/** 默认尺寸：左右 360px / 上下 40vh */
const resolvedSize = computed(() => {
  if (props.size) return props.size
  return props.placement === 'top' || props.placement === 'bottom' ? 'min(40vh, 420px)' : 'min(360px, 100%)'
})

const panelStyle = computed(() => {
  if (props.placement === 'left' || props.placement === 'right') {
    return { width: resolvedSize.value }
  }
  return { height: resolvedSize.value }
})

const resolvedAriaLabel = computed(() => props.ariaLabel || props.title || '抽屉')

const transitionName = computed(() => `senro-drawer-${props.placement}`)

function close() {
  visible.value = false
  emit('close')
}

function onMaskClick() {
  if (props.maskClosable) close()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && visible.value) close()
}

watch(
  visible,
  (open) => {
    if (typeof document === 'undefined') return
    if (props.lockScroll) {
      document.body.style.overflow = open ? 'hidden' : ''
    }
    if (open) {
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  if (typeof document !== 'undefined' && props.lockScroll) {
    document.body.style.overflow = ''
  }
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="senro-drawer-fade">
      <div
        v-if="visible"
        class="senro-drawer-overlay"
        :class="[
          `senro-drawer-overlay--${placement}`,
          mask === 'blur' && 'senro-drawer-overlay--blur',
        ]"
        role="dialog"
        aria-modal="true"
        :aria-label="resolvedAriaLabel"
        :style="overlayStyle"
        @click.self="onMaskClick"
      >
        <Transition :name="transitionName" appear>
          <aside
            v-if="visible"
            class="senro-drawer"
            :class="`senro-drawer--${placement}`"
            :style="panelStyle"
            @click.stop
          >
            <header v-if="hasHeader" class="senro-drawer__head">
              <div class="senro-drawer__head-main">
                <slot name="header">
                  <h3 v-if="title" class="senro-drawer__title">{{ title }}</h3>
                </slot>
              </div>
              <CloseIcon
                v-if="showClose"
                class="senro-drawer__close"
                size="small"
                label="关闭抽屉"
                :tooltip="false"
                @click="close"
              />
            </header>
            <div class="senro-drawer__body">
              <slot />
            </div>
            <footer v-if="hasFooter" class="senro-drawer__foot">
              <slot name="footer" />
            </footer>
            <CloseIcon
              v-if="!hasHeader && showClose"
              class="senro-drawer__close senro-drawer__close--floating"
              size="small"
              label="关闭抽屉"
              :tooltip="false"
              @click="close"
            />
          </aside>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  background: var(--overlay, rgba(0, 0, 0, 0.45));

  &--blur {
    background: rgba(0, 0, 0, 0.24);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
  }

  &--left {
    justify-content: flex-start;
    align-items: stretch;
  }

  &--right {
    justify-content: flex-end;
    align-items: stretch;
  }

  &--top {
    justify-content: stretch;
    align-items: flex-start;
  }

  &--bottom {
    justify-content: stretch;
    align-items: flex-end;
  }
}

.senro-drawer {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-width: 100%;
  max-height: 100%;
  background: var(--surface-raised);
  box-shadow: var(--shadow-lg);

  &--left,
  &--right {
    height: 100%;
    border: none;
  }

  &--left {
    border-right: var(--border-1) solid var(--glass-border);
  }

  &--right {
    border-left: var(--border-1) solid var(--glass-border);
  }

  &--top,
  &--bottom {
    width: 100%;
  }

  &--top {
    border-bottom: var(--border-1) solid var(--glass-border);
    border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  }

  &--bottom {
    border-top: var(--border-1) solid var(--glass-border);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
}

.senro-drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--size-12);
  flex-shrink: 0;
  padding: var(--size-16) var(--size-20);
  border-bottom: var(--line);
}

.senro-drawer__head-main {
  display: flex;
  align-items: center;
  flex: 1;
  gap: var(--size-8);
  min-width: 0;
}

.senro-drawer__title {
  margin: 0;
  font-size: var(--fs-16);
  font-weight: 600;
  line-height: var(--lh-24);
  color: var(--title);
}

.senro-drawer__close {
  flex-shrink: 0;

  &--floating {
    position: absolute;
    top: var(--size-12);
    right: var(--size-12);
    z-index: 1;
  }
}

.senro-drawer__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  /* 与 Dialog 正文一致：默认四边 16px，业务全出血时可在插槽根上 padding:0 覆盖 */
  padding: var(--size-16);
  box-sizing: border-box;
}

.senro-drawer__foot {
  display: flex;
  justify-content: flex-end;
  gap: var(--size-8);
  flex-shrink: 0;
  padding: var(--size-12) var(--size-16);
  border-top: var(--line);
}

/* 遮罩淡入 */
.senro-drawer-fade-enter-active,
.senro-drawer-fade-leave-active {
  transition: opacity 0.25s ease;
}

.senro-drawer-fade-enter-from,
.senro-drawer-fade-leave-to {
  opacity: 0;
}

/* 四向滑入 */
.senro-drawer-left-enter-active,
.senro-drawer-left-leave-active,
.senro-drawer-right-enter-active,
.senro-drawer-right-leave-active,
.senro-drawer-top-enter-active,
.senro-drawer-top-leave-active,
.senro-drawer-bottom-enter-active,
.senro-drawer-bottom-leave-active {
  transition: transform 0.28s var(--ease-apple, cubic-bezier(0.22, 1, 0.36, 1));
}

.senro-drawer-left-enter-from,
.senro-drawer-left-leave-to {
  transform: translateX(-100%);
}

.senro-drawer-right-enter-from,
.senro-drawer-right-leave-to {
  transform: translateX(100%);
}

.senro-drawer-top-enter-from,
.senro-drawer-top-leave-to {
  transform: translateY(-100%);
}

.senro-drawer-bottom-enter-from,
.senro-drawer-bottom-leave-to {
  transform: translateY(100%);
}

@media (prefers-reduced-motion: reduce) {
  .senro-drawer-fade-enter-active,
  .senro-drawer-fade-leave-active,
  .senro-drawer-left-enter-active,
  .senro-drawer-left-leave-active,
  .senro-drawer-right-enter-active,
  .senro-drawer-right-leave-active,
  .senro-drawer-top-enter-active,
  .senro-drawer-top-leave-active,
  .senro-drawer-bottom-enter-active,
  .senro-drawer-bottom-leave-active {
    transition: none;
  }
}
</style>
