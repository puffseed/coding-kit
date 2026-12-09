# Lenis · 丝滑滚动

> 标签：`animation` · `smooth-scroll` · `scroll`  
> Vue3/TS：优秀

## 何时使用

- 官网/落地页惯性丝滑滚动，与视差、滚动叙事配合

## 何时不用

- 后台表格/长列表生产力页面（易影响滚动性能与无障碍）
- 只要 ScrollTrigger 吸附 → GSAP ScrollTrigger 即可，不必强上丝滑滚动

## 安装

```bash
npm i lenis
```

## Vue3 要点

```ts
import Lenis from 'lenis'
import { onMounted, onBeforeUnmount } from 'vue'

let lenis: Lenis | null = null
let rafId = 0

onMounted(() => {
  lenis = new Lenis()
  const raf = (time: number) => {
    lenis?.raf(time)
    rafId = requestAnimationFrame(raf)
  }
  rafId = requestAnimationFrame(raf)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  lenis?.destroy()
  lenis = null
})
```

与 GSAP：按官网集成 `ScrollTrigger.update` 到 Lenis 的 scroll 事件。

## Agent 要点

1. 卸载必须 `destroy` + 取消 rAF。
2. 固定头栏、锚点跳转需接 Lenis 的 scrollTo。
3. `prefers-reduced-motion` 时禁用 Lenis，回退原生滚动。
4. 虚拟列表 / overflow 容器场景先验证兼容性。

## 官方

- https://github.com/darkroomengineering/lenis
