# Anime.js · 轻量 JS 动画引擎

> 标签：`animation` · `timeline` · `svg` · `dom`  
> Vue3/TS：优秀（命令式 + 生命周期封装）

## 何时使用

- DOM/SVG/CSS 属性补间、交错（stagger）、轻量时间轴
- 比 GSAP 更轻、比纯 CSS 更可编程的中等复杂度动效

## 何时不用

- 广告级滚动编排 / 插件生态 → GSAP
- 列表增删零配置 → AutoAnimate
- 声明式弹簧手势 → Motion for Vue

## 安装

```bash
npm i animejs
```

> v4 包名为 `animejs`，API 以官网当前版为准。

## Vue3 + TS 最小示例

```vue
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { animate } from 'animejs'

const el = ref<HTMLElement | null>(null)
let anim: ReturnType<typeof animate> | null = null

onMounted(() => {
  if (!el.value) return
  anim = animate(el.value, {
    x: 80,
    rotate: 8,
    duration: 700,
    easing: 'out(3)',
  })
})

onBeforeUnmount(() => {
  anim?.pause()
  anim = null
})
</script>

<template>
  <div ref="el">Anime</div>
</template>
```

## Agent 要点

1. 组件卸载暂停/取消动画，避免操作已卸载 DOM。
2. 与 Vue Transition 分工：路由进出用 Transition，精细补间用 Anime。
3. 尊重 `prefers-reduced-motion`；时长对齐 `ui-variables` 动效 Token。
4. 与 GSAP 二选一作主引擎，避免双时间轴体系混用。

## 官方

- https://animejs.com/  
- https://github.com/juliangarnier/anime
