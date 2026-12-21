<!--
  业务说明：桌面端标题条（无框窗口的自定义标题栏；移植自 LocalOrator DesktopTitleBar）
  - 整条为拖拽区（-webkit-app-region: drag），右侧窗口控制按钮 no-drag
  - 仅桌面端（window.desktop 桥存在）渲染；纯 Web 环境不占布局空间
-->
<template>
  <div v-if="isDesktop" class="desktop-titlebar" @dblclick="onTitleBarDblClick($event, toggleMaximize)">
    <span class="desktop-titlebar__brand">普菲森德 · coding-kit 文档预览</span>
    <span class="desktop-titlebar__spacer" />
    <span class="desktop-titlebar__divider" aria-hidden="true" />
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
  -webkit-app-region: drag;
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
  -webkit-app-region: no-drag;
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
