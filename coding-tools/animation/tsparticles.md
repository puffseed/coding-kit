# tsParticles · 粒子背景/特效

> 标签：`animation` · `particles` · `background` · `vue3`  
> Vue3/TS：优秀（有 `@tsparticles/vue3`）

## 何时使用

- 节日彩蛋、英雄区粒子、轻互动背景

## 何时不用

- 大量业务信息密度高的工作台（易干扰阅读）
- 物理刚体交互 → Matter.js；生成艺术主舞台 → p5 / Pixi

## 安装

```bash
npm i @tsparticles/vue3 @tsparticles/slim
```

按需加载引擎与预设，避免全量 bundle。

## Agent 要点

1. **按需**引入 preset/slim，控制包体与 CPU。
2. 移动端降低粒子数、关掉碰撞。
3. `prefers-reduced-motion` 直接不挂载。
4. 卸载销毁实例；勿多页叠多个全屏粒子。

## 官方

- https://particles.js.org/  
- https://github.com/tsparticles/tsparticles
