<!--
  业务说明：coding-ui · 全局【数值统计】组件（Datas · 数据看板指标卡）
  - 划分 type：
    · basic（默认）：数值显示——横向「图标 + 指标」：label / value / hint；左侧指标色图标底座
    · chart：精简图表——同卡壳 + 右侧内联 SVG 平滑折线/面积（非 echarts；data 驱动，可后续再扩形态）
  - 图标（basic）：icon prop 传阿里 iconfont 类名；#icon 插槽传内联 SVG / 业务图标组件（插槽优先）
  - 风格：顶部指标色描边 + 指标色渐染底；数值为信息主体，不染色保持可读性
  - 外观：默认直驱主题主色族 Token（--primary / --primary-bg / --primary-border）；
    accent / tint 可注入色值或 Token 链覆盖
  - 插槽：#icon（basic，覆盖 icon）/ #chart（chart）/ #label / #value / #hint

  ========== 使用示例 ==========
  <Statistic label="总用户" :value="3" hint="付费 1 人" icon="icon-user" />
  <Statistic label="总用量" value="313MB" accent="var(--warning)" tint="var(--warning-bg)">
    <template #icon>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">…</svg>
    </template>
  </Statistic>
  <Statistic type="chart" label="近 7 日调用" :value="1280" :data="[12, 18, 15, 22, 19, 28, 31]" hint="环比 +12%" />
-->
<script setup lang="ts">
defineOptions({ name: 'Statistic' })

import { computed, useSlots } from 'vue'

/** 统计形态：basic 数值显示 · chart 精简图表 */
export type StatisticType = 'basic' | 'chart'

const props = withDefaults(
  defineProps<{
    /** 形态：basic 数值（默认）/ chart 精简图表 */
    type?: StatisticType
    /** 指标名（如「总用户」） */
    label?: string
    /** 指标值（字符串 / 数字；复杂内容用 #value 插槽） */
    value?: string | number
    /** 补充提示（如「付费 1 人」；复杂内容用 #hint 插槽） */
    hint?: string
    /**
     * 左侧图标 · 阿里 iconfont 类名（basic；如 `icon-user`）
     * 与 #icon 二选一，插槽优先；业务仓须已引入对应 iconfont 样式
     */
    icon?: string
    /** 图表序列（type=chart；至少 2 点才画折线） */
    data?: number[]
    /** 指标色（CSS 色值或 Token 链；驱动顶部描边 / 图标色 / 折线色；缺省 --primary） */
    accent?: string
    /** 染色底（CSS 色值或 Token 链；驱动渐染底 / 图标底座 / 面积填充；缺省 --primary-bg） */
    tint?: string
    /** 无障碍标签（缺省读 label） */
    ariaLabel?: string
  }>(),
  {
    type: 'basic',
    label: '',
    value: '',
    hint: '',
    icon: '',
    data: () => [],
    accent: '',
    tint: '',
    ariaLabel: '',
  },
)

const slots = useSlots()

/** 指标色 / 染色底注入（值为普通 Token 链，属性处 var 引用单层求值——全引擎可靠） */
const cardStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.accent) style['--statistic-accent'] = props.accent
  if (props.tint) style['--statistic-tint'] = props.tint
  return style
})

const resolvedAriaLabel = computed(() => props.ariaLabel || props.label || '数值统计')

const isChart = computed(() => props.type === 'chart')

/** basic 左侧图标：#icon 插槽或 iconfont 类名任一存在即展示底座 */
const showIcon = computed(() => !isChart.value && Boolean(slots.icon || props.icon))

/** SVG 画布尺寸（viewBox 单位；样式用 CSS 缩放） */
const CHART_W = 88
const CHART_H = 36
const CHART_PAD_Y = 2

type Pt = { x: number; y: number }

/** Catmull-Rom → 三次贝塞尔平滑折线（张力 1/6，端点钳制） */
function smoothLinePath(pts: Pt[]): string {
  if (pts.length < 2) return ''
  if (pts.length === 2) {
    return `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)} L${pts[1].x.toFixed(2)},${pts[1].y.toFixed(2)}`
  }

  let d = `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`
  }
  return d
}

/**
 * 由 data 生成平滑折线 path + 面积 path（y 轴按 min/max 归一；单点退化为水平线）
 */
