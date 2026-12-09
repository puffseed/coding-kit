# Matter.js · 物理碰撞

> 标签：`physics` · `collision` · `2d` · `rigid-body`  
> Vue3/TS：可用（引擎放 `onMounted`，rAF/`Runner` 与组件生命周期绑定）  
> 说明：用户场景「物理碰撞」（刚体、重力、碰撞响应），非「无力」。

## 何时使用

- 2D 刚体、堆叠、弹跳、简单机关、互动小游戏/演示
- 需要重力、摩擦力、约束（constraint）的玩具级物理

## 何时不用

- 高精度/高性能游戏物理 → 考虑 `rapier`（WASM）等
- 3D 物理 → cannon-es / rapier3d / three 生态
- 纯 UI 拖拽布局 → Sortable / Interact，不必上物理引擎

## 安装

```bash
npm i matter-js
npm i -D @types/matter-js
```

## Vue3 + TS 最小示例

```vue
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import Matter from 'matter-js'

const host = ref<HTMLElement | null>(null)
let engine: Matter.Engine | null = null
let render: Matter.Render | null = null
let runner: Matter.Runner | null = null

onMounted(() => {
  if (!host.value) return
  const { Engine, Render, Runner, Bodies, Composite } = Matter
  engine = Engine.create()
  render = Render.create({
    element: host.value,
    engine,
    options: { width: 360, height: 240, wireframes: false, background: '#0f1218' },
  })
  const ground = Bodies.rectangle(180, 230, 360, 20, { isStatic: true })
  const ball = Bodies.circle(180, 40, 24, { restitution: 0.85 })
  Composite.add(engine.world, [ground, ball])
  Render.run(render)
  runner = Runner.create()
  Runner.run(runner, engine)
})

onBeforeUnmount(() => {
  if (runner) Matter.Runner.stop(runner)
  if (render) {
    Matter.Render.stop(render)
    render.canvas.remove()
    render.textures = {}
  }
  if (engine) Matter.Engine.clear(engine)
  engine = render = runner = null
})
</script>

<template>
  <div ref="host" />
</template>
```

## Agent 要点

1. 卸载时停止 `Runner`/`Render` 并移除 canvas，防止泄漏。
2. 业务 UI 状态与物理体分离：物理用 Matter 体，展示层可只读位置同步。
3. 移动端注意像素比与容器尺寸；resize 时重建或更新 render bounds。
4. 调试可用 `wireframes: true`；上线关闭。

## 官方

- https://brm.io/matter-js/  
- https://github.com/liabru/matter-js
