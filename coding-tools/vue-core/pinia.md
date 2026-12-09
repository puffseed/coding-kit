# Pinia · 状态管理

> 标签：`state` · `store` · `vue3` · `typescript`  
> Vue3/TS：官方推荐

## 何时使用

- 跨页面/跨组件共享状态、需要 DevTools 时间旅行
- 中大型应用的用户会话、工作区上下文、全局偏好

## 何时不用

- 单页局部状态 → `ref`/`reactive` + provide/inject 即可
- 纯服务端缓存 → TanStack Query / Pinia Colada

## 安装

```bash
npm i pinia
```

```ts
// main.ts
app.use(createPinia())
```

## 示例

```ts
import { defineStore } from 'pinia'

export const useWorkspaceStore = defineStore('workspace', {
  state: () => ({ mode: 'orator' as 'orator' | 'classic' }),
  actions: {
    setMode(mode: 'orator' | 'classic') {
      this.mode = mode
    },
  },
})
```

Setup 语法同样推荐，利于 TS 推断。

## Agent 要点

1. Store 按领域拆分；避免巨型 God Store。
2. 异步请求可放 action，但列表缓存策略优先考虑 Query。
3. 持久化用官方插件或手动对齐现有 `localStorage` key 规范。

## 官方

- https://pinia.vuejs.org/