const sparkPaths = computed(() => {
  const raw = (props.data || []).map((n) => Number(n)).filter((n) => Number.isFinite(n))
  if (!raw.length) return { line: '', area: '' }

  const series = raw.length === 1 ? [raw[0], raw[0]] : raw
  const min = Math.min(...series)
  const max = Math.max(...series)
  const range = max - min || 1
  const usableH = CHART_H - CHART_PAD_Y * 2
  const step = series.length > 1 ? CHART_W / (series.length - 1) : 0

  const pts: Pt[] = series.map((v, i) => ({
    x: i * step,
    y: CHART_PAD_Y + usableH - ((v - min) / range) * usableH,
  }))

  const line = smoothLinePath(pts)
  const area = `${line} L${CHART_W},${CHART_H} L0,${CHART_H} Z`
  return { line, area }
})

const hasSpark = computed(() => Boolean(sparkPaths.value.line))
</script>

<template>
  <div
    class="senro-statistic"
    :class="{ 'senro-statistic--chart': isChart }"
    :style="cardStyle"
    :aria-label="resolvedAriaLabel"
  >
    <!-- basic：左侧图标底座（#icon 优先；否则 iconfont） -->
    <span v-if="showIcon" class="senro-statistic__icon" aria-hidden="true">
      <slot name="icon">
        <i v-if="icon" class="iconfont" :class="icon" />
      </slot>
    </span>

    <div class="senro-statistic__main">
      <p v-if="label || slots.label" class="senro-statistic__label">
        <slot name="label">{{ label }}</slot>
      </p>
      <p class="senro-statistic__value">
        <slot name="value">{{ value }}</slot>
      </p>
      <p v-if="hint || slots.hint" class="senro-statistic__hint">
        <slot name="hint">{{ hint }}</slot>
      </p>
    </div>

    <!-- chart：右侧精简 SVG 平滑迷你图（#chart 可整块替换） -->
    <div v-if="isChart" class="senro-statistic__chart" aria-hidden="true">
      <slot name="chart">
        <svg
          v-if="hasSpark"
          class="senro-statistic__spark"
          :viewBox="`0 0 ${CHART_W} ${CHART_H}`"
          preserveAspectRatio="none"
        >
          <path class="senro-statistic__spark-area" :d="sparkPaths.area" />
          <path class="senro-statistic__spark-line" :d="sparkPaths.line" />
        </svg>
      </slot>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-statistic {
  /* 指标色族：默认直驱主题主色 Token；业务经 accent / tint 注入覆盖 */
  --statistic-accent: var(--primary);
  --statistic-tint: var(--primary-bg, var(--fill));

  display: flex;
  align-items: flex-start;
  gap: var(--size-10);
  padding: var(--size-14);
  border: var(--border-1) solid var(--primary-border, var(--border));
  border-top: 2px solid var(--statistic-accent);
  border-radius: var(--radius-lg);
  background: linear-gradient(180deg, var(--statistic-tint) 0%, var(--surface) 55%);

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: var(--radius-md);
    background: var(--statistic-tint);
    color: var(--statistic-accent);

    :deep(svg),
    svg {
      display: block;
      width: var(--size-20);
      height: var(--size-20);
    }

    :deep(.iconfont) {
      font-size: var(--size-18, 18px);
      line-height: 1;
    }
  }

  &__main {
    flex: 1;
    min-width: 0;
  }

  &__label {
    margin: 0 0 var(--size-4);
    color: var(--secondary-text);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }

  &__value {
    margin: 0;
    color: var(--title);
    font-size: var(--fs-20);
    line-height: var(--lh-28);
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__hint {
    margin: var(--size-2) 0 0;
    color: var(--secondary-text);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
  }

  /* ===== chart · 右侧平滑折线/面积 ===== */
  &--chart {
    align-items: center;
  }

  &__chart {
    flex-shrink: 0;
    width: 88px;
    height: 36px;
    align-self: center;
  }

  &__spark {
    display: block;
    width: 100%;
    height: 100%;
  }

  &__spark-area {
    fill: var(--statistic-tint);
    opacity: 0.85;
  }

  &__spark-line {
    fill: none;
    stroke: var(--statistic-accent);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }
}
</style>
