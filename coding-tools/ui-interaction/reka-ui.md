# Reka UI（原 Radix Vue）· 无样式无障碍原语

> 标签：`headless` · `a11y` · `primitives` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 需要可访问的 Dialog/Select/Popover/Tabs 等行为，样式自己用 Token 控
- 不想绑定重型 UI 框架视觉

## 何时不用

- 本生态优先 `coding-ui` 组件；仅当 coding-ui 无对应原语再引入

## 安装

```bash
npm i reka-ui
```

## Agent 要点

1. Headless：只买行为与 a11y，样式走 `coding-rules/ui-variables`。
2. 与 SenroDialog 等并存时统一焦点与 z-index 层叠约定。
3. 包名若迁移以 npm 当前名为准。

## 官方

- https://reka-ui.com/
