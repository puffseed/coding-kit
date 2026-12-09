# VueUse · 组合式工具集

> 标签：`composables` · `browser-api` · `vue3` · `typescript`  
> Vue3/TS：一等公民（必备级）

## 何时使用

- 节流/防抖、剪贴板、本地存储、媒体查询、元素尺寸、滑动/拖拽手势、暗色偏好等浏览器能力
- 想少写样板 composable，且要 tree-shake

## 何时不用

- 已有 coding-ui / 业务 composable 覆盖同一语义时，不要重复封装冲突 API
- 服务端复杂请求缓存 → TanStack Query

## 安装

```bash
npm i @vueuse/core
```

## 示例

```ts
import { useLocalStorage, useDebounceFn, useMediaQuery } from '@vueuse/core'

const draft = useLocalStorage('senro:draft', '')
const isNarrow = useMediaQuery('(max-width: 768px)')
const handleSave = useDebounceFn(() => { /* persist */ }, 300)
```

## Agent 要点

1. 按函数导入，勿 `import *`。
2. `useLocalStorage` 注意命名空间前缀与序列化；密钥类存储遵守 `ai-integration/API-Key.md`。
3. SSR/Nuxt 注意 `window` 相关 composable 的客户端边界。

## 官方

- https://vueuse.org/
