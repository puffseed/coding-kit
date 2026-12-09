# TresJS · Vue3 声明式 Three.js

> 标签：`3d` · `webgl` · `three` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 产品 3D 展示、简单场景、创意 WebGL，且希望用 Vue 组件树管理

## 何时不用

- 纯 2D 生成艺术 → p5 / Pixi
- 重度游戏引擎需求 → 专用引擎评估

## 安装

```bash
npm i @tresjs/core three
npm i -D @types/three
```

## Agent 要点

1. 灯光/相机/renderer 生命周期跟路由；离开页释放 GPU 资源。
2. 模型加载用官方/社区 loader 封装；注意 Draco 等解码器路径。
3. 移动端性能：降多边形、限制像素比。

## 官方

- https://tresjs.org/
