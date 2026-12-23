<!--
  业务说明：coding-kit 布局骨架
  - 页头（全宽）：左侧 LOGO + 品牌文字 · 右侧外观主题入口（coding-ui Appearances 全部主题弹窗）
  - 主要内容（三栏）：左侧边栏 / 中间路由内容区 / 右侧「本页目录」（由路由页渲染）
  - 页脚（全宽）：版权信息
  - 路由：/ 首页 · /doc?doc=<key> 文档页 · /component/:category/:section? 组件分节页
-->
<template>
  <div class="help-shell">
    <DesktopTitleBar />
    <header class="help-header">
      <div class="help-header__brand" role="link" tabindex="0" aria-label="返回首页" @click="goHome" @keydown.enter="goHome">
        <SeedLogo mode="fancy" text="AGENT-CODING-KIT" class="help-header__logo" />
      </div>
      <SeedButton
        class="help-header__appearance"
        category="rounded"
        size="small"
        type="secondary"
        aria-label="切换外观主题"
        @click="appearanceVisible = true"
      >
        <template #icon>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
          </svg>
        </template>
      </SeedButton>
      <SeedAppearanceThemeDialog v-model="appearanceVisible" />
    </header>
    <div class="help">
      <AppSidebar />
      <RouterView />
    </div>
    <footer class="help-footer">
      <span class="help-footer__text">© {{ year }} 普菲森德 · AGENT-CODING-KIT</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AppSidebar from './AppSidebar.vue'
import DesktopTitleBar from '@/components/DesktopTitleBar.vue'
import { useBrowserGuard } from '@/composables/useBrowserGuard'

/** 浏览器行为守卫一次性安装（禁用浏览器放大缩小 / 网站防爬，开关见 config/browserGuard.ts） */
useBrowserGuard()

/** 页头外观主题弹窗（coding-ui Appearances） */
const appearanceVisible = ref(false)

/** 页脚版权年份 */
const year = computed(() => new Date().getFullYear())

const router = useRouter()

/** 页头品牌区点击：返回首页 */
function goHome() {
  void router.push('/')
}

/** 锁死文档级滚动，避免预览页出现窗口滚动条 */
onMounted(() => {
  document.documentElement.classList.add('help-route-lock')
  document.body.classList.add('help-route-lock')
})
onBeforeUnmount(() => {
  document.documentElement.classList.remove('help-route-lock')
  document.body.classList.remove('help-route-lock')
})
</script>

<style lang="scss" scoped>
.help-shell {
  display: flex;
  flex-direction: column;
  /* 钉死视口，不依赖 100vh 与父级百分比差值 */
  position: fixed;
  inset: 0;
  overflow: hidden;
}

/* 页头（全宽）：LOGO + 品牌文字居左 · 外观入口居右 */
.help-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  flex-shrink: 0;
  padding: 0 var(--size-12) 0 var(--size-10);
  border-bottom: var(--solid);
  background: var(--surface);
}

.help-header__brand {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  min-width: 0;
  cursor: pointer;
}

.help {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
  background: var(--bg);
}

/* 页脚（全宽）：版权信息 */
.help-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: 46px;
  border-top: var(--solid);
  background: var(--surface);
}

.help-footer__text {
  color: var(--secondary-text, var(--muted));
  font-size: var(--fs-12);
  line-height: var(--lh-20);
}
</style>

<style lang="scss">
/* 帮助路由期间禁止 html/body 出现窗口滚动条 */
html.help-route-lock,
body.help-route-lock {
  overflow: hidden !important;
  height: 100%;
}
</style>
