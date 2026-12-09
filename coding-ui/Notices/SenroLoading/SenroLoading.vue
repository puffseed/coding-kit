<!--
  业务说明：coding-ui · 全局【加载】组件（Loading）
  - 用途：路由切换等全局加载场景的全屏过渡层（由使用方经 v-if 控制显隐）
  - 结构（区别于进站开场 SiteIntro 的 logo + 站名 + slogan 三段式）：
    · 站名：整词双层（描边 → 填充），mask 连续从左到右揭示（避免逐字 clip-path 错开导致卡顿）
    · 字距 6px；勾勒周期 / 最短展示时效随字数自适应（同目录 senroLoadingTiming.ts）
    · 「加载中」黑色文字：整体呼吸脉动 + 三点省略号逐个闪烁
  - 可访问性：role="status" + aria-live；尊重 prefers-reduced-motion（动画关闭直接呈现完整字样）
  - 深浅色外观自动适配：遮罩 / 描边 / 文本全部引用主题 Token
  - 时效函数经 `@/coding-ui` 或 `@/coding-ui/Notices/SenroLoading` 导出，勿依赖旧旁挂路径

  ========== 使用示例 ==========
  <Transition name="fade"><SenroLoading v-if="loading" site-name="Acme" /></Transition>
  <SenroLoading v-if="loading" site-name="Acme" text="正在加载" />
  <SenroLoading v-if="loading" local site-name="MyApp" />
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveSenroLoadingTiming } from './senroLoadingTiming'

defineOptions({ name: 'SenroLoading' })

const props = withDefaults(
  defineProps<{
    /** 站名（由业务传入；跨项目复用勿写死品牌） */
    siteName?: string
    /** 加载提示文案 */
    text?: string
    /** 局部模式：absolute 铺满父容器（非整页 fixed） */
    local?: boolean
  }>(),
  {
    siteName: '',
    text: '加载中',
    local: false,
  },
)

/** 站名字数驱动的勾勒周期 / 延迟 */
const timing = computed(() => resolveSenroLoadingTiming(props.siteName))

/**
 * 手写揭示样式变量：整词一条连续 mask 扫过（匀速），填充略滞后于描边。
 * 用 linear 消除 ease 在中段减速造成的「一顿一顿」感。
 */
const writeStyle = computed(() => {
  const { delayMs, cycleMs } = timing.value
  // 描边约占周期 58%，填充从 32% 处接入，两条带都匀速扫完
  const strokeDur = Math.round(cycleMs * 0.58)
  const fillDur = Math.round(cycleMs * 0.5)
  const fillDelay = delayMs + Math.round(cycleMs * 0.32)
  return {
    '--stroke-dur': `${strokeDur}ms`,
    '--stroke-delay': `${delayMs}ms`,
    '--fill-dur': `${fillDur}ms`,
    '--fill-delay': `${fillDelay}ms`,
  }
})
</script>

<template>
  <div
    class="senro-loading"
    :class="{ 'senro-loading--local': local }"
    role="status"
    aria-live="polite"
    :aria-label="text"
    :style="writeStyle"
  >
    <div class="senro-loading__stage">
      <!-- 站名：整词连续从左到右手写揭示（描边层 → 填充层） -->
      <div
        v-if="siteName"
        class="senro-loading__name"
        role="img"
        :aria-label="siteName"
      >
        <span class="senro-loading__name-stroke" aria-hidden="true">{{ siteName }}</span>
        <span class="senro-loading__name-fill" aria-hidden="true">{{ siteName }}</span>
      </div>

      <!-- 加载文案：黑色文字，呼吸脉动 + 三点逐闪 -->
      <p class="senro-loading__text">
        {{ text }}<span class="senro-loading__dots" aria-hidden="true"><i /><i /><i /></span>
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* 全屏磨砂玻璃遮罩：盖住页头（z-index 100），低于弹窗（1000） */
.senro-loading {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--glass-bg-strong);
  backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-saturate));
  animation: senro-loading-layer-in 0.25s ease both;
}

/* 局部模式：铺满定位父容器（如文稿预览区），不盖整页 */
.senro-loading--local {
  position: absolute;
  z-index: 5;
  border-radius: inherit;
}

