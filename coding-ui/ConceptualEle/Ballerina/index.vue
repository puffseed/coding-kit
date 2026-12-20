<!--
  业务说明：coding-ui · 概念元素【跳芭蕾舞的小女孩】（等待场景 IP 装饰件）
  - 纯 CSS/SVG 动画：小女孩足尖旋转（pirouette）+ 裙摆摆动 + 漂浮音符
  - 单击：加速旋转 2s 并弹出一串音符彩蛋；悬停显示操作提示
  - 无表单 / 数据语义，纯装饰；prefers-reduced-motion 全部静默
  - SSR 安全：交互监听均在 onMounted 建立
-->
<template>
  <div
    class="senro-ballerina"
    :class="{ 'senro-ballerina--spin-fast': spinFast }"
    :style="{ '--senro-ballerina-size': `${size}px`, '--senro-ballerina-offset-x': `${offsetX}px`, '--senro-ballerina-offset-y': `${offsetY}px` }"
    role="img"
    :aria-label="ariaLabel"
    @click="onSpinBoost"
  >
    <SeedTooltip :content="tip" placement="top">
      <svg class="senro-ballerina__figure" viewBox="0 0 120 160" fill="none" aria-hidden="true">
        <!-- 芭蕾舞小女孩：足尖旋转 -->
        <g class="senro-ballerina__pirouette">
          <!-- 双臂上举环抱（椭圆弧线） -->
          <path d="M38 46 C48 26, 72 26, 82 46" stroke="currentColor" stroke-width="7" stroke-linecap="round" />
          <!-- 头 -->
          <circle cx="60" cy="30" r="13" fill="currentColor" />
          <!-- 发髻 -->
          <circle cx="60" cy="17" r="6" fill="currentColor" />
          <!-- 裙摆（tutu）：随旋转摆动 -->
          <path class="senro-ballerina__tutu" d="M60 52 C38 56, 28 70, 22 84 C38 78, 48 80, 60 80 C72 80, 82 78, 98 84 C92 70, 82 56, 60 52 Z" fill="currentColor" opacity="0.85" />
          <!-- 躯干 -->
          <rect x="54" y="50" width="12" height="26" rx="6" fill="currentColor" />
          <!-- 支撑腿（足尖直立） -->
          <path d="M60 76 L60 108 L60 122" stroke="currentColor" stroke-width="7" stroke-linecap="round" />
          <!-- 抬起的另一条腿（空中屈膝） -->
          <path class="senro-ballerina__leg" d="M60 100 C74 104, 84 100, 88 92" stroke="currentColor" stroke-width="7" stroke-linecap="round" />
          <!-- 足尖鞋尖 -->
          <path d="M60 122 L60 130" stroke="currentColor" stroke-width="5" stroke-linecap="round" />
        </g>
        <!-- 地面阴影：随旋转呼吸 -->
        <ellipse class="senro-ballerina__shadow" cx="60" cy="138" rx="30" ry="6" fill="currentColor" opacity="0.15" />
      </svg>
    </SeedTooltip>

    <!-- 漂浮音符彩蛋（单击触发） -->
    <TransitionGroup name="senro-ballerina-note">
      <span
        v-for="note in notes"
        :key="note.id"
        class="senro-ballerina__note"
        :style="{ left: `${note.left}%`, animationDelay: `${note.delay}ms` }"
        aria-hidden="true"
      >
        {{ note.glyph }}
      </span>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'SeedBallerina' })

const props = withDefaults(
  defineProps<{
    /** 无障碍名称 */
    ariaLabel?: string
    /** 主体尺寸（px，宽高同源等比） */
    size?: number
    /** 相对父级中心的水平偏移（px） */
    offsetX?: number
    /** 相对父级中心的垂直偏移（px） */
    offsetY?: number
  }>(),
  {
    ariaLabel: '正在跳芭蕾舞的小女孩',
    size: 120,
    offsetX: 0,
    offsetY: 0,
  },
)

const tip = '点我转得更快～'
const spinFast = ref(false)
const notes = ref<Array<{ id: number; glyph: string; left: number; delay: number }>>([])
let noteSeq = 0
let spinTimer: number | undefined
let boostTimer: number | undefined
let mounted = false

const NOTE_GLYPHS = ['♪', '♫', '♩']

function onSpinBoost() {
  if (!mounted) return
  spinFast.value = true
  if (boostTimer) clearTimeout(boostTimer)
  boostTimer = window.setTimeout(() => {
    spinFast.value = false
  }, 2000)
  /* 音符彩蛋：一串三枚随机音符上浮 */
  for (let i = 0; i < 3; i += 1) {
    const id = ++noteSeq
    const note = {
      id,
      glyph: NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)],
      left: 30 + Math.random() * 40,
      delay: i * 160,
    }
    notes.value.push(note)
    window.setTimeout(() => {
      notes.value = notes.value.filter((item) => item.id !== id)
    }, 1800 + note.delay)
  }
}

onMounted(() => {
  mounted = true
})

onBeforeUnmount(() => {
  mounted = false
  if (spinTimer) clearTimeout(spinTimer)
  if (boostTimer) clearTimeout(boostTimer)
})
</script>

<style lang="scss" scoped src="./index.scss"></style>
