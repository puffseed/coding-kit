# VeeValidate + Zod · 表单校验

> 标签：`form` · `validation` · `schema` · `typescript`  
> Vue3/TS：优秀

## 何时使用

- 复杂表单、字段级错误、schema 复用（前后端对齐）
- 需要 TypeScript 推断表单值类型

## 何时不用

- 两三个输入的简单校验可手写；避免过度工程

## 安装

```bash
npm i vee-validate zod @vee-validate/zod
```

## 示例

```ts
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

const schema = toTypedSchema(z.object({
  title: z.string().min(1),
  email: z.string().email(),
}))

const { handleSubmit, errors, defineField } = useForm({ validationSchema: schema })
const [title] = defineField('title')
```

## Agent 要点

1. Schema 单源：类型从 Zod 推导，勿手写重复 interface。
2. 提交按钮接 `handleSubmit`；异步提交注意禁用态。
3. 也可只用 Zod 解析 API 响应，不必绑表单库。

## 官方

- https://vee-validate.logaretm.com/v4/  
- https://zod.dev/
