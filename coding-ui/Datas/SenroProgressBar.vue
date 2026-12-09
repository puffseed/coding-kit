<!--
  业务说明：coding-ui · 全局【进度条】组件
  - 业务参考 Element Plus Progress：线性进度条 + 状态色（成功 / 警告 / 异常）
  - 能力：百分比文案、自定义色值、自定义高度、条纹动画
  - v2.3 重构：labelInside 模式——百分比以「白色标签块」呈现在进度条左侧
    （白底描边胶囊 + 加粗等宽数字），填充条占据余宽，参考站群技能条样式；
    外部文案模式（showText）保持兼容
  - 约定：modelValue 为 0-100 的数值；样式统一走站点 Token

  ========== 使用示例 ==========
  <SenroProgressBar :model-value="62" status="success" show-text />
  <SenroProgressBar :model-value="63" label-inside :stroke-width="10" />            标签内嵌（参考样式）
  <SenroProgressBar :model-value="90" label-inside color="var(--title)" />          自定义填充色
-->
<script setup lang="ts">
defineOptions({ name: 'SenroProgressBar' })

import { computed } from 'vue'

/** 进度状态 */
export type SenroProgressStatus = 'primary' | 'success' | 'warning' | 'exception'

const props = withDefaults(
  defineProps<{
    /** 进度百分比（0-100） */
    modelValue?: number
    /** 状态色 */
    status?: SenroProgressStatus
    /** 是否展示百分比文案（外置右侧；labelInside 时文案改为左侧标签块，无需开启本项） */
    showText?: boolean
    /** 百分比标签内嵌（左侧白色标签块 + 填充条占余宽） */
    labelInside?: boolean
    /** 文案后缀 */
    unit?: string
    /** 进度条高度（px） */
    strokeWidth?: number
    /** 自定义色值（覆盖状态色） */
    color?: string
    /** 是否展示条纹动画 */
    striped?: boolean
    /** 无障碍标签（缺省「进度」） */
    ariaLabel?: string
  }>(),
  {
    modelValue: 0,
    status: 'primary',
    showText: false,
    labelInside: false,
    unit: '%',
    strokeWidth: 6,
    color: '',
    striped: false,
    ariaLabel: '进度',
  },
)

/** 归一化百分比 */
const percent = computed(() => Math.min(100, Math.max(0, Number(props.modelValue) || 0)))

/** 生效状态色：显式 color > status 语义色 > 0% 中性灰 > 主题色——
 *  经 CSS 变量贯通填充条与百分比标签块（chip 与进度条颜色同步显示） */
const effectiveColor = computed(() => {
  if (props.color) return props.color
  if (props.status === 'success') return 'var(--success)'
  if (props.status === 'warning') return 'var(--warning)'
  if (props.status === 'exception') return 'var(--error)'
  if (percent.value <= 0) return 'var(--secondary-text)'
  return 'var(--primary)'
})

const rootStyle = computed(() => ({ '--senro-progress-color': effectiveColor.value }))

/** 填充条样式（宽度 = 进度；高度随 strokeWidth） */
const barStyle = computed(() => ({
  width: `${percent.value}%`,
  height: `${props.strokeWidth}px`,
}))

/** 百分比文案 */
const text = computed(() => `${Math.round(percent.value)}${props.unit}`)
</script>

<template>
  <div class="senro-progress" :class="{ 'senro-progress--inside': labelInside }" :style="rootStyle">
    <span v-if="labelInside" class="senro-progress__chip">{{ text }}</span>
    <div
      class="senro-progress__track"
      :class="[`senro-progress__track--${status}`, { 'senro-progress__track--striped': striped }]"
      role="progressbar"
      :aria-label="ariaLabel"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(percent)"
    >
      <div class="senro-progress__bar" :style="barStyle" />
    </div>
    <span v-if="showText && !labelInside" class="senro-progress__text">{{ text }}</span>
  </div>
</template>

<style lang="scss" scoped>
.senro-progress {
  display: flex;
  align-items: center;
  gap: var(--size-8);
  width: 100%;
  min-width: 0;
}

/* labelInside：白底描边标签块（加粗等宽数字）+ 填充条占余宽 */
.senro-progress--inside {
  .senro-progress__chip {
    flex-shrink: 0;
    min-width: var(--size-44, 44px);
    padding: 0 var(--size-8);
    border: var(--border-1) solid color-mix(in srgb, var(--senro-progress-color, var(--title)) 30%, transparent);
    border-radius: var(--radius-sm);
    background: var(--surface);
    color: var(--senro-progress-color, var(--title));
    font-family: var(--font-mono);
    font-size: var(--fs-12);
    line-height: var(--lh-20);
    font-weight: 700;
    text-align: center;
    font-variant-numeric: tabular-nums;
    user-select: none;
  }
}

/* 轨道：占余宽，浅底圆角胶囊（参考 vip 权益卡云存储进度条样式） */
.senro-progress__track {
  flex: 1;
  min-width: 0;
  border-radius: var(--radius-pill);
  background: var(--fill, rgba(63, 140, 255, 0.12));
  overflow: hidden;
}

/* 填充条：状态色圆角胶囊 + 宽度过渡（height / width 由内联样式驱动） */
.senro-progress__bar {
  border-radius: var(--radius-pill);
  background: var(--senro-progress-color, var(--primary));
  transition: width var(--dur-base, 0.3s) var(--ease-apple, ease);
}

.senro-progress__track--success .senro-progress__bar {
  background: var(--success);
}

.senro-progress__track--warning .senro-progress__bar {
  background: var(--warning);
}

.senro-progress__track--exception .senro-progress__bar {
  background: var(--error);
}

/* 条纹动画 */
.senro-progress__track--striped .senro-progress__bar {
  background-image: linear-gradient(
    45deg,
    rgba(255, 255, 255, 0.22) 25%,
    transparent 25%,
    transparent 50%,
    rgba(255, 255, 255, 0.22) 50%,
    rgba(255, 255, 255, 0.22) 75%,
    transparent 75%
  );
  background-size: var(--size-16) var(--size-16);
  animation: senro-progress-stripes 1s linear infinite;
}

@keyframes senro-progress-stripes {
  from {
    background-position: 0 0;
  }
  to {
    background-position: var(--size-16) 0;
  }
}

.senro-progress__text {
  flex-shrink: 0;
  min-width: var(--size-40);
  color: var(--secondary-text);
  font-family: var(--font-mono);
  font-size: var(--fs-12);
  line-height: var(--lh-20);
  text-align: right;
  font-variant-numeric: tabular-nums;
}

@media (prefers-reduced-motion: reduce) {
  .senro-progress__track--striped .senro-progress__bar {
    animation: none;
  }
}
</style>
