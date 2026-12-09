# Rough Notation · 手绘标注动画

> 标签：`animation` · `highlight` · `underline` · `annotation`  
> Vue3/TS：优秀

## 何时使用

- 教程/引导中对关键词画圈、下划线、高亮框（手绘风）

## 何时不用

- 整页复杂动效编排 → GSAP
- 产品新手引导步骤条 → Driver.js

## 安装

```bash
npm i rough-notation
```

```ts
import { annotate } from 'rough-notation'
import { onMounted, onBeforeUnmount, ref } from 'vue'

const el = ref<HTMLElement | null>(null)
let ann: ReturnType<typeof annotate> | null = null

onMounted(() => {
  if (!el.value) return
  ann = annotate(el.value, { type: 'underline', color: '#e11' })
  ann.show()
})

onBeforeUnmount(() => {
  ann?.remove()
  ann = null
})
```

## Agent 要点

1. 卸载 `remove()`，避免残留 SVG。
2. 颜色对齐主题 Token；深浅色切换时重建标注。
3. 与 Driver.js 可组合：步骤到了再 `show()`。

## 官方

- https://github.com/rough-stuff/rough-notation
