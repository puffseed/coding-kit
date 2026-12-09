# Driver.js · 新手引导

> 标签：`onboarding` · `tour` · `spotlight`  
> Vue3/TS：可用

## 何时使用

- 功能引导、分步高亮、首次使用 walkthrough

## 何时不用

- 复杂产品导览且要强 React 生态绑定 → 另评估；简单 tooltip 用 Floating UI

## 安装

```bash
npm i driver.js
```

## 示例

```ts
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

const d = driver({
  showProgress: true,
  steps: [
    { element: '#btn-new', popover: { title: '新建', description: '从这里开始' } },
  ],
})
d.drive()
```

## Agent 要点

1. 步骤元素需已挂载；路由切换后重建。
2. 样式可覆盖以贴合 senro Token，避免默认主题违和。
3. 提供跳过；不要每次进入都强制引导。

## 官方

- https://driverjs.com/
