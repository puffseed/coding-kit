# Vue Router · 路由

> 标签：`routing` · `spa` · `navigation` · `vue3`  
> Vue3/TS：官方

## 何时使用

- SPA 多页面、懒加载、导航守卫、滚动行为、嵌套布局

## 何时不用

- 无多视图的小组件 demo
- Electron `file://` 需注意 history/hash 模式（本仓已有 hash 回退经验）

## 安装

```bash
npm i vue-router
```

## 示例

```ts
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/Home/index.vue') },
  ],
})
```

## Agent 要点

1. 路由组件懒加载；命名路由便于跳转。
2. 守卫里做鉴权，避免在每个页面复制逻辑。
3. `file:` 协议或静态子路径部署时检查 `base` 与 history/hash。

## 官方

- https://router.vuejs.org/
