<!--
  业务说明：coding-ui · 全局【封面幕布】组件
  - 用途：进入型页面的沉浸式封面（AI社群 / 轻工具市场等），左右两片幕布向两侧拉开放行正式内容
  - 能力：整幅背景壁纸（左右各持一份，拼接即完整封面）、大标题 / 标语 / 进入按钮 / 署名插槽
  - 交互：点击「进入」→ 幕布滑开 + 内容淡出，动画结束派发 leave-end（供父级切换视图）；
    开幕 / 结束前释放焦点并钉住滚动位置，避免 inert 与卸载时浏览器 scrollIntoView 导致页面上跳
  - 页脚联动（可选 syncFooter，默认 true）：幕布挂载经本组件模块级计数（普通 script 块内联），
    应用根用 useCoverCurtainVisible 隐藏页脚，避免层叠穿透；不依赖 Nuxt useState，跨项目可复用
  - 约定：open 受控；样式统一走 Token
  - 历史：原「背景光斑」层因绘制顺序只能落在右半幕布上（左半 z-index 2 遮挡、右半 z-index 1
    被其覆盖），形成右侧单侧投影缺陷，已移除；徽标（badge 胶囊）字段已下线移除

  ========== 使用示例 ==========
  <SenroCoverCurtain
    :cover="coverUrl"
    title="轻工具"
    slogan="即开即用"
    enter-text="进入工具市场"
    @enter="handleEnter"
    @leave-end="handleLeaveEnd"
  />
-->
<script lang="ts">
/**
 * 幕布挂载计数（模块级单例，内联于本组件普通 <script> 块）
 * - CoverCurtain 在 syncFooter 开启时 retain / release
 * - 应用根经 useCoverCurtainVisible 隐藏页脚，避免幕布被页脚穿透
 */
import { computed, onBeforeUnmount, onMounted, readonly, ref, watch, type ComputedRef, type DeepReadonly, type Ref } from 'vue'

const mountCount = ref(0)

/** 幕布挂载（配对 release） */
export function retainCoverCurtain(): void {
  mountCount.value += 1
}

/** 幕布卸载（兜底归零，防并发残留负数） */
export function releaseCoverCurtain(): void {
  mountCount.value = Math.max(0, mountCount.value - 1)
}

/** 当前是否有幕布处于挂载态（应用根据此隐藏页脚） */
export function useCoverCurtainVisible(): {
  count: DeepReadonly<Ref<number>>
  visible: ComputedRef<boolean>
} {
  return {
    count: readonly(mountCount),
    visible: computed(() => mountCount.value > 0),
  }
}
</script>

<script setup lang="ts">
defineOptions({ name: 'SenroCoverCurtain' })

const props = withDefaults(
  defineProps<{
    /** 是否已拉开（受控） */
    open?: boolean
    /** 背景壁纸地址（左右两片各持整幅，拼接后为完整一幅） */
    cover?: string
    /** 大标题 */
    title?: string
    /** 标语 */
    slogan?: string
    /** 署名（右下角） */
    credit?: string
    /** 进入按钮文案 */
    enterText?: string
    /** 是否展示进入按钮 */
    showEnter?: boolean
    /** 无障碍标签 */
    ariaLabel?: string
    /** 层级 */
    zIndex?: number
    /** 是否同步应用页脚显隐（跨项目可关） */
    syncFooter?: boolean
  }>(),
  {
    open: false,
    cover: '',
    title: '',
    slogan: '',
    credit: '',
    enterText: '进入',
    showEnter: true,
    ariaLabel: '封面幕布',
    zIndex: 90,
    syncFooter: true,
  },
)

const emit = defineEmits<{
  /** 用户点击进入按钮（幕布开始拉开） */
  enter: []
  /** 幕布拉开动画结束 */
  'leave-end': []
}>()

/** 幕布滑开动画时长（与 CSS transition 保持一致） */
const CURTAIN_DURATION = 1000

/** 内部拉开状态（受控 open 之外的兜底：由进入按钮直接触发） */
const leaving = ref(false)

/** 是否处于拉开状态 */
const isOpen = computed(() => props.open || leaving.value)

/** 壁纸是否就绪 */
const hasCover = computed(() => Boolean(props.cover))

/** 壁纸背景样式（未就绪时仅渐变底，避免闪现占位图） */
const wallStyle = computed(() => (props.cover ? { backgroundImage: `url(${props.cover})` } : undefined))

/** 幕布容器样式 */
const rootStyle = computed(() => ({ zIndex: String(props.zIndex) }))

/** 动画结束定时器 */
let leaveTimer: ReturnType<typeof setTimeout> | undefined

/* ===== 页脚联动：模块级计数（本组件普通 script 块内联），应用根自行订阅 ===== */
onMounted(() => {
  if (props.syncFooter) retainCoverCurtain()
})

onBeforeUnmount(() => {
  if (props.syncFooter) releaseCoverCurtain()
})

