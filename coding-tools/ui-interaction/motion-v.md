# Motion for Vue（motion-v）· 声明式动效

> 标签：`animation` · `gesture` · `spring` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 声明式进出场、手势、弹簧物理、布局动画
- 想要接近 Framer Motion 的组件/指令体验

## 何时不用

- 重型时间轴广告片 → GSAP
- 只要列表自动过渡 → AutoAnimate

## 安装

```bash
npm i motion-v
```

以官方当前 Vue 绑定包名为准（生态曾用 `@vueuse/motion` 等，选型时核对 npm）。

## Agent 要点

1. 优先声明式 props/指令；复杂 scrub 仍可回落 GSAP。
2. 与设计 Token 对齐时长/缓动，避免魔法数字散落。
3. `prefers-reduced-motion` 降级。

## 官方

- https://motion.dev/（查看 Vue 文档入口）
