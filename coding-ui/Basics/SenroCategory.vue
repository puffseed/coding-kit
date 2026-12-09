<!--
  业务说明：coding-ui · 全局【分类按钮】组件
  - 用途：分类切换（色彩库分类 / 色系筛选 / 工具分类 / 图片处理模式等）
  - 两种形态：segmented（分段控件 + 滑块 glider 跟手滑动）/ chip（独立药丸芯片）
  - 能力：前置图标（option.icon）、代表色圆点、条目计数、再次点击已选中项回退（toggleable）、禁用项
  - 滑块交互（参考滑动 Tabs）：单个滑块背景绝对定位，跟随选中项平移（250ms ease-out），
    位置由选中项的 offsetLeft/offsetWidth 实测驱动，支持不等宽选项与容器横向滚动
  - 约定：v-model 双向绑定；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroCategory v-model="active" variant="segmented" :options="categories" aria-label="色彩库分类" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroCategory' })

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'

/** 分类选项 */
export interface SenroCategoryOption {
  /** 选项值 */
  value: string
  /** 展示文案 */
  label: string
  /** 前置图标（可选；随选项文字色 currentColor） */
  icon?: Component
  /** 条目计数（芯片尾部展示） */
  count?: number
  /** 代表色（芯片前置圆点） */
  dot?: string
  /** 禁用 */
  disabled?: boolean
}

/** 组件形态 */
export type SenroCategoryVariant = 'segmented' | 'chip'
/** 尺寸 */
export type SenroCategorySize = 'default' | 'small'

const props = withDefaults(
  defineProps<{
    /** 当前选中值 */
    modelValue?: string
    /** 分类项 */
    options: SenroCategoryOption[]
    /** 形态 */
    variant?: SenroCategoryVariant
    /** 尺寸 */
    size?: SenroCategorySize
    /** 再次点击已选中项时回退为空串 */
    toggleable?: boolean
    /** 无障碍分组标签 */
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    variant: 'chip',
    size: 'default',
    toggleable: false,
    ariaLabel: '分类筛选',
  },
)

const emit = defineEmits<{
  /** v-model 双向绑定 */
  'update:modelValue': [value: string]
  /** 选中项变化 */
  change: [value: string]
}>()

/** 是否为分段控件 */
const isSegmented = computed(() => props.variant === 'segmented')

/** 点击分类项 */
function select(option: SenroCategoryOption) {
  if (option.disabled) return
  const next = props.toggleable && props.modelValue === option.value ? '' : option.value
  if (next === props.modelValue) return
  emit('update:modelValue', next)
  emit('change', next)
}

/* ===== 滑块（glider）：跟随选中项滑动 ===== */

/** 选项按钮元素引用（与 options 同序） */
const itemRefs = ref<HTMLElement[]>([])

/** 滑块样式：transform 平移 + 宽度实测 + 未选中时隐藏 */
const gliderStyle = ref<{ transform: string; width: string; opacity: number }>({
  transform: 'translateX(0)',
  width: '0px',
  opacity: 0,
})

/** 首帧 / 瞬时同步：禁用 CSS 过渡，避免挂载时从宽高 0 滑入的残缺态 */
const gliderInstant = ref(true)

/** 根据选中项实测几何位置同步滑块 */
function syncGlider() {
  if (!isSegmented.value) return
  const index = props.options.findIndex((o) => o.value === props.modelValue)
  const el = itemRefs.value[index]
  if (!el) {
    // 无选中（toggleable 回退）：滑块淡出
    gliderStyle.value = { ...gliderStyle.value, opacity: 0 }
    return
  }
  gliderStyle.value = {
    transform: `translateX(${el.offsetLeft}px)`,
    width: `${el.offsetWidth}px`,
    opacity: 1,
  }
}

/** 首帧落位后再允许滑动过渡（用户点击切换才带动画） */
function syncGliderInstant() {
  gliderInstant.value = true
  syncGlider()
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      gliderInstant.value = false
    })
  })
}