/** 幕布是否已完成拉开（动画结束后整层隐藏，避免常驻覆盖层） */
const settled = ref(false)

/**
 * 释放当前焦点：开幕时根节点会加 inert，若「进入」按钮仍持焦，浏览器会把焦点挪到页头等元素
 * 并 scrollIntoView，表现为拉开幕布后页面自动上滚；卸载前同样先失焦，避免焦点回落再跳一次
 */
function releaseFocus(): void {
  const el = document.activeElement
  if (el instanceof HTMLElement && el !== document.body) {
    el.blur()
  }
}

/** 拉开开始 / 结束：统一在此调度动画结束回调与整层隐藏 */
watch(isOpen, (open) => {
  if (leaveTimer) clearTimeout(leaveTimer)
  if (open) {
    releaseFocus()
    leaveTimer = setTimeout(() => {
      settled.value = true
      const scrollY = window.scrollY
      releaseFocus()
      emit('leave-end')
      // 父级卸载幕布后会恢复页脚 / 主容器 padding，下一帧钉回原滚动位置，避免布局跳动连带上滚
      requestAnimationFrame(() => {
        window.scrollTo(0, scrollY)
      })
    }, CURTAIN_DURATION)
  } else {
    settled.value = false
  }
})

/** 点击进入：幕布滑开并通知父级 */
function handleEnter() {
  if (isOpen.value) return
  // 先失焦再置 inert，阻断「进入」按钮失焦时的原生滚入视口
  releaseFocus()
  leaving.value = true
  emit('enter')
}

onBeforeUnmount(() => {
  if (leaveTimer) clearTimeout(leaveTimer)
})
</script>

<template>
  <div
    class="senro-curtain"
    :class="{
      'senro-curtain--open': isOpen,
      'senro-curtain--settled': settled,
      'senro-curtain--photo': hasCover,
    }"
    :style="rootStyle"
    :inert="isOpen"
    :aria-label="ariaLabel"
  >
    <!-- 左幕布：持整幅壁纸左半 -->
    <div class="senro-curtain__half senro-curtain__half--left" aria-hidden="true">
      <div class="senro-curtain__wall senro-curtain__wall--left" :style="wallStyle" />
    </div>

    <!-- 右幕布：持整幅壁纸右半 -->
    <div class="senro-curtain__half senro-curtain__half--right" aria-hidden="true">
      <div class="senro-curtain__wall senro-curtain__wall--right" :style="wallStyle" />
    </div>

    <!-- 中央内容栈（开幕时整体淡出） -->
    <div class="senro-curtain__inner">
      <h1 v-if="title || $slots.title" class="senro-curtain__title">
        <span class="senro-curtain__title-text">
          <slot name="title">{{ title }}</slot>
        </span>
      </h1>

      <p v-if="slogan || $slots.slogan" class="senro-curtain__slogan anim anim-fade-in-up">
        <slot name="slogan">{{ slogan }}</slot>
      </p>

      <!-- 进入按钮：统一使用 coding-ui【按钮】组件（圆角 · 主要 · 大尺寸） -->
      <SenroButton
        v-if="showEnter"
        type="primary"
        round
        size="large"
        class="senro-curtain__enter anim anim-fade-in-up"
        @click="handleEnter"
      >
        <slot name="enter">{{ enterText }}</slot>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
          <path
            d="M5 12h14m0 0-6-6m6 6-6 6"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </SenroButton>

      <slot name="extra" />
    </div>

    <!-- 署名 -->
    <span v-if="credit || $slots.credit" class="senro-curtain__credit" aria-hidden="true">
      <slot name="credit">{{ credit }}</slot>
    </span>
  </div>
</template>

<style lang="scss" scoped>
/* 幕布艺术板局部调色（独立于站点主题，壁纸未就绪时的兜底渐变） */
.senro-curtain {
  --senro-curtain-wall: #2c4a33;
  --senro-curtain-wall-deep: #1c3323;

  position: fixed;
  inset: 0;
  overflow: hidden;
  z-index: 90;
  /*
   * 根节点不放任何背景：开幕后左右幕布各自滑出、内容与署名淡出，
   * 若根节点带底色会整层常驻盖在正文上，导致页面发蒙 / 看似被模糊
   * （兜底渐变已由 .senro-curtain__wall 的 background-color / background-image 承担）
   */

  &.senro-curtain--open {
    pointer-events: none;
  }

  /* 拉开完成后整层隐藏：不再常驻为全屏覆盖层（避免任何残余叠层影响正文） */
  &.senro-curtain--settled {
    visibility: hidden;
  }
}

/* ---------- 左右幕布 ---------- */
.senro-curtain__half {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 50.5%;
  overflow: hidden;
  transition: transform 1s cubic-bezier(0.77, 0, 0.18, 1);
  will-change: transform;
}

.senro-curtain__half--left {
  left: 0;
  z-index: 2;
}

