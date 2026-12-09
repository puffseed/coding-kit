<!--
  业务说明：coding-ui · 全局【验证弹窗】组件（CaptchaDialog）
  - 用途：轻量人机校验场景（防刷 / 敏感入口验证）的独立弹窗封装
  - 结构：自建弹窗壳（Teleport + 毛玻璃遮罩 + 白色卡片 + 右上角 CloseIcon 关闭）
    + 标题 + SlideCaptcha 拼图验证；不依赖全局 Dialog，与通用弹窗相互独立
  - 交互：点击遮罩 / Esc / 关闭按钮关闭并 emit('close')；验证通过 emit('success')
  - 打开期间锁定页面滚动，关闭后恢复
  - 业务侧（解锁标识写入、页面跳转等）由使用方在 success / close 回调中自行处理

  ========== 使用示例 ==========
  <SenroCaptchaDialog v-model="visible" @success="onVerified" @close="onClosed" />
  <SenroCaptchaDialog
    v-model="visible"
    title="拖动下方滑块完成拼图"
    help-text="验证通过后 5 分钟内可直接查看简历。"
    @success="onVerified"
  />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroCaptchaDialog' })

import { onUnmounted, watch } from 'vue'

const visible = defineModel<boolean>({ default: false })

withDefaults(
  defineProps<{
    /** 弹窗标题 */
    title?: string
    /** 拼图操作说明文案（业务可传入场景化提示） */
    helpText?: string
    /** 弹窗宽度（CSS 宽度值） */
    width?: string
    /** 无障碍标签（缺省回退 title） */
    ariaLabel?: string
  }>(),
  {
    title: '拖动下方滑块完成拼图',
    helpText: '按住绿色滑块向右拖动，让拼图块与缺口完全对齐后松开即可通过。',
    width: 'min(360px, calc(100vw - var(--size-32)))',
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  /** 拼图验证通过 */
  success: []
  /** 弹窗关闭（关闭按钮 / 遮罩 / Esc） */
  close: []
}>()

/** 关闭弹窗 */
function close() {
  visible.value = false
  emit('close')
}

/** Esc 关闭（仅打开态响应） */
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && visible.value) close()
}

/** 显隐同步：打开期间锁定页面滚动并注册 Esc 监听，关闭后恢复 */
watch(
  visible,
  (open) => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) {
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="senro-captcha-dialog-fade">
      <div
        v-if="visible"
        class="senro-captcha-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="ariaLabel ?? title"
        @click.self="close"
      >
        <div class="senro-captcha-dialog__modal" :style="{ width }">
          <!-- 右上角关闭：CloseIcon 浅色类型（白色卡片场景） -->
          <SenroCloseIcon
            class="senro-captcha-dialog__close"
            :size="24"
            label="关闭对话框"
            @click="close"
          />

          <!-- 主体：标题 + 拼图验证 -->
          <div class="senro-captcha-dialog__body">
            <h2 class="senro-captcha-dialog__title">{{ title }}</h2>
            <SenroSlideCaptcha :help-text="helpText" @success="emit('success')" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
<style lang="scss" scoped>
/* 遮罩：毛玻璃强聚焦（验证场景） */
.senro-captcha-dialog {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-16);
  /* puffseed：毛玻璃轻遮罩走主题 Token（--overlay-thin），随外观体系统一维护 */
  background: var(--overlay-thin, rgba(0, 0, 0, 0.24));
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

/* 卡片：白色面板 + 大圆角 + 发丝描边 + 扩散柔和阴影 */
.senro-captcha-dialog__modal {
  position: relative;
  max-width: 100%;
  border: var(--border-1) solid var(--glass-border);
  border-radius: var(--radius-lg);
  background: var(--surface-raised);
  box-shadow: var(--shadow-lg);
}

/* 右上角关闭按钮：悬浮于内容区 */
.senro-captcha-dialog__close {
  position: absolute;
  top: var(--size-12);
  right: var(--size-12);
  z-index: 1;
}

/* 主体：统一内边距，标题右上留出关闭按钮空间 */
.senro-captcha-dialog__body {
  padding: var(--size-20);
}

.senro-captcha-dialog__title {
  margin: 0 var(--size-30) var(--size-12) 0;
  font-size: var(--fs-16);
  font-weight: 600;
  line-height: var(--lh-24);
  color: var(--title);
}

/* 遮罩淡入淡出 + 卡片轻微缩放 */
.senro-captcha-dialog-fade-enter-active,
.senro-captcha-dialog-fade-leave-active {
  transition: opacity 0.25s ease;

  .senro-captcha-dialog__modal {
    transition: transform 0.25s ease, opacity 0.25s ease;
  }
}

.senro-captcha-dialog-fade-enter-from,
.senro-captcha-dialog-fade-leave-to {
  opacity: 0;

  .senro-captcha-dialog__modal {
    transform: scale(0.96);
    opacity: 0;
  }
}

/* 移动端：遮罩内边距收紧 */
@media (max-width: 640px) {
  .senro-captcha-dialog {
    padding: var(--size-12);
  }
}
</style>
