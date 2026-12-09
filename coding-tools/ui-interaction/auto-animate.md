# AutoAnimate · 零配置列表动效

> 标签：`animation` · `list` · `layout` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 列表增删、简单布局变化需要顺滑过渡
- 不想写 GSAP/CSS 关键帧

## 何时不用

- 复杂时间轴编排 → GSAP
- 需要精确贝塞尔与滚动联动 → GSAP ScrollTrigger / Motion

## 安装

```bash
npm i @formkit/auto-animate
```

```ts
import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
app.use(autoAnimatePlugin)
```

```vue
<ul v-auto-animate>
  <li v-for="item in items" :key="item.id">{{ item.title }}</li>
</ul>
```

## Agent 要点

1. **稳定 `:key`** 是正确动画的前提。
2. 尊重减动效偏好；大列表注意性能。
3. 与 TransitionGroup 二选一，避免重复动画。

## 官方

- https://auto-animate.formkit.com/
