# Vue I18n · 国际化

> 标签：`i18n` · `locale` · `vue3`  
> Vue3/TS：官方生态

## 何时使用

- 多语言界面文案、日期/数字本地化

## 何时不用

- 单语产品（本仓默认 zh-CN）不必强行引入

## 安装

```bash
npm i vue-i18n
```

## 示例

```ts
import { createI18n } from 'vue-i18n'

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  messages: {
    'zh-CN': { save: '保存' },
    en: { save: 'Save' },
  },
})
```

## Agent 要点

1. `legacy: false` 配合 Composition API。
2. Key 命名分层（`workspace.save`）；避免组件内散落硬编码多语言字符串。
3. 与 SEO/文档站策略一并考虑，不要只换按钮文案。

## 官方

- https://vue-i18n.intlify.dev/
