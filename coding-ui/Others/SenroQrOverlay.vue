<!--
  业务说明：coding-ui · 全局【二维码弹窗】组件（可跨项目复用）
  - 通过 v-model 控制显隐；自建 Teleport 弹窗壳（不依赖业务仓 Dialog）
  - 无标题栏：关闭按钮悬浮在内容区右上角
  - 弹窗宽度跟随图片自适应（fit-content）
  - src / tip / ariaLabel 均由业务传入（组件不内置站点二维码配置）

  ========== 使用示例 ==========
  <SenroQrOverlay v-model="open" :src="qr.src" :tip="qr.tip" :aria-label="qr.ariaLabel" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroQrOverlay' })

import { onUnmounted, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 二维码图片地址（必填才有意义） */
    src?: string
    /** 图片下方提示文案（空则不展示） */
    tip?: string
    /** 无障碍标签 */
    ariaLabel?: string
  }>(),
  {
    src: '',
    tip: '',
    ariaLabel: '二维码',
  },
)

const visible = defineModel<boolean>({ default: false })

function close() {
  visible.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && visible.value) close()
}

watch(
  visible,
  (open) => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = open ? 'hidden' : ''
    if (open) window.addEventListener('keydown', onKeydown)
    else window.removeEventListener('keydown', onKeydown)
  },
  { immediate: true },
)

onUnmounted(() => {
  if (typeof document !== 'undefined') document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="senro-qr-overlay"
      role="dialog"
      aria-modal="true"
      :aria-label="ariaLabel"
      @click.self="close"
    >
      <div class="senro-qr-overlay__panel">
        <button type="button" class="senro-qr-overlay__close" aria-label="关闭" @click="close">
          <SenroCloseIcon />
        </button>
        <div class="senro-qr-overlay__body">
          <img v-if="src" :src="src" :alt="ariaLabel" class="senro-qr-overlay__image" />
          <p v-if="tip" class="senro-qr-overlay__tip">{{ tip }}</p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style lang="scss" scoped>
.senro-qr-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-16);
  /* puffseed：遮罩层走主题 Token（--overlay），随外观体系统一维护 */
  background: var(--overlay, rgba(0, 0, 0, 0.45));
}

.senro-qr-overlay__panel {
  position: relative;
  width: fit-content;
  max-width: 100%;
  border-radius: var(--radius-md);
  background: var(--surface);
  box-shadow: var(--shadow-lg);
}

.senro-qr-overlay__close {
  position: absolute;
  top: var(--size-8);
  right: var(--size-8);
  z-index: 1;
  display: inline-flex;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.senro-qr-overlay__body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: var(--size-16);
}

.senro-qr-overlay__image {
  display: block;
  width: auto;
  height: auto;
  max-width: min(280px, calc(100vw - 64px));
  max-height: min(70vh, 560px);
  object-fit: contain;
  border-radius: var(--radius-sm);
}

.senro-qr-overlay__tip {
  margin: var(--size-12) 0 0;
  color: var(--main-text);
  font-size: var(--fs-14);
  line-height: var(--lh-22);
  text-align: center;
}
</style>
