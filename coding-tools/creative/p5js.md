# p5.js · 生成艺术 / 创意编程

> 标签：`generative-art` · `canvas` · `sketch` · `creative-coding`  
> Vue3/TS：可用（建议封装为组件，生命周期内 `new p5` / `remove`）

## 何时使用

- 程序化视觉、粒子、噪声场、交互素描、教学演示
- 需要快速画出 2D 生成图形，且可接受「画布命令式」API

## 何时不用

- 常规业务图表 → 优先 ECharts / Chart.js / D3 业务封装
- 复杂时间轴 UI 动画 → GSAP / Motion
- 高性能大量精灵 → PixiJS

## 安装

```bash
npm i p5
npm i -D @types/p5
```

## Vue3 + TS 最小示例

```vue
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import p5 from 'p5'

const host = ref<HTMLElement | null>(null)
let sketch: p5 | null = null

onMounted(() => {
  if (!host.value) return
  sketch = new p5((s) => {
    s.setup = () => {
      s.createCanvas(host.value!.clientWidth, 240)
      s.noStroke()
    }
    s.draw = () => {
      s.background(12, 14, 18)
      s.fill(80, 200, 180, 180)
      s.circle(s.mouseX, s.mouseY, 28)
    }
  }, host.value)
})

onBeforeUnmount(() => {
  sketch?.remove()
  sketch = null
})
</script>

<template>
  <div ref="host" class="p5-host" />
</template>
```

## Agent 要点

1. **必须**在 `onBeforeUnmount` 调用 `remove()`，避免热更新泄漏多个 canvas。
2. 容器尺寸变化时自行 `resizeCanvas`；不要假设全屏。
3. 与 Vue 响应式解耦：把参数通过 `props`/`ref` 读进 `draw`，避免在 `draw` 里创建大量临时 Vue 状态。
4. 实例模式（`new p5(fn, el)`）优先于全局模式，便于多画布共存。
5. 需要无缝噪声时叠加 `simplex-noise`，不要手写劣质噪声。

## 官方

- https://p5js.org/  
- https://github.com/processing/p5.js
