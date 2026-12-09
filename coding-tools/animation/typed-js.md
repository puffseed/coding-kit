# Typed.js · 打字机效果

> 标签：`animation` · `typewriter` · `text`  
> Vue3/TS：常用

## 何时使用

- 英雄区标题轮播打字、演示命令行输入感

## 何时不用

- 正文阅读区（影响可读与无障碍）
- SEO 关键标题勿只依赖打字机渲染

## 安装

```bash
npm i typed.js
npm i -D @types/typed.js
```

```ts
import Typed from 'typed.js'
import { onMounted, onBeforeUnmount, ref } from 'vue'

const el = ref<HTMLElement | null>(null)
let typed: Typed | null = null

onMounted(() => {
  if (!el.value) return
  typed = new Typed(el.value, {
    strings: ['主持台本', '演讲稿', '活动流程'],
    typeSpeed: 48,
    backSpeed: 28,
    loop: true,
  })
})

onBeforeUnmount(() => {
  typed?.destroy()
  typed = null
})
```

## Agent 要点

1. 必须 `destroy()`。
2. 提供静态后备文案（noscript / 减动效时直接显示完整句）。
3. 避免对 `h1` 无障碍关键节点过度动画；可用 `aria-label` 给完整语义。

## 官方

- https://github.com/mattboldt/typed.js
