# CountUp.js · 数字滚动动画

> 标签：`animation` · `number` · `counter` · `dashboard`  
> Vue3/TS：常用

## 何时使用

- 仪表盘指标、落地页数据从 0 滚到目标值

## 何时不用

- 实时高频刷新数字（会打架）→ 直接绑定文本或节流更新
- 复杂缓动多属性 → Anime / Motion

## 安装

```bash
npm i countup.js
```

```ts
import { CountUp } from 'countup.js'
import { onMounted, ref } from 'vue'

const el = ref<HTMLElement | null>(null)
onMounted(() => {
  if (!el.value) return
  const counter = new CountUp(el.value, 1280, { duration: 1.2 })
  if (!counter.error) counter.start()
})
```

## Agent 要点

1. 进入视口再 `start`（IntersectionObserver），避免首屏不可见空跑。
2. 目标值变化时 `update`；卸载无需重型清理但勿泄漏观察器。
3. 小数/千分位/前缀后缀用 options，勿手拼字符串闪烁。

## 官方

- https://inorganik.github.io/countUp.js/  
- https://github.com/inorganik/countUp.js
