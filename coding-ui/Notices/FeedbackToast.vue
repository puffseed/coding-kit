<!--
  业务说明：全局【反馈提示】组件（coding-ui，轻提示 Toast）
  - 类型 position：top 顶部 / bottom 底部 / top-left 左上角 / top-right 右上角 / bottom-left 左下角 / bottom-right 右下角（默认）/ center 水平垂直居中
  - 用途：复制成功 / 下载完成等轻量操作反馈，深色毛玻璃胶囊
  - 用法：应用根挂载一次 <FeedbackToast />，业务侧 useFeedbackToast().notify('文案')；notify 第二参可临时覆盖位置
  - 交互：默认 2 秒自动收起；连续 notify 重新计时；Teleport 到 body 避免父级 transform / overflow 影响

  ========== 使用示例 ==========
  // 根组件挂载一次（可指定默认位置）：
  <FeedbackToast position="bottom-right" :duration="2000" />
  // 业务侧触发：
  const { notify } = useFeedbackToast()
  notify('复制成功！')
  notify('已置顶提示', 'top-right')
-->
<script lang="ts">
/**
 * 全局【反馈提示】组合式（内联于本组件普通 <script> 块，随组件导入即生效）
 * - notify 写入文案并自增序号，由组件监听序号触发动画与自动收起
 * - 模块级共享状态：应用根挂载一次本组件后，任意处调用 notify 即可触发
 * - 只由用户交互写入，SSR 期间不产生内容，模块级状态安全
 */
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/** 位置类型：顶部 / 底部 / 左上 / 右上 / 左下 / 右下 / 水平垂直居中 */
export type FeedbackToastPosition =
  | 'top'
  | 'bottom'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'center'

/** 提示文案 */
const message = ref('')
/** 通知序号：每次调用自增，用于触发重复同文案时的动画 */
const seq = ref(0)
/** 单次 notify 覆盖的位置（null 表示沿用组件 prop） */
const notifyPosition = ref<FeedbackToastPosition | null>(null)

export interface FeedbackToastApi {
  /** 提示文案 */
  message: Ref<string>
  /** 通知序号 */
  seq: Ref<number>
  /** 单次覆盖位置 */
  notifyPosition: Ref<FeedbackToastPosition | null>
  /** 触发一条反馈提示；第二参可临时覆盖位置 */
  notify: (text: string, position?: FeedbackToastPosition) => void
}

export function useFeedbackToast(): FeedbackToastApi {
  function notify(text: string, position?: FeedbackToastPosition): void {
    message.value = text
    notifyPosition.value = position ?? null
    seq.value += 1
  }

  return { message, seq, notifyPosition, notify }
}
</script>

<script setup lang="ts">
defineOptions({ name: 'FeedbackToast' })

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 提示停留时长（毫秒） */
    duration?: number
    /**
     * 位置类型：
     * top 顶部居中 / bottom 底部居中 /
     * top-left 左上角 / top-right 右上角 /
     * bottom-left 左下角 / bottom-right 右下角（默认）/
     * center 水平垂直居中
     */
    position?: FeedbackToastPosition
  }>(),
  {
    duration: 2000,
    position: 'bottom-right',
  },
)

const { message, seq, notifyPosition } = useFeedbackToast()

const visible = ref(false)
const text = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

/** 实际展示位置：单次 notify 覆盖优先，否则用组件 prop */
const resolvedPosition = computed(() => notifyPosition.value ?? props.position)

watch(seq, () => {
  if (!message.value) return
  text.value = message.value
  visible.value = true
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    visible.value = false
    timer = null
  }, props.duration)
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <Teleport to="body">
    <div
      class="senro-feedback-toast-root"
      :class="`senro-feedback-toast-root--${resolvedPosition}`"
    >
      <Transition :name="`senro-feedback-toast-${resolvedPosition}`">
        <div v-if="visible" class="senro-feedback-toast" role="status" aria-live="polite">
          <svg
            class="senro-feedback-toast__icon"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <span class="senro-feedback-toast__text">{{ text }}</span>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-feedback-toast-root {
  position: fixed;
  /* 高于登录弹窗遮罩（3000）与二次确认弹窗（3100）：
     登录 / 保存等操作在弹窗打开期间触发的反馈提示不能被遮罩压暗遮挡 */
  z-index: 3600;
  display: flex;
  pointer-events: none;
}

