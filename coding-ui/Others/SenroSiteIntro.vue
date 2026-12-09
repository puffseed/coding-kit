<!--
  业务说明：进站开场动画（SiteIntro）
  - 参考 qijishow.com 进入站点的首屏开场：全屏磨砂玻璃遮罩，居中演示品牌后淡出
  - 演示时间线（总时长约 3.6s）：
  *   0.00s 遮罩淡入（0.25s）
  *   0.15s AIQ 品牌方块弹入（缩放 + 上浮，Apple 缓动）
  *   0.45s 站名「波仔椿」SVG 文本描边勾勒（1.5s，描边完成后填充渐显）
  *   2.00s slogan「一人公司 · AI 与设计」上浮淡入
  *   2.90s 遮罩整体淡出并轻微放大（0.7s），随后移除 DOM
  - 仅整页首次挂载播放一次（SPA 路由切换不重播）；刷新后重新播放
  - 尊重系统「减弱动态效果」偏好：直接跳过，不播动画
  - 深浅色外观自动适配：遮罩 / 描边 / 文本全部引用主题 Token
  - 品牌文案由 props 注入（logo / siteName / slogan），跨项目可复用
  - 跳过开场：优先 `skip` / `routeName` + `skipRouteNames`；不强制依赖 vue-router
-->
<script setup lang="ts">
defineOptions({ name: 'SenroSiteIntro' })

import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 品牌方块文案（如 AIQ） */
    logo?: string
    /** 站名（描边动画） */
    siteName?: string
    /** 标语 */
    slogan?: string
    /** 强制跳过开场（业务侧自行判定） */
    skip?: boolean
    /**
     * 当前路由 name（推荐由业务传入，避免组件硬依赖 vue-router）
     * - 与 skipRouteNames 联用
     */
    routeName?: string
    /** 跳过开场的路由 name 列表 */
    skipRouteNames?: string[]
  }>(),
  {
    logo: '',
    siteName: '',
    slogan: '',
    skip: false,
    routeName: '',
    skipRouteNames: () => [],
  },
)

/** 开场阶段：playing 演示中 → leaving 遮罩淡出 → done 已移除 */
const phase = ref<'playing' | 'leaving' | 'done'>('playing')

/** 各阶段切换的计时器（卸载时清理） */
let leaveTimer = 0
let doneTimer = 0

/** 解析当前路由名：props 优先；否则尝试读取已安装的 vue-router（无则空串） */
function resolveRouteName(): string {
  if (props.routeName) return props.routeName
  const router = getCurrentInstance()?.appContext.config.globalProperties.$router as
    | { currentRoute?: { value?: { name?: unknown } } }
    | undefined
  return String(router?.currentRoute?.value?.name || '')
}

onMounted(() => {
  if (props.skip) {
    phase.value = 'done'
    return
  }
  const name = resolveRouteName()
  if (props.skipRouteNames.includes(name)) {
    phase.value = 'done'
    return
  }
  // 减弱动态效果偏好：跳过整段开场，内容直接可见
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    phase.value = 'done'
    return
  }
  // 2.9s：遮罩开始淡出；3.6s：动画收尾后移除 DOM
  leaveTimer = window.setTimeout(() => (phase.value = 'leaving'), 2900)
  doneTimer = window.setTimeout(() => (phase.value = 'done'), 3600)
})

onBeforeUnmount(() => {
  window.clearTimeout(leaveTimer)
  window.clearTimeout(doneTimer)
})
</script>

<template>
  <div
    v-if="phase !== 'done'"
    class="site-intro"
    :class="{ 'is-leaving': phase === 'leaving' }"
    aria-hidden="true"
  >
    <div class="site-intro__stage">
      <!-- 品牌方块：与页头 LOGO 同构，开场放大居中演示 -->
      <span v-if="logo" class="site-intro__logo">{{ logo }}</span>

      <!-- 站名：SVG 文本描边勾勒 → 填充渐显（对应 qijishow 的矢量标题描边动画） -->
      <svg
        class="site-intro__name"
        viewBox="0 0 320 110"
        role="img"
        :aria-label="siteName"
      >
        <text
          class="site-intro__name-text"
          x="160"
          y="84"
          text-anchor="middle"
          textLength="272"
          lengthAdjust="spacing"
        >
          {{ siteName }}
        </text>
      </svg>

      <!-- slogan：上浮淡入 -->
      <p v-if="slogan" class="site-intro__slogan">{{ slogan }}</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 全屏磨砂玻璃遮罩：液态玻璃 Token 与页头质感统一，盖住页头（z-index 100） */
