# PixiJS · 2D WebGL 渲染

> 标签：`2d` · `webgl` · `sprites` · `performance`  
> Vue3/TS：可用（命令式应用 + Vue 壳）

## 何时使用

- 大量精灵、粒子、2D 舞台、互动视觉性能优先

## 何时不用

- 简单 canvas 素描 → p5
- DOM/UI 动画 → GSAP / CSS

## 安装

```bash
npm i pixi.js
```

## Agent 要点

1. 在 `onMounted` 创建 `Application`，卸载 `destroy(true)`。
2. 资源用 `Assets` 加载；注意纹理图集。
3. 与 Vue 数据桥接要节流，避免每帧触发大面积响应式。

## 官方

- https://pixijs.com/
