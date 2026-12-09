# AOS · 滚入视口动画

> 标签：`animation` · `scroll` · `reveal` · `css`  
> Vue3/TS：常用

## 何时使用

- 落地页区块滚入淡入/滑入，声明式 `data-aos` 即可

## 何时不用

- 复杂滚动叙事/针定 scrub → GSAP ScrollTrigger
- SPA 路由频繁销毁节点时要记得 `refresh`

## 安装

```bash
npm i aos
npm i -D @types/aos
```

```ts
import AOS from 'aos'
import 'aos/dist/aos.css'
import { onMounted } from 'vue'

onMounted(() => {
  AOS.init({ duration: 600, once: true, disable: 'mobile' })
})
```

```html
<section data-aos="fade-up">...</section>
```

## Agent 要点

1. 路由/异步内容加载后调用 `AOS.refresh()`。
2. 与 Lenis 同用时验证触发是否准确。
3. 减动效：`disable` 或媒体查询关闭。
4. 工作台列表页慎用，避免滚动噪音。

## 官方

- https://michalsnik.github.io/aos/  
- https://github.com/michalsnik/aos
