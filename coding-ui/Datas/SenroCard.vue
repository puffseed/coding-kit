<!--
  业务说明：coding-ui · 全局【卡片】组件（封面媒体卡片 · 层叠悬浮交互）
  - 结构：16:9 封面图 + 标题 + 描述文案（≤24 字、两行限高裁切，无省略号）
  - 封面显示策略：
    · 原始图 404 / 加载失败 → 自动切到 fallbackCoverImage
    · 仍失败 → 使用内置 SVG 占位图，避免 alt 文本裸露
    · 加载过程显示浅蓝渐变骨架
  - 交互（参考层叠卡片效果）：
    · 悬浮时卡片整体上浮（-16px），身后两张纸片层（::before/::after）
      以底边为轴反向旋转展开（±8°）铺满，形成层叠扇形
    · 封面悬浮放大 + 悬浮遮罩操作按钮（点击封面或按钮派发 action 事件，
      由业务层决定打开详情弹窗还是外链跳转）
  - 约定：样式统一走站点 Token；业务行为（跳转/弹窗）由 @action 接管

  ========== 使用示例 ==========
  <SenroCard
    title="行业AI写作平台"
    cover-image="https://.../cover.png"
    card-description="面向企业用户的 AI 写作服务平台"
    @action="openDetail"
  />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroCard' })

import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 卡片标题 */
    title: string
    /** 封面图 */
    coverImage: string
    /** 封面兜底图（可选，加载失败时切换） */
    fallbackCoverImage?: string
    /** 描述文案（卡片内两行展示，超出省略号；悬浮 Tooltip 展示全文） */
    cardDescription: string
    /** 悬浮遮罩按钮文案 */
    actionLabel?: string
  }>(),
  {
    fallbackCoverImage: '',
    actionLabel: '查看项目',
  },
)

const emit = defineEmits<{
  /** 点击封面 / 悬浮操作按钮（业务层接管：详情弹窗 / 外链跳转） */
  action: []
}>()

const hovered = ref(false)

/** 描述文案（去除首尾空白，行数溢出由 CSS 两行省略号裁切） */
const displayDesc = computed(() => props.cardDescription?.trim() ?? '')

