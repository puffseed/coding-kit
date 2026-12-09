# Zod · 运行时 Schema 与类型

> 标签：`validation` · `schema` · `typescript`  
> Vue3/TS：优秀

## 何时使用

- API 响应校验、表单 schema、配置解析、类型与运行时同源

## 安装

```bash
npm i zod
```

```ts
import { z } from 'zod'
const User = z.object({ id: z.string(), name: z.string() })
type User = z.infer<typeof User>
const user = User.parse(JSON.parse(raw))
```

## Agent 要点

1. 对外边界（fetch/localStorage）用 `safeParse`，避免未捕获异常。
2. 与 VeeValidate 集成见 `vue-core/vee-validate-zod.md`。
3. 大版本 API 以官网为准（Zod 4 等）。

## 官方

- https://zod.dev/
