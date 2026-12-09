# ofetch · 友好 Fetch 封装

> 标签：`http` · `fetch` · `api-client`  
> Vue3/TS：优秀（Nuxt 同源）

## 何时使用

- 类型友好的 HTTP 客户端、拦截器、错误归一

## 何时不用

- 仅流式 AI SSE 且已有 `aiClient` → 扩展现有客户端，勿并行多套

## 安装

```bash
npm i ofetch
```

```ts
import { ofetch } from 'ofetch'
const api = ofetch.create({ baseURL: '/api', onResponseError({ response }) { /* toast */ } })
```

## Agent 要点

1. 统一错误信封与业务码映射。
2. 流式响应场景确认是否适用；SSE 可能仍需原生 `fetch`。
3. API Key 头遵守形态 A/B，禁提交密钥。

## 官方

- https://github.com/unjs/ofetch
