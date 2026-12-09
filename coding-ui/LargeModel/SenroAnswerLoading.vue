<!--
  业务说明：coding-ui · AI 回答加载指示（WorkMate 创作空间等对话场景）
  - 文字扫光：径向渐变光斑在文案上左右往返（background-clip: text）
  - 外观业务：字色走 --title；扫光斑走 color-mix(--primary, --bg)，随浅 / 深 / 特色主题联动（禁写死色值）
  - 文案走真实文本节点（不用 ::before + CSS 变量 content，避免解析失败时整段不可见）
  - 尺寸经 size prop（字号 px，默认 16）
  - 减弱动效：prefers-reduced-motion 下调为静止实色字

  ========== 使用示例 ==========
  <SenroAnswerLoading />
  <SenroAnswerLoading text="回答中" :size="16" />
-->
<script setup lang="ts">
defineOptions({ name: 'SenroAnswerLoading' })

import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 加载文案 */
    text?: string
    /** 字号（px） */
    size?: number
  }>(),
  {
    text: '回答中',
    size: 16,
  },
)

/** 字号内联直出（避免仅靠 CSS 变量时被父级字阶压住）；行高按 --fs-16/--lh-24 比例 */
const loaderStyle = computed(() => ({
  fontSize: `${props.size}px`,
  lineHeight: `${Math.round(props.size * 1.5)}px`,
}))
</script>

<template>
  <span class="senro-answer-loading" :style="loaderStyle" role="status" :aria-label="text">{{ text }}</span>
</template>

<style lang="scss" scoped>
.senro-answer-loading {
  display: inline-block;
  width: fit-content;
  font-weight: bold;
  font-family: var(--font-mono);
  /* font-size / line-height 由 :style 内联（默认 16 / 对齐 --lh-24） */
  /* 实色打底：扫光不支持 / color-mix 失效时仍保持可见，避免工作台生成区「假空白」 */
  color: var(--title);
  /* puffseed：扫光斑 = 主色混页面底——随外观主题（浅 / 深 / 森林等）联动，禁止写死品牌色 */
  background: radial-gradient(
      circle closest-side,
      color-mix(in srgb, var(--primary) 65%, var(--bg)) 94%,
      var(--title)
    )
    right / calc(200% - 1em) 100%;
  /* 扫光周期长于 --dur-slow，保持匀速往返（linear 刻意不用 --ease-*） */
  animation: senro-answer-loading-sweep 1s infinite alternate linear;

  /* 仅当 background-clip 与 color-mix 均可用时才透明填色；否则保留实色字，防止渐变失效后整段不可见 */
  @supports ((-webkit-background-clip: text) or (background-clip: text)) and
    (background: color-mix(in srgb, red 50%, blue)) {
    color: transparent;
    -webkit-text-fill-color: transparent;
    -webkit-background-clip: text;
    background-clip: text;
  }
}

@keyframes senro-answer-loading-sweep {
  100% {
    background-position: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .senro-answer-loading {
    color: var(--title);
    -webkit-text-fill-color: var(--title);
    background: none;
    -webkit-background-clip: border-box;
    background-clip: border-box;
    animation: none;
  }
}
</style>
