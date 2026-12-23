<!--
  业务说明：coding-ui · 反馈提示【DeviceHint】设备适配提示（页面进入移动端 / 平板端尺寸时全屏遮罩提示）
  - 断点：< tablet-min（缺省 768，移动端「小屏设备」）/ [tablet-min, desktop-min)（缺省 768–1023，平板「平板设备」）/
    ≥ desktop-min（缺省 1024，桌面不提示）；实时监测（matchMedia change + resize rAF），跨档位即时切换 / 撤下
  - 视觉：动态渐变底 + 漂浮光斑、渐变圆盘图标呼吸光晕 + 悬浮、卡片分层入场；prefers-reduced-motion 全部静默
  - 缺省不可关闭（遮罩语义，参考 LocalOrator ViewportHint）；文案 / 标题 / 断点 / 层级经 props 覆盖；
    force-show 供预览与测试在桌面档强制展示
  - 网页端与桌面客户端通用（桌面客户端缩窄窗口同样生效）

  ========== 使用示例 ==========
  <SeedDeviceHint />                                        <!-- 缺省断点与文案 -->
  <SeedDeviceHint mobile-title="手机浏览" :tablet-min="640" :desktop-min="1280" />
-->
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'SeedDeviceHint' })

const props = withDefaults(
  defineProps<{
    /** 移动端档提示标题（缺省「小屏设备」） */
    mobileTitle?: string
    /** 平板档提示标题（缺省「平板设备」） */
    tabletTitle?: string
    /** 移动端档提示文案（缺省通用文案，不点名业务） */
    mobileText?: string
    /** 平板档提示文案（缺省通用文案） */
    tabletText?: string
    /** 平板档下限（< 该宽度为移动端） */
    tabletMin?: number
    /** 桌面档下限（≥ 该宽度不提示） */
    desktopMin?: number
    /** 遮罩层级（缺省 9999，覆盖页面全部内容） */
    zIndex?: number
    /** 强制展示（预览 / 测试用；忽略档位判定） */
    forceShow?: boolean
    /** 静态卡形态（预览 / 文档用）：指定 'mobile' | 'tablet' 仅渲染提示卡片本身，不渲染全屏遮罩、不参与档位判定 */
    staticKind?: 'mobile' | 'tablet'
  }>(),
  {
    mobileTitle: '小屏设备',
    tabletTitle: '平板设备',
    mobileText: '当前为小屏设备：页面面向桌面布局设计，建议在电脑端（网页浏览器或桌面客户端）中使用获得完整体验。',
    tabletText: '当前为平板尺寸：页面布局可能受限，建议在电脑端（网页浏览器或桌面客户端）中获得完整体验。',
    tabletMin: 768,
    desktopMin: 1024,
    zIndex: 9999,
    forceShow: false,
    staticKind: undefined,
  },
)

type ViewportKind = 'mobile' | 'tablet' | 'desktop'

const kind = ref<ViewportKind>('desktop')

function resolveKind(width: number): ViewportKind {
  if (width < props.tabletMin) return 'mobile'
  if (width < props.desktopMin) return 'tablet'
  return 'desktop'
}

const visible = computed(() => Boolean(props.staticKind) || props.forceShow || kind.value !== 'desktop')

/** 展示档位：static-kind 指定静态卡档位；force-show 在桌面档强制按移动端文案展示（预览口径）；真实档位照常联动 */
const displayKind = computed<ViewportKind>(() => {
  if (props.staticKind) return props.staticKind
  return props.forceShow && kind.value === 'desktop' ? 'mobile' : kind.value
})
const title = computed(() => (displayKind.value === 'mobile' ? props.mobileTitle : props.tabletTitle))
const text = computed(() => (displayKind.value === 'mobile' ? props.mobileText : props.tabletText))

function syncKind() {
  kind.value = resolveKind(window.innerWidth)
}

/** 实时监测：拖拽浏览器尺寸跨档位（含升入桌面档撤下遮罩）即时刷新 */
let resizeRaf = 0

function onViewportResize() {
  if (resizeRaf) return
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0
    syncKind()
  })
}

const tabletQuery = computed(() => `(max-width: ${props.desktopMin - 1}px)`)
const mobileQuery = computed(() => `(max-width: ${props.tabletMin - 1}px)`)

