<!--
  业务说明：coding-ui · 全局【进度条】组件
  - 业务参考 Element Plus Progress：线性进度条 + 状态色（成功 / 警告 / 异常）
  - 能力：自定义色值、自定义高度、条纹动画；百分比仅经 aria-valuenow 暴露（无外置 / 内嵌文案）
  - 约定：modelValue 为 0-100 的数值；样式统一走站点 Token

  ========== 使用示例 ==========
  <ProgressBar :model-value="62" status="success" />
  <ProgressBar :model-value="75" striped :stroke-width="10" />
  <ProgressBar :model-value="90" color="var(--title)" />
-->
<script setup lang="ts">
defineOptions({ name: 'ProgressBar' })

import { computed } from 'vue'

/** 进度状态 */
export type ProgressStatus = 'primary' | 'success' | 'warning' | 'exception'

const props = withDefaults(
  defineProps<{
    /** 进度百分比（0-100） */
    modelValue?: number
    /** 状态色 */
    status?: ProgressStatus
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
    strokeWidth: 6,
    color: '',
    striped: false,
    ariaLabel: '进度',
  },
)

/** 归一化百分比 */
const percent = computed(() => Math.min(100, Math.max(0, Number(props.modelValue) || 0)))

/** 生效状态色：显式 color > status 语义色 > 0% 中性灰 > 主题色 */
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
</script>

<template>
  <div class="senro-progress" :style="rootStyle">
    <div
      class="senro-progress__track"
      :class="{ 'senro-progress__track--striped': striped }"
      role="progressbar"
      :aria-label="ariaLabel"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(percent)"
    >
      <div class="senro-progress__bar" :style="barStyle" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.senro-progress {
  width: 100%;
  min-width: 0;
}

/* 轨道：浅底圆角胶囊；填充色统一走 --senro-progress-color（status / color 已在脚本归一） */
.senro-progress__track {
  width: 100%;
  border-radius: var(--radius-pill);
  background: var(--fill, rgba(63, 140, 255, 0.12));
  overflow: hidden;
}

.senro-progress__bar {
  border-radius: var(--radius-pill);
  background: var(--senro-progress-color, var(--primary));
  transition: width var(--dur-base, 0.3s) var(--ease-apple, ease);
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

@media (prefers-reduced-motion: reduce) {
  .senro-progress__track--striped .senro-progress__bar {
    animation: none;
  }
}
</style>
