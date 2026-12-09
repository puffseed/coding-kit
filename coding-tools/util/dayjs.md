# Day.js · 日期时间

> 标签：`date` · `time` · `format`  
> Vue3/TS：常用

## 何时使用

- 格式化、相对时间、时区（插件）、日历计算轻量需求

## 何时不用

- 极复杂时区规则引擎可评估 `luxon`/`Temporal`（环境支持时）

## 安装

```bash
npm i dayjs
```

## Agent 要点

1. 按需 `extend` 插件（utc、timezone、relativeTime）。
2. 不可变：操作返回新实例。
3. 展示层格式与 locale 统一。

## 官方

- https://day.js.org/