function onMediaChange() {
  syncKind()
}

onMounted(() => {
  syncKind()
  window.matchMedia(tabletQuery.value).addEventListener('change', onMediaChange)
  window.matchMedia(mobileQuery.value).addEventListener('change', onMediaChange)
  window.addEventListener('resize', onViewportResize)
})

onBeforeUnmount(() => {
  window.matchMedia(tabletQuery.value).removeEventListener('change', onMediaChange)
  window.matchMedia(mobileQuery.value).removeEventListener('change', onMediaChange)
  window.removeEventListener('resize', onViewportResize)
  if (resizeRaf) cancelAnimationFrame(resizeRaf)
})
</script>

<template>
  <!-- 静态卡形态（预览 / 文档）：仅渲染提示卡片本身，不渲染遮罩、不参与档位判定 -->
  <div
    v-if="staticKind"
    class="senro-device-hint__card senro-device-hint__card--static"
    :aria-label="title"
  >
    <div class="senro-device-hint__icon" aria-hidden="true">
      <span class="senro-device-hint__icon-halo" />
      <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="7" y="2.5" width="10" height="19" rx="2" />
        <path d="M10.5 19h3" />
        <path d="M2.5 8.5 1 7M2.5 12h-1.6M21.5 8.5 23 7M21.5 12h1.6" />
      </svg>
    </div>
    <h2 class="senro-device-hint__title">{{ title }}</h2>
    <p class="senro-device-hint__text">{{ text }}</p>
  </div>

  <Transition v-else name="senro-device-hint">
    <div
      v-if="visible"
      class="senro-device-hint"
      role="dialog"
      aria-modal="true"
      aria-label="设备适配提示"
      :style="{ zIndex }"
    >
      <!-- 背景装饰：渐变呼吸 + 漂浮光斑 -->
      <div class="senro-device-hint__backdrop" aria-hidden="true">
        <span class="senro-device-hint__orb senro-device-hint__orb--a" />
        <span class="senro-device-hint__orb senro-device-hint__orb--b" />
        <span class="senro-device-hint__orb senro-device-hint__orb--c" />
        <span class="senro-device-hint__orb senro-device-hint__orb--d" />
      </div>

      <div class="senro-device-hint__card">
        <div class="senro-device-hint__icon" aria-hidden="true">
          <span class="senro-device-hint__icon-halo" />
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <rect x="7" y="2.5" width="10" height="19" rx="2" />
            <path d="M10.5 19h3" />
            <path d="M2.5 8.5 1 7M2.5 12h-1.6M21.5 8.5 23 7M21.5 12h1.6" />
          </svg>
        </div>
        <h2 class="senro-device-hint__title">{{ title }}</h2>
        <p class="senro-device-hint__text">{{ text }}</p>
      </div>
    </div>
  </Transition>
</template>

<style lang="scss" scoped>
/* ===== 全屏遮罩：动态渐变底 + 漂浮光斑 ===== */
.senro-device-hint {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--size-24, 24px);
  overflow: hidden;
  background: linear-gradient(135deg, #eef4ff 0%, #f3f0ff 45%, #eefaf6 100%);
  background-size: 200% 200%;
  animation: senro-device-hint-gradient 14s ease-in-out infinite;
}

@keyframes senro-device-hint-gradient {
  0%,
  100% {
    background-position: 0% 40%;
  }
  50% {
    background-position: 100% 60%;
  }
}

/* 漂浮光斑：品牌色系柔和光晕，慢速漂移 */
.senro-device-hint__backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.senro-device-hint__orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
  opacity: 0.5;
  animation: senro-device-hint-float 16s ease-in-out infinite;

  &--a {
    top: 8%;
    left: 12%;
    width: 180px;
    height: 180px;
    background: radial-gradient(circle, rgb(56 130 246 / 28%) 0%, rgb(56 130 246 / 0%) 70%);
  }

  &--b {
    top: 60%;
    left: 4%;
    width: 140px;
    height: 140px;
    background: radial-gradient(circle, rgb(19 194 194 / 26%) 0%, rgb(19 194 194 / 0%) 70%);
    animation-delay: -5s;
    animation-duration: 20s;
  }

  &--c {
    top: 12%;
    right: 10%;
    width: 150px;
    height: 150px;
    background: radial-gradient(circle, rgb(124 96 246 / 24%) 0%, rgb(124 96 246 / 0%) 70%);
    animation-delay: -9s;
    animation-duration: 18s;
  }

  &--d {
    bottom: 6%;
    right: 16%;
    width: 200px;
    height: 200px;
    background: radial-gradient(circle, rgb(240 138 93 / 20%) 0%, rgb(240 138 93 / 0%) 70%);
    animation-delay: -12s;
    animation-duration: 22s;
  }
}

