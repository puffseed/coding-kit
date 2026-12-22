<!--
  业务说明：桌面端标题条（无框窗口的自定义标题栏；Tauri 2 版）
  - 整条为拖拽区（data-tauri-drag-region），右侧窗口控制按钮为可点击子元素
  - 仅桌面端（window.desktop 桥存在）渲染；纯 Web 环境不占布局空间
-->
<template>
  <div
    v-if="isDesktop"
    class="desktop-titlebar"
    data-tauri-drag-region
    @dblclick="onTitleBarDblClick($event, toggleMaximize)"
  >
    <span class="desktop-titlebar__brand" data-tauri-drag-region>普菲森德 · coding-kit 文档预览</span>
    <span class="desktop-titlebar__spacer" data-tauri-drag-region />
    <span class="desktop-titlebar__divider" data-tauri-drag-region aria-hidden="true" />
    <div class="desktop-titlebar__controls">
      <button type="button" class="desktop-titlebar__btn" aria-label="最小化" @click="minimize">
        <AppIcon name="winMinimize" :size="14" :stroke-width="2" />
      </button>
      <button
        type="button"
        class="desktop-titlebar__btn"
        :aria-label="isMaximized ? '还原' : '最大化'"
        @click="toggleMaximize"
      >
        <AppIcon name="winMaximize" v-if="!isMaximized" :size="14" :stroke-width="2" />
        <AppIcon name="winRestore" v-else :size="14" :stroke-width="2" />
      </button>
      <button type="button" class="desktop-titlebar__btn desktop-titlebar__btn--close" aria-label="关闭" @click="close">
        <AppIcon name="x" :size="14" :stroke-width="2" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppIcon from '@/components/AppIcon.vue'
import { onTitleBarDblClick, useDesktopWindow } from '@/composables/useDesktopWindow'

const { isDesktop, isMaximized, minimize, toggleMaximize, close } = useDesktopWindow()
</script>

<style lang="scss" scoped>
.desktop-titlebar {
  position: relative;
  z-index: 200;
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 var(--size-8) 0 var(--size-16);
  background: var(--surface);
  border-bottom: var(--solid);
  user-select: none;
  flex-shrink: 0;
}

.desktop-titlebar__brand {
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  font-weight: 600;
}

.desktop-titlebar__spacer {
  flex: 1;
}

.desktop-titlebar__divider {
  width: var(--border-1);
  height: 16px;
  margin-right: var(--size-8);
  background: var(--border);
  flex-shrink: 0;
}

.desktop-titlebar__controls,
.desktop-titlebar__btn {
  cursor: default;
}

.desktop-titlebar__controls {
  display: flex;
  align-items: center;
  gap: var(--size-4);
}

.desktop-titlebar__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--size-28, 28px);
  height: var(--size-28, 28px);
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--secondary-text);
  cursor: pointer;
  transition: background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover {
    background: var(--fill);
    color: var(--main-text);
  }

  &--close:hover {
    background: var(--error, #e5484d);
    color: #fff;
  }
}
</style>
