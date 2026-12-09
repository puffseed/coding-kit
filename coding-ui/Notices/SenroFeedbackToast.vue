<!--
  业务说明：全局【反馈提示】组件（coding-ui，右下角轻提示 Toast）
  - 用途：复制成功 / 下载完成等轻量操作反馈，右下角深色毛玻璃胶囊（移动端底部居中）
  - 用法：应用根（app.vue）挂载一次 <SenroFeedbackToast />，业务侧调用 useFeedbackToast().notify('文案')
  - 交互：默认 2 秒自动收起；连续 notify 重新计时；Teleport 到 body 避免父级 transform / overflow 影响

  ========== 使用示例 ==========
  // 根组件挂载一次：
  <SenroFeedbackToast :duration="2000" />
  // 业务侧触发：
  const { notify } = useFeedbackToast()
  notify('菡茜 #4C8DAE 复制成功！')
-->
<script lang="ts">
/**
 * 全局【反馈提示】组合式（内联于本组件普通 <script> 块，随组件导入即生效）
 * - notify 写入文案并自增序号，由组件监听序号触发动画与自动收起
 * - 模块级共享状态：应用根挂载一次本组件后，任意处调用 notify 即可触发
 * - 只由用户交互写入，SSR 期间不产生内容，模块级状态安全
 */
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'

/** 提示文案 */
const message = ref('')
/** 通知序号：每次调用自增，用于触发重复同文案时的动画 */
const seq = ref(0)

export interface FeedbackToastApi {
  /** 提示文案 */
  message: Ref<string>
  /** 通知序号 */
  seq: Ref<number>
  /** 触发一条反馈提示（默认自动消失，时长由组件 duration 决定） */
  notify: (text: string) => void
}

export function useFeedbackToast(): FeedbackToastApi {
  function notify(text: string): void {
    message.value = text
    seq.value += 1
  }

  return { message, seq, notify }
}
</script>

<script setup lang="ts">
defineOptions({ name: 'SenroFeedbackToast' })

const props = withDefaults(
  defineProps<{
    /** 提示停留时长（毫秒） */
    duration?: number
  }>(),
  {
    duration: 2000,
  },
)

const { message, seq } = useFeedbackToast()

const visible = ref(false)
const text = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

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
    <div class="senro-feedback-toast-root">
      <Transition name="senro-feedback-toast">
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
  right: var(--size-24);
  bottom: var(--size-24);
  /* 高于登录弹窗遮罩（3000）与二次确认弹窗（3100）：
     登录 / 保存等操作在弹窗打开期间触发的反馈提示不能被遮罩压暗遮挡 */
  z-index: 3600;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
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

.senro-feedback-toast-enter-active,
.senro-feedback-toast-leave-active {
  transition:
    opacity var(--dur-base) var(--ease-apple),
    transform var(--dur-base) var(--ease-apple);
}

.senro-feedback-toast-enter-from,
.senro-feedback-toast-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.96);
}

/* 深色外观：反转为浅色胶囊 */
:global([data-theme='dark']) .senro-feedback-toast {
  background: rgba(245, 245, 247, 0.92);
  color: #1d1d1f;
}

@media (max-width: 640px) {
  .senro-feedback-toast-root {
    right: var(--size-12);
    left: var(--size-12);
    bottom: var(--size-16);
    justify-content: center;
  }
}
</style>