.senro-feedback-toast-root--top {
  top: var(--size-24);
  left: 0;
  right: 0;
  justify-content: center;
}

.senro-feedback-toast-root--bottom {
  bottom: var(--size-24);
  left: 0;
  right: 0;
  justify-content: center;
}

.senro-feedback-toast-root--top-left {
  top: var(--size-24);
  left: var(--size-24);
  justify-content: flex-start;
}

.senro-feedback-toast-root--top-right {
  top: var(--size-24);
  right: var(--size-24);
  justify-content: flex-end;
}

.senro-feedback-toast-root--bottom-left {
  bottom: var(--size-24);
  left: var(--size-24);
  justify-content: flex-start;
}

.senro-feedback-toast-root--bottom-right {
  bottom: var(--size-24);
  right: var(--size-24);
  justify-content: flex-end;
}

.senro-feedback-toast-root--center {
  inset: 0;
  align-items: center;
  justify-content: center;
}

/* 深色毛玻璃胶囊：浅色 / 深色外观下都能保持对比 */
.senro-feedback-toast {
  display: inline-flex;
  align-items: center;
  gap: var(--size-8);
  max-width: min(420px, calc(100vw - var(--size-48)));
  padding: var(--size-8) var(--size-16);
  border-radius: var(--radius-pill);
  background: rgba(28, 28, 30, 0.88);
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  box-shadow: var(--shadow-lg);
  color: #fff;
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}

.senro-feedback-toast__icon {
  flex-shrink: 0;
  /* puffseed：成功反馈图标走主题功能色 Token（--success），随外观体系统一维护 */
  color: var(--success, #30d158);
}

.senro-feedback-toast__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ===== 出场动画：随位置方向入场 ===== */
.senro-feedback-toast-top-enter-active,
.senro-feedback-toast-top-leave-active,
.senro-feedback-toast-bottom-enter-active,
.senro-feedback-toast-bottom-leave-active,
.senro-feedback-toast-top-left-enter-active,
.senro-feedback-toast-top-left-leave-active,
.senro-feedback-toast-top-right-enter-active,
.senro-feedback-toast-top-right-leave-active,
.senro-feedback-toast-bottom-left-enter-active,
.senro-feedback-toast-bottom-left-leave-active,
.senro-feedback-toast-bottom-right-enter-active,
.senro-feedback-toast-bottom-right-leave-active,
.senro-feedback-toast-center-enter-active,
.senro-feedback-toast-center-leave-active {
  transition:
    opacity var(--dur-base) var(--ease-apple),
    transform var(--dur-base) var(--ease-apple);
}

.senro-feedback-toast-top-enter-from,
.senro-feedback-toast-top-leave-to,
.senro-feedback-toast-top-left-enter-from,
.senro-feedback-toast-top-left-leave-to,
.senro-feedback-toast-top-right-enter-from,
.senro-feedback-toast-top-right-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.96);
}

.senro-feedback-toast-bottom-enter-from,
.senro-feedback-toast-bottom-leave-to,
.senro-feedback-toast-bottom-left-enter-from,
.senro-feedback-toast-bottom-left-leave-to,
.senro-feedback-toast-bottom-right-enter-from,
.senro-feedback-toast-bottom-right-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.96);
}

.senro-feedback-toast-center-enter-from,
.senro-feedback-toast-center-leave-to {
  opacity: 0;
  transform: scale(0.92);
}

/* 深色外观：反转为浅色胶囊 */
:global([data-theme='dark']) .senro-feedback-toast {
  background: rgba(245, 245, 247, 0.92);
  color: #1d1d1f;
}

@media (max-width: 640px) {
  .senro-feedback-toast-root--top-left,
  .senro-feedback-toast-root--bottom-left {
    left: var(--size-12);
  }

  .senro-feedback-toast-root--top-right,
  .senro-feedback-toast-root--bottom-right {
    right: var(--size-12);
  }

  .senro-feedback-toast-root--top,
  .senro-feedback-toast-root--top-left,
  .senro-feedback-toast-root--top-right {
    top: var(--size-16);
  }

  .senro-feedback-toast-root--bottom,
  .senro-feedback-toast-root--bottom-left,
  .senro-feedback-toast-root--bottom-right {
    bottom: var(--size-16);
  }
}
</style>