watch(
  [() => props.modelValue, () => props.options, isSegmented],
  () => nextTick(syncGlider),
  { flush: 'post', deep: true },
)

/** 容器尺寸 / 字体加载变化时重算（offsetLeft 随布局漂移） */
let resizeObserver: ResizeObserver | null = null
const rootRef = ref<HTMLElement | null>(null)

onMounted(() => {
  nextTick(syncGliderInstant)
  document.fonts?.ready.then(syncGliderInstant)
  if (rootRef.value && 'ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(() => {
      /* 尺寸变化：瞬时对齐，避免容器变宽时滑块「爬行」残缺 */
      syncGliderInstant()
    })
    resizeObserver.observe(rootRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div
    ref="rootRef"
    class="senro-category"
    :class="[`senro-category--${variant}`, `senro-category--${size}`]"
    role="group"
    :aria-label="ariaLabel"
  >
    <!-- 滑块：绝对定位背景，跟随选中项滑动（仅分段控件） -->
    <span
      v-if="isSegmented"
      class="senro-category__glider"
      :class="{ 'senro-category__glider--instant': gliderInstant }"
      :style="gliderStyle"
      aria-hidden="true"
    />
    <button
      v-for="(option, index) in options"
      :key="option.value"
      :ref="(el) => { if (el) itemRefs[index] = el as HTMLElement }"
      type="button"
      class="senro-category__item"
      :class="{ 'senro-category__item--active': modelValue === option.value }"
      :disabled="option.disabled"
      :aria-pressed="modelValue === option.value"
      :aria-current="isSegmented && modelValue === option.value ? 'true' : undefined"
      @click="select(option)"
    >
      <span
        v-if="option.dot"
        class="senro-category__dot"
        :style="{ background: option.dot }"
        aria-hidden="true"
      />
      <span v-if="option.icon" class="senro-category__icon" aria-hidden="true">
        <component :is="option.icon" :size="12" />
      </span>
      <span class="senro-category__label">{{ option.label }}</span>
      <!-- 名称与数量之间的分隔小圆点 -->
      <span v-if="option.count !== undefined" class="senro-category__sep" aria-hidden="true" />
      <span v-if="option.count !== undefined" class="senro-category__count">{{ option.count }}</span>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.senro-category {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--size-8);
  max-width: 100%;
}

/* ===== 分段控件（滑块 glider 跟手滑动） =====
   选中项自身的底色/阴影移交滑块承担：滑块为绝对定位背景，
   随选中项 offsetLeft/offsetWidth 实测平移（250ms ease-out）；
   选中态视觉对齐 Button【圆角按钮（主要）】Pearl 玻璃质感：
   主题色底 + 三层内嵌光影 + 顶部椭圆光斑（::before）+ 渐变光泽（::after）+ 投影，
   颜色经 --primary Token 注入，浅 / 深色与特色主题自动联动 */
.senro-category--segmented {
  position: relative;
  display: inline-flex;
  flex-wrap: nowrap;
  align-self: flex-start;
  gap: var(--size-4);
  padding: var(--size-4);
  border-radius: var(--radius-md);
  background: var(--fill);
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  .senro-category__item {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: var(--size-6);
    height: var(--size-30);
    padding: 0 var(--size-12);
    border: none;
    border-radius: var(--radius-pill);
    background: transparent;
    color: var(--secondary-text);
    font-family: inherit;
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    font-weight: 500;
    white-space: nowrap;
    transition: color var(--dur-fast) ease;

    /* 悬停提亮仅作用于非选中项：选中项文字恒白，避免深字压主题色滑块 */
    &:hover:not(:disabled):not(.senro-category__item--active) {
      color: var(--main-text);
    }

    /* 选中项文字压在滑块主题色之上：纯白（与 Button 主要按钮文字一致） */
    &.senro-category__item--active {
      color: #ffffff;
      font-weight: 600;

      .senro-category__sep,
      .senro-category__count {
        /* 白字下计数 / 分隔点保持随文字色（currentColor 白），维持对比度 */
        opacity: 0.7;
      }
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  .senro-category__glider {
    position: absolute;
    top: var(--size-4);
    bottom: var(--size-4);
    left: 0;
    z-index: 0;
    overflow: hidden;
    border-radius: var(--radius-pill);
    background-color: var(--primary);
    box-shadow:
      inset 0 1.5px 5px rgba(255, 255, 255, 0.3),
      inset 0 -0.5px 1.5px rgba(0, 0, 0, 0.7),
      inset 0 -2px 5px rgba(255, 255, 255, 0.5),
      0 6px 12px rgba(0, 0, 0, 0.18),
      0 2px 3px -2px rgba(0, 0, 0, 0.4);
    transition:
      transform var(--dur-base) var(--ease-out),
      width var(--dur-base) var(--ease-out),
      opacity var(--dur-fast) ease;
    will-change: transform, width;

    /* 首帧 / 尺寸突变：直接落位，禁止从 0 宽滑入 */
    &--instant {
      transition: none !important;
    }

    /* 顶部大椭圆光斑（对齐 Button ::before） */
    &::before {
      content: '';
      position: absolute;
      left: -15%;
      right: -15%;
      top: -100%;
      bottom: 25%;
      border-radius: 50%;
      background-color: rgba(255, 255, 255, 0.12);
      pointer-events: none;
    }

    /* 顶部渐变光泽（对齐 Button ::after） */
    &::after {
      content: '';
      position: absolute;
      left: 6%;
      right: 6%;
      top: 12%;
      bottom: 40%;
      border-radius: 22px 22px 0 0;
      box-shadow: inset 0 4px 4px -4px rgba(255, 255, 255, 0.8);
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0) 100%);
      pointer-events: none;
    }
  }

  /* 中窄屏（页头中区空间收窄）：压缩选项内边距，分类名保持一行不换行不省略 */
  @media (max-width: 1360px) {
    .senro-category__item {
      padding: 0 var(--size-8);
      letter-spacing: 0;
    }
  }
}

/* ===== 芯片形态（独立药丸） ===== */
.senro-category--chip .senro-category__item {
  display: inline-flex;
  align-items: center;
  gap: var(--size-8);
  height: var(--size-30);
  /* 横向内边距显式声明 ≥20px：保证文字 / 圆点与边框左右呼吸空间充足 */
  padding: 0 var(--size-20);
  margin: 0;
  border: var(--border-1) solid var(--border);
  border-radius: var(--radius-pill);
  background: var(--surface);
  color: var(--main-text);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  white-space: nowrap;
  cursor: pointer;
  transition: border-color var(--dur-fast) ease, background var(--dur-fast) ease, color var(--dur-fast) ease;

  &:hover:not(:disabled) {
    border-color: var(--primary-border);
    color: var(--primary);
  }

  &.senro-category__item--active {
    border-color: var(--primary-border);
    background: var(--primary-bg);
    color: var(--primary);
    font-weight: 500;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.senro-category__dot {
  width: var(--size-10);
  height: var(--size-10);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
}

.senro-category__icon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 12px;
  height: 12px;
  color: currentColor;

  :deep(svg) {
    width: 12px;
    height: 12px;
    display: block;
  }
}

/* 分类名与数量之间的分隔小圆点（如「中国色 · 61」） */
.senro-category__sep {
  width: 3px;
  height: 3px;
  flex-shrink: 0;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.4;
}

.senro-category__count {
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  opacity: 0.65;
}

/* ===== 尺寸 ===== */
.senro-category--small.senro-category--chip .senro-category__item {
  height: var(--size-24);
  padding: 0 var(--size-12);
}

.senro-category--small.senro-category--segmented .senro-category__item {
  height: var(--size-24);
  padding: 0 var(--size-8);
}

/* ===== 键盘可达 ===== */
.senro-category__item:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}
</style>