/** 内置 SVG 占位图（base64），兜底再兜底，避免 alt 文本裸露 */
const PLACEHOLDER_DATA_URL =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#eaf3ff"/>
          <stop offset="100%" stop-color="#f5f5f7"/>
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#g)"/>
      <g fill="#8ab4ea" font-family="-apple-system,BlinkMacSystemFont,'PingFang SC','Helvetica Neue',sans-serif">
        <text x="160" y="92" text-anchor="middle" font-size="14" font-weight="600">封面加载失败</text>
        <text x="160" y="112" text-anchor="middle" font-size="11" opacity="0.7">${props.title}</text>
      </g>
    </svg>`,
  )

function handleAction() {
  emit('action')
}

/* ---------- 封面图加载兜底 ---------- */
/** 当前展示的 src，会随 onerror 切换 */
const currentSrc = ref<string>(props.coverImage)
/** 图片是否已成功加载 */
const imageLoaded = ref(false)
/** 已尝试过兜底图？避免循环触发 */
const triedFallback = ref(false)
/** 已尝试过内置占位图？ */
const triedPlaceholder = ref(false)

/**
 * 兜底链：coverImage → fallbackCoverImage → 内置 SVG
 */
function pickFallback(): string | null {
  if (!triedFallback.value) {
    triedFallback.value = true
    return props.fallbackCoverImage || PLACEHOLDER_DATA_URL
  }
  if (!triedPlaceholder.value) {
    triedPlaceholder.value = true
    return PLACEHOLDER_DATA_URL
  }
  return null
}

function handleImageError() {
  const next = pickFallback()
  if (next && next !== currentSrc.value) {
    imageLoaded.value = false
    currentSrc.value = next
  } else {
    // 所有兜底都失败：隐藏图片，靠 CSS 占位
    imageLoaded.value = false
  }
}

function handleImageLoad() {
  imageLoaded.value = true
}

/** 父组件传入 coverImage 变化时，重置兜底计数 */
watch(
  () => props.coverImage,
  () => {
    currentSrc.value = props.coverImage
    imageLoaded.value = false
    triedFallback.value = false
    triedPlaceholder.value = false
  },
)

/** 封面图 alt 文案（基于动态标题） */
const coverAlt = computed(() => `${props.title}封面`)
</script>

<template>
  <article class="senro-card" @mouseenter="hovered = true" @mouseleave="hovered = false">
    <!-- 卡片主体：封面 + 标题 + 描述（层叠纸片层挂在主体上） -->
    <div class="senro-card__content">
      <!-- 封面区：骨架 + 图片 + 悬浮遮罩 -->
      <div class="senro-card__cover" @click="handleAction">
        <div class="senro-card__media">
          <div class="senro-card__skeleton" :class="{ hidden: imageLoaded }" aria-hidden="true" />
          <img
            :src="currentSrc"
            :alt="coverAlt"
            class="senro-card__image"
            :class="{ loaded: imageLoaded }"
            loading="lazy"
            @error="handleImageError"
            @load="handleImageLoad"
          />
        </div>
        <div class="senro-card__overlay" :class="{ visible: hovered }">
          <SenroButton type="primary" round size="small" @click.stop="handleAction">
            {{ actionLabel }}
          </SenroButton>
        </div>
      </div>

      <!-- 文本区：作品名称 + 作品描述（两行省略号，悬浮展示完整描述提示） -->
      <div class="senro-card__text">
        <h3 class="senro-card__title">{{ title }}</h3>
        <SenroTooltip :content="displayDesc" placement="top" max-width="240px">
          <p class="senro-card__para">{{ displayDesc }}</p>
        </SenroTooltip>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped>
/* ===== 卡片外壳：仅承载悬浮位移与层叠上下文（无背景，纸片层在主体身后） ===== */
.senro-card {
  position: relative;
  isolation: isolate;
  transition: transform var(--dur-slow) var(--ease-out);

  &:hover {
    transform: translateY(calc(-1 * var(--size-16)));
  }
}

/* ===== 卡片主体：封面 + 文本 ===== */
.senro-card__content {
  display: flex;
  flex-direction: column;
  border: var(--border-1) solid var(--separator);
  border-radius: var(--radius-xl);
  background: var(--surface);
  transition:
    border-color var(--dur-slow) var(--ease-out),
    box-shadow var(--dur-slow) var(--ease-out);

  /* 纸片层一：紧贴主体身后（浅蓝），悬浮时以底边为轴左旋展开 */
  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 50%;
    z-index: -1;
    border-radius: inherit;
    transform: translateX(-50%);
    transform-origin: bottom;
    transition: all var(--dur-slow) var(--ease-out);
  }

  &::before {
    top: calc(-1 * var(--size-4));
    width: 90%;
    height: 90%;
    background: var(--primary-bg);
  }

  /* 纸片层二：更靠后（更浅），悬浮时以底边为轴右旋展开 */
  &::after {
    top: calc(-1 * var(--size-8));
    width: 80%;
    height: 80%;
    z-index: -2;
    background: var(--fill);
  }
}

.senro-card:hover .senro-card__content {
  border-color: var(--primary-border);
  box-shadow: var(--shadow-md);

  &::before {
    top: var(--size-0);
    width: 100%;
    height: 100%;
    rotate: -8deg;
  }

  &::after {
    top: var(--size-0);
    width: 100%;
    height: 100%;
    rotate: 8deg;
  }
}

/* ===== 封面区 ===== */
.senro-card__cover {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  cursor: pointer;
  background: var(--hover);
  border-radius: inherit;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  isolation: isolate;
  transform: translateZ(0);
}

.senro-card__media {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform var(--dur-base) var(--ease-out);
  will-change: transform;
}

.senro-card:hover .senro-card__media {
  transform: scale(1.03);
}

/* 渐变骨架：未加载完成时显示，加载完成后淡出隐藏 */
.senro-card__skeleton {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(
    135deg,
    var(--primary-bg) 0%,
    var(--hover) 50%,
    var(--primary-bg) 100%
  );
  background-size: 200% 200%;
  animation: senroCardCoverShimmer 1.6s ease-in-out infinite;
  transition: opacity var(--dur-base) var(--ease-out);
  pointer-events: none;

  &.hidden {
    opacity: 0;
  }
}

@keyframes senroCardCoverShimmer {
  0% { background-position: 0% 0%; }
  50% { background-position: 100% 100%; }
  100% { background-position: 0% 0%; }
}

.senro-card__image {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0;
  transition: opacity var(--dur-base) var(--ease-out);

  &.loaded {
    opacity: 1;
  }
}

/* 悬浮遮罩：半透明深底 + 居中操作按钮 */
.senro-card__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  /* puffseed：悬浮遮罩走主题 Token（--overlay），随外观体系统一维护 */
  background: var(--overlay, rgba(10, 22, 40, 0.45));
  opacity: 0;
  transition: opacity var(--dur-base) var(--ease-out);
  z-index: 3;

  &.visible {
    opacity: 1;
  }
}

/* ===== 文本区：作品名称 + 描述 ===== */
.senro-card__text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--size-8);
  padding: var(--size-16) var(--size-20) var(--size-20);
}

.senro-card__title {
  margin: 0;
  font-size: var(--fs-14);
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--title);
  line-height: var(--lh-22);
}

.senro-card__para {
  margin: 0;
  color: var(--secondary-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: left;
  /* 两行省略号：随卡片宽度自适应换行，超出两行以 … 截断（全文经悬浮 Tooltip 查看） */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}
</style>
