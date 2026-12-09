# Popmotion · 底层动画原语

> 标签：`animation` · `spring` · `decay` · `low-level`  
> Vue3/TS：可用

## 何时使用

- 自研动效库/手势物理（spring、decay、keyframes）需要底层原语
- Motion One / 自封装 composable 的基础

## 何时不用

- 业务页直接上动画 → 优先 Motion for Vue / Anime / GSAP（更省事）
- 只要 CSS 预设 → Animate.css

## 安装

```bash
npm i popmotion
```

## Agent 要点

1. 这是**原语库**，通常再包一层 composable，而不是组件里直接散落。
2. 注意订阅取消（`stop`），防止泄漏。
3. 若团队已用 `motion-v`，多数场景不必再引 Popmotion。

## 官方

- https://popmotion.io/  
- https://github.com/Popmotion/popmotion
