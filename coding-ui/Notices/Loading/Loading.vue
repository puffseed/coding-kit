<!--
  业务说明：coding-ui · 全局【加载】组件（Loading）
  - 用途：路由切换等全局加载场景的全屏过渡层（由使用方经 v-if 控制显隐）
  - 结构（区别于进站开场 SiteIntro 的 logo + 站名 + slogan 三段式）：
    · 站名：整词双层（描边 → 填充），mask 连续从左到右揭示（避免逐字 clip-path 错开导致卡顿）
    · 字距 6px；勾勒周期 / 最短展示时效随字数自适应（同目录 loadingTiming.ts）
    · 「加载中」黑色文字：整体呼吸脉动 + 三点省略号逐个闪烁
  - 可访问性：role="status" + aria-live；尊重 prefers-reduced-motion（动画关闭直接呈现完整字样）
  - 深浅色外观自动适配：遮罩 / 描边 / 文本全部引用主题 Token
  - 时效函数经 `@/coding-ui` 或 `@/coding-ui/Notices/Loading` 导出，勿依赖旧旁挂路径

  ========== 使用示例 ==========
  <Transition name="fade"><SeedLoading v-if="loading" site-name="Acme" /></Transition>
  <SeedLoading v-if="loading" site-name="Acme" text="正在加载" />
  <SeedLoading v-if="loading" local site-name="MyApp" />
-->
<script setup lang="ts">
import { computed } from 'vue'
import { resolveLoadingTiming } from './loadingTiming'

defineOptions({ name: 'SeedLoading' })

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
const timing = computed(() => resolveLoadingTiming(props.siteName))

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

<style lang="scss" scoped src="./Loading.scss"></style>