.site-intro {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--glass-bg-strong);
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  animation: intro-layer-in 0.25s ease both;

  /* 退场：整体淡出 + 轻微放大，内容从磨砂模糊中逐渐清晰呈现 */
  &.is-leaving {
    animation: intro-layer-out 0.7s var(--ease-apple) forwards;
    /* 淡出期间不再拦截交互，避免最后 0.7s 的点击落空 */
    pointer-events: none;
  }
}

/* 演示舞台：品牌方块 + 站名 + slogan 垂直居中排列 */
.site-intro__stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-24);
}

/* 品牌方块：页头 LOGO 同构放大版，缩放弹入 */
.site-intro__logo {
  box-sizing: border-box;
  width: var(--size-48);
  height: var(--size-48);
  border-radius: var(--radius-md);
  background: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--white);
  font-weight: 600;
  font-size: var(--fs-16);
  letter-spacing: 0.04em;
  padding-left: 0.04em;
  box-shadow: var(--shadow-md);
  animation: intro-logo-pop 0.55s var(--ease-apple) 0.15s both;
}

/* 站名 SVG：宽度自适应，移动端按视口收缩 */
.site-intro__name {
  width: min(72vw, 320px);
  display: block;
}

/* 站名文本：描边勾勒 → 填充渐显（两段动画按时间线接力） */
.site-intro__name-text {
  font-family: var(--font-sans);
  font-size: var(--fs-68);
  font-weight: 600;
  fill: transparent;
  stroke: var(--title);
  stroke-width: 1.5;
  /* 描边长度兜底：不小于单字轮廓周长，确保起笔前完全不可见 */
  stroke-dasharray: 400;
  stroke-dashoffset: 400;
  animation:
    intro-name-stroke 1.5s var(--ease-apple) 0.45s forwards,
    intro-name-fill 0.7s ease 1.75s forwards;
}

/* slogan：小字号宽字距灰字，上浮淡入 */
.site-intro__slogan {
  margin: 0;
  font-size: var(--fs-14);
  font-weight: 400;
  letter-spacing: 0.42em;
  padding-left: 0.42em;
  color: var(--secondary-text);
  white-space: nowrap;
  animation: intro-slogan-rise 0.6s var(--ease-out) 2s both;
}

/* ===== 关键帧 ===== */

/* 遮罩淡入 */
@keyframes intro-layer-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 遮罩淡出：轻微放大制造「推近后揭开」的层次感 */
@keyframes intro-layer-out {
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(1.04);
  }
}

/* 品牌方块弹入：缩小态 + 下移起跳，Apple 缓动自然回弹 */
@keyframes intro-logo-pop {
  from {
    opacity: 0;
    transform: scale(0.5) translateY(14px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* 站名描边勾勒：dashoffset 归零，笔画从无到有完整生长 */
@keyframes intro-name-stroke {
  to {
    stroke-dashoffset: 0;
  }
}

/* 站名填充渐显：描边完成后填色接管，描边归零保持干净字形 */
@keyframes intro-name-fill {
  to {
    fill: var(--title);
    stroke-width: 0;
  }
}

/* slogan 上浮淡入 */
@keyframes intro-slogan-rise {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 减弱动态效果：动画全部关闭，仅保留状态切换（组件层已提前移除，此处为兜底） */
@media (prefers-reduced-motion: reduce) {
  .site-intro,
  .site-intro__logo,
  .site-intro__name-text,
  .site-intro__slogan {
    animation: none !important;
  }
}

/* 移动端：站名字号收缩，slogan 字距收窄 */
@media (max-width: 640px) {
  .site-intro__stage {
    gap: var(--size-16);
  }

  .site-intro__slogan {
    letter-spacing: 0.28em;
    padding-left: 0.28em;
  }
}
</style>
