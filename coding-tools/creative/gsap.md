# GSAP · 动画编排

> 标签：`animation` · `timeline` · `scroll` · `motion`  
> Vue3/TS：优秀（命令式引擎 + composable 封装）

## 何时使用

- 复杂时间轴、多元素编排、滚动驱动（ScrollTrigger）、路径/变形动画
- 需要精确控制 `play/pause/seek/reverse` 的产品级动效

## 何时不用

- 简单进出场 → Vue `<Transition>` / CSS / AutoAnimate
- 声明式弹簧手势优先且场景简单 → Motion for Vue（`motion-v`）
- 纯数据驱动图表过渡 → ECharts / D3 transition

## 安装

```bash
npm i gsap
```

> 部分插件（如部分 Club 插件）有授权限制；开源核心 + 常用免费插件足够多数场景。

## Vue3 + TS 最小示例

```vue
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import gsap from 'gsap'

const box = ref<HTMLElement | null>(null)
let tween: gsap.core.Tween | null = null

onMounted(() => {
  if (!box.value) return
  tween = gsap.to(box.value, {
    x: 120,
    rotate: 12,
    duration: 0.8,
    ease: 'power2.out',
    yoyo: true,
    repeat: 1,
  })
})

onBeforeUnmount(() => {
  tween?.kill()
  tween = null
})
</script>

<template>
  <div ref="box" class="box">GSAP</div>
</template>
```

时间轴：

```ts
const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
tl.to('.a', { opacity: 1, y: 0, duration: 0.4 })
  .to('.b', { opacity: 1, y: 0, duration: 0.4 }, '-=0.2')
```

## Agent 要点

1. 组件卸载时 `kill()` tween/timeline；ScrollTrigger 用 `ScrollTrigger.getAll().forEach(t => t.kill())` 或实例 `kill()`。
2. 操作 DOM 引用或 class，**不要**每帧改 Vue 响应式大对象驱动 GSAP。
3. 尊重 `prefers-reduced-motion`：减少位移/关闭非必要动画。
4. 与 Vue Transition 混用时明确边界：路由级用 Transition，复杂编排用 GSAP。
5. 滚动场景优先 `ScrollTrigger`，避免自写 Intersection + rAF 拼时间轴。

## 官方

- https://gsap.com/docs/v3/  
- https://github.com/greensock/GSAP
