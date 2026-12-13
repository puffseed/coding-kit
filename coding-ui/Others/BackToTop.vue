<!--
  业务说明：返回顶部组件
  - 页面滚动超过 300px 时显示（传入 target 时监听指定滚动容器）
 - 复用全局 Button 组件圆角胶囊（variant="pearl" + primary，Pearl 玻璃质感；纯图标 1:1）
  - 图标 / 「置顶」文字二选一渲染（悬停切换，触屏端文字常显），
    确保按钮内任意时刻只有一个 flex 子项，图标恒居圆心（不依赖 display:none 级联）
  - 固定定位在右下角，点击后平滑滚动到页面顶部
-->
<script setup lang="ts">
defineOptions({ name: 'BackToTop' })

import { computed, onMounted, onUnmounted, ref, watch, type PropType } from 'vue'

/** 滚动监听目标：缺省监听 window（整页滚动）；传入滚动容器元素时改为容器内滚动 */
const props = defineProps({
  target: { type: Object as PropType<HTMLElement | null>, default: null },
  /** 右侧定位偏移（可选）：页面存在右侧固定栏（如帮助文档目录栏）时让位，避免按钮压在固定栏上 */
  right: { type: String, default: '' },
})

/** 是否显示按钮 */
const visible = ref(false)

/** 是否处于悬停（悬停时图标切换为「置顶」文字） */
const hovering = ref(false)

/** 设备是否支持悬停（触屏端不支持，文字常显） */
const canHover = ref(true)

/** 当前渲染文字（而非图标） */
const showText = computed(() => hovering.value || !canHover.value)

let hoverQuery: MediaQueryList | null = null
function onHoverQueryChange(e: MediaQueryListEvent) {
  canHover.value = e.matches
}

function scrollToTop() {
  if (props.target) {
    props.target.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
    return
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
}

function onScroll() {
  visible.value = (props.target ? props.target.scrollTop : window.scrollY) > 300
}

/** 绑定 / 解绑滚动监听（target 变化时切换监听对象） */
function bindScroll(el: HTMLElement | null) {
  if (el) el.addEventListener('scroll', onScroll, { passive: true })
  else window.addEventListener('scroll', onScroll, { passive: true })
}

function unbindScroll(el: HTMLElement | null) {
  if (el) el.removeEventListener('scroll', onScroll)
  else window.removeEventListener('scroll', onScroll)
}

watch(
  () => props.target,
  (next, prev) => {
    unbindScroll(prev ?? null)
    bindScroll(next ?? null)
    onScroll()
  },
)

onMounted(() => {
  bindScroll(props.target)
  // puffseed：悬停能力探测——触屏端（hover: none）文字常显，避免只剩无说明的图标
  hoverQuery = window.matchMedia('(hover: hover)')
  canHover.value = hoverQuery.matches
  hoverQuery.addEventListener('change', onHoverQueryChange)
})

onUnmounted(() => {
  unbindScroll(props.target)
  hoverQuery?.removeEventListener('change', onHoverQueryChange)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <!-- 返回顶部：按钮组件圆角胶囊（Pearl 质感），图标与文字二选一渲染保证居中 -->
      <Button
        v-if="visible"
        type="primary"
        class="back-to-top"
        :style="right ? { right } : undefined"
        aria-label="返回顶部"
        @click="scrollToTop"
        @mouseenter="hovering = true"
        @mouseleave="hovering = false"
        variant="pearl"
      >
        <!-- 悬停 / 触屏：文字态 -->
        <template v-if="showText" #default>
          <span class="back-to-top__text">置顶</span>
        </template>
        <!-- 默认：图标态（内联 SVG，16px 定界精确居中） -->
        <template v-else #icon>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="M12 19V5m0 0-6 6m6-6 6 6"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </template>
      </Button>
    </Transition>
  </Teleport>
</template>

<style lang="scss" scoped>
/* 定位；按钮本体样式（胶囊、玻璃光影、悬停、按压）全部由 Button 组件提供 */
.back-to-top {
  position: fixed;
  right: var(--size-12);
  bottom: 66px;
  z-index: 90;
}

.back-to-top__text {
  font-size: var(--fs-10);
  line-height: 1;
  white-space: nowrap;
}

@media (max-width: 640px) {
  .back-to-top {
    right: var(--size-16);
    bottom: calc(var(--size-16) + env(safe-area-inset-bottom, var(--size-0)));
  }
}

/* 淡入淡出过渡 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