/* 演示舞台：站名 + 加载文案垂直居中排列 */
.senro-loading__stage {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--size-24);
  max-width: 100%;
  padding: 0 var(--size-16);
  box-sizing: border-box;
}

/* 站名容器：相对定位叠两层；字距 6px */
.senro-loading__name {
  position: relative;
  display: inline-block;
  max-width: 100%;
  font-family: var(--font-sans);
  font-size: clamp(28px, 7vw, 68px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: 6px;
  white-space: nowrap;
  color: var(--title);
  /* 末字 letter-spacing 不占尾空白 */
  padding-right: 6px;
  margin-right: -6px;
  /* 促合成层，mask 位移动画更稳 */
  transform: translateZ(0);
}

.senro-loading__name-stroke,
.senro-loading__name-fill {
  display: block;
  white-space: nowrap;
  /* 软边渐变 mask：从右往左露出，视觉连续手写，避免硬裁切卡顿感 */
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 78%, transparent 100%);
  mask-image: linear-gradient(90deg, #000 0%, #000 78%, transparent 100%);
  -webkit-mask-size: 280% 100%;
  mask-size: 280% 100%;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-position: 100% 0;
  mask-position: 100% 0;
  /* 匀速扫过：手写速度恒定，不在中段减速造成顿挫 */
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: 1;
  will-change: mask-position, -webkit-mask-position;
}

/* 描边层：先连续写出轮廓 */
.senro-loading__name-stroke {
  color: transparent;
  -webkit-text-stroke: 1.5px var(--title);
  paint-order: stroke fill;
  animation-name: senro-loading-write-mask;
  animation-duration: var(--stroke-dur);
  animation-delay: var(--stroke-delay);
}

/* 填充层：略晚接入，同样匀速从左到右填实 */
.senro-loading__name-fill {
  position: absolute;
  left: 0;
  top: 0;
  color: var(--title);
  -webkit-text-stroke: 0;
  animation-name: senro-loading-write-mask;
  animation-duration: var(--fill-dur);
  animation-delay: var(--fill-delay);
}

/* 加载文案：黑色小字 + 宽字距，整体呼吸脉动 */
.senro-loading__text {
  margin: 0;
  display: flex;
  align-items: center;
  font-size: var(--fs-14);
  letter-spacing: 0.3em;
  padding-left: 0.3em;
  color: var(--title, #1d1d1f);
  animation: senro-loading-breath 1.4s ease-in-out infinite;
}

/* 三点省略号：逐个闪烁 */
.senro-loading__dots {
  display: inline-flex;
  align-items: center;
  margin-left: var(--size-6);

  i {
    width: var(--size-4);
    height: var(--size-4);
    margin-left: var(--size-4);
    border-radius: 50%;
    background: currentcolor;
    animation: senro-loading-dot-blink 1.2s ease-in-out infinite;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

/* ===== 关键帧 ===== */

@keyframes senro-loading-layer-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 整词 mask 匀速从右滑到左 → 文字从左到右连续显现 */
@keyframes senro-loading-write-mask {
  from {
    -webkit-mask-position: 100% 0;
    mask-position: 100% 0;
  }
  to {
    -webkit-mask-position: 0% 0;
    mask-position: 0% 0;
  }
}

@keyframes senro-loading-breath {
  0%,
  100% {
    opacity: 0.55;
  }

  50% {
    opacity: 1;
  }
}

@keyframes senro-loading-dot-blink {
  0%,
  100% {
    opacity: 0.2;
    transform: translateY(0);
  }

  40% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

/* 减弱动态效果：关闭全部动画，直接呈现完整字样 */
@media (prefers-reduced-motion: reduce) {
  .senro-loading,
  .senro-loading__text,
  .senro-loading__dots i,
  .senro-loading__name-stroke,
  .senro-loading__name-fill {
    animation: none !important;
  }

  .senro-loading__name-stroke,
  .senro-loading__name-fill {
    -webkit-mask-image: none;
    mask-image: none;
  }

  .senro-loading__name-stroke {
    visibility: hidden;
  }

  .senro-loading__name-fill {
    position: static;
    color: var(--title);
  }
}

@media (max-width: 640px) {
  .senro-loading__stage {
    gap: var(--size-16);
  }
}
</style>