@keyframes senro-device-hint-float {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(26px, -22px) scale(1.08);
  }
  66% {
    transform: translate(-18px, 16px) scale(0.95);
  }
}

/* ===== 提示卡片：分层入场 ===== */
.senro-device-hint__card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-14, 14px);
  max-width: 440px;
  /* 显式像素兜底：遮罩挂在根层，个别 --size-* token 缺失时 padding 退化为 0 会让正文贴边 */
  padding: 32px 28px 28px;
  border: var(--border-1, 1px) solid rgb(255 255 255 / 85%);
  border-radius: var(--radius-xl, 20px);
  background: rgb(255 255 255 / 92%);
  box-shadow:
    0 12px 48px rgb(30 64 175 / 12%),
    0 2px 8px rgb(30 64 175 / 6%);
  backdrop-filter: blur(8px);
  text-align: center;
  animation: senro-device-hint-card-in 0.6s cubic-bezier(0.22, 1.2, 0.36, 1) both;

  /* 静态卡形态：随宿主容器布局，无入场动画 */
  &--static {
    width: 100%;
    animation: none;
  }
}

@keyframes senro-device-hint-card-in {
  from {
    opacity: 0;
    transform: translateY(28px) scale(0.94);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 图标：渐变圆盘 + 呼吸光晕 + 轻微悬浮 */
.senro-device-hint__icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary, #1677ff) 0%, #13c2c2 100%);
  color: #ffffff;
  box-shadow: 0 10px 28px rgb(22 119 255 / 35%);
  animation:
    senro-device-hint-card-in 0.6s cubic-bezier(0.22, 1.2, 0.36, 1) both,
    senro-device-hint-bob 4.5s ease-in-out 0.7s infinite;
}

@keyframes senro-device-hint-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.senro-device-hint__icon-halo {
  position: absolute;
  inset: -10px;
  border-radius: 50%;
  border: 2px solid rgb(22 119 255 / 35%);
  animation: senro-device-hint-halo 2.4s ease-out infinite;
}

@keyframes senro-device-hint-halo {
  0% {
    transform: scale(0.9);
    opacity: 0.9;
  }
  100% {
    transform: scale(1.45);
    opacity: 0;
  }
}

/* 标题 / 正文：错峰浮现 */
.senro-device-hint__title {
  margin: 0;
  color: var(--title, #1a1a1a);
  font-size: var(--fs-20, 20px);
  line-height: 1.4;
  font-weight: 700;
  letter-spacing: 0.04em;
  animation: senro-device-hint-rise 0.55s ease 0.18s both;
}

.senro-device-hint__text {
  margin: 0;
  max-width: 340px;
  padding: 0 6px;
  color: var(--secondary-text, #666);
  font-size: var(--fs-14, 14px);
  line-height: var(--lh-24, 24px);
  animation: senro-device-hint-rise 0.55s ease 0.32s both;
}

@keyframes senro-device-hint-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 遮罩出入场 */
.senro-device-hint-enter-active,
.senro-device-hint-leave-active {
  transition: opacity var(--dur-base, 0.24s) ease;
}

.senro-device-hint-enter-from,
.senro-device-hint-leave-to {
  opacity: 0;
}

/* 减少动效偏好：全部静默 */
@media (prefers-reduced-motion: reduce) {
  .senro-device-hint,
  .senro-device-hint__orb,
  .senro-device-hint__card,
  .senro-device-hint__icon,
  .senro-device-hint__icon-halo,
  .senro-device-hint__title,
  .senro-device-hint__text {
    animation: none !important;
  }
}
</style>
