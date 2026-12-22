<!--
  业务说明：coding-ui · 基础元素【Scrollbar】浏览器滚动条
  - 包裹任意内容区：容器内滚动，并将浏览器原生滚动条统一换肤为「细圆角浅灰」样式
  - height 控制滚动区高度（CSS 值）；缺省时容器随内容撑开，由父级限高
  - 滑块粗细 size / 滑块色 thumb / 悬停色 thumb-hover / 轨道色 track 可覆盖；Firefox 走 scrollbar-color
  - 约定：不注入全局样式，仅对组件容器内的滚动条生效

  ========== 使用示例 ==========
  <SeedScrollbar height="240px">长内容…</SeedScrollbar>
  <SeedScrollbar size="6px" thumb="#c0c4cc">长内容…</SeedScrollbar>
-->
<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'SeedScrollbar' })

const props = withDefaults(
  defineProps<{
    /** 滚动区高度（CSS 值；缺省随内容撑开，由父级限高） */
    height?: string
    /** 滑块粗细（CSS 值） */
    size?: string
    /** 滑块颜色（CSS 值） */
    thumb?: string
    /** 滑块悬停色（CSS 值） */
    thumbHover?: string
    /** 轨道颜色（CSS 值） */
    track?: string
  }>(),
  {
    height: '',
    size: '8px',
    thumb: '',
    thumbHover: '',
    track: '',
  },
)

const styleVars = computed(() => ({
  ...(props.height ? { height: props.height } : {}),
  '--senro-scrollbar-size': props.size,
  ...(props.thumb ? { '--senro-scrollbar-thumb': props.thumb } : {}),
  ...(props.thumbHover ? { '--senro-scrollbar-thumb-hover': props.thumbHover } : {}),
  ...(props.track ? { '--senro-scrollbar-track': props.track } : {}),
}))
</script>

<template>
  <div class="senro-scrollbar" :style="styleVars">
    <div class="senro-scrollbar__view">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped src="./index.scss"></style>