.senro-curtain__half--right {
  right: 0;
  z-index: 1;
}

.senro-curtain--open {
  .senro-curtain__half--left {
    transform: translateX(-103%);
  }

  .senro-curtain__half--right {
    transform: translateX(103%);
    transition-delay: 0.06s;
  }
}

/* ---------- 概念墙（封面图铺满整面幕布 + 暗化叠层） ---------- */
.senro-curtain__wall {
  position: absolute;
  top: 0;
  bottom: 0;
  /* 宽度取整屏：左右两片各持背景的一半，拉开时如同整幅封面被撕开 */
  width: 100vw;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  /* 壁纸就绪前的底色：渐变（壁纸加载后由内联 background-image 覆盖） */
  background-color: var(--senro-curtain-wall-deep);
  background-image: linear-gradient(180deg, var(--senro-curtain-wall) 0%, var(--senro-curtain-wall-deep) 100%);
}

/* 暗化叠层：保证标题 / 标语 / 按钮在任意壁纸可读 */
.senro-curtain__wall::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 14, 22, 0.42) 0%, rgba(10, 14, 22, 0.58) 62%, rgba(10, 14, 22, 0.72) 100%);
}

.senro-curtain__wall--left {
  left: 0;
}

.senro-curtain__wall--right {
  right: 0;
}

/* ---------- 中央内容层（开幕时整体淡出） ---------- */
.senro-curtain__inner {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--size-20);
  padding: var(--size-48) var(--size-24);
  text-align: center;
  transition: opacity 0.4s ease;
}

.senro-curtain--open .senro-curtain__inner {
  opacity: 0;
}

/* ---------- 大标题：描边生长动画 ---------- */
.senro-curtain__title {
  margin: 0;
}

.senro-curtain__title-text {
  display: inline-block;
  font-size: var(--fs-46);
  line-height: var(--lh-54);
  font-weight: 700;
  letter-spacing: 0.06em;
  color: transparent;
  background: linear-gradient(120deg, var(--primary) 0%, var(--title) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  animation: senro-curtain-title-in 1.1s var(--ease-apple) 0.2s both;
}

@keyframes senro-curtain-title-in {
  from {
    opacity: 0;
    transform: translateY(calc(var(--size-16) * 0.75));
    letter-spacing: 0.2em;
  }
  to {
    opacity: 1;
    transform: translateY(0);
    letter-spacing: 0.06em;
  }
}

.senro-curtain__slogan {
  margin: 0;
  color: var(--secondary-text);
  font-size: var(--fs-16);
  line-height: var(--lh-24);
  animation-delay: 0.45s;
}

/* ---------- 进入按钮：视觉（底色/圆角/阴影/交互）由 Button 组件承担，此处仅保留幕布编排 ---------- */
.senro-curtain__enter {
  animation-delay: 0.7s;

  /* Pearl 按钮的文字渐隐 mask 会连带淡化默认插槽内的箭头，幕布按钮关闭渐隐 */
  :deep(.senro-button__text) {
    display: inline-flex;
    align-items: center;
    gap: var(--size-4);
    mask-image: none;
    -webkit-mask-image: none;
  }
}

/* ---------- 署名（开幕同步淡出） ---------- */
.senro-curtain__credit {
  position: absolute;
  right: var(--size-16);
  bottom: var(--size-16);
  z-index: 3;
  padding: var(--size-4) var(--size-10);
  border-radius: var(--radius-pill);
  background: rgba(16, 18, 24, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: rgba(255, 255, 255, 0.85);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  transition: opacity 0.4s ease;
}

.senro-curtain--open .senro-curtain__credit {
  opacity: 0;
}

/* ---------- 壁纸模式：文字切换浅色（保证任意壁纸可读） ---------- */
.senro-curtain--photo {
  .senro-curtain__title-text {
    background: linear-gradient(120deg, #ffffff 0%, rgba(255, 255, 255, 0.82) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    filter: drop-shadow(0 4px 18px rgba(0, 0, 0, 0.35));
  }

  .senro-curtain__slogan {
    color: rgba(255, 255, 255, 0.88);
    text-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
  }
}

@media (max-width: 640px) {
  .senro-curtain__title-text {
    font-size: var(--fs-38);
    line-height: var(--lh-46);
  }

  .senro-curtain__inner {
    gap: var(--size-16);
    padding: var(--size-32) var(--size-16);
  }
}

/* 减少动效偏好：关闭入场动画，开幕内容直接淡出 */
@media (prefers-reduced-motion: reduce) {
  .senro-curtain__half {
    transition: none;
  }

  .senro-curtain--open {
    .senro-curtain__inner,
    .senro-curtain__credit {
      opacity: 0;
      transition: opacity 0.3s ease;
    }
  }

  .senro-curtain__title-text,
  .senro-curtain__slogan,
  .senro-curtain__enter {
    animation: none;
  }
}
</style>
