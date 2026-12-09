# TanStack Vue Query · 服务端状态

> 标签：`async-state` · `cache` · `fetch` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 列表/详情请求、缓存、重试、窗口聚焦刷新、分页、乐观更新
- 想把「加载/错误/数据」从组件和 Pinia 里拆出去

## 何时不用

- 无后端的纯本地应用（如纯 BYOK + localStorage）
- 一次性脚本请求

## 安装

```bash
npm i @tanstack/vue-query
```

## 示例

```ts
import { useQuery } from '@tanstack/vue-query'

const { data, isPending, error, refetch } = useQuery({
  queryKey: ['docs', id],
  queryFn: () => fetch(`/api/docs/${id}`).then((r) => r.json()),
})
```

## Agent 要点

1. `queryKey` 必须稳定且包含依赖参数。
2. 变更用 `useMutation` + `invalidateQueries`。
3. 与 Pinia：客户端 UI 状态归 Pinia，远端数据归 Query。

## 官方

- https://tanstack.com/query/latest/docs/framework/vue/overview
