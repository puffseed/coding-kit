# Floating UI · 浮层定位

> 标签：`popover` · `tooltip` · `dropdown` · `positioning`  
> Vue3/TS：优秀（可接 Headless UI / Reka UI）

## 何时使用

- Tooltip、下拉、Popper 定位、防遮挡翻折、scroll/resize 跟随

## 何时不用

- coding-ui 已有对话框/浮层且满足需求时，优先复用组件库

## 安装

```bash
npm i @floating-ui/dom
# 或 Vue 包装 / 组件库内置
```

## Agent 要点

1. 中间件顺序：`offset` → `flip` → `shift` → `size` 等按需。
2. 滚动容器不只是 `window`；指定 `boundary`/`padding`。
3. 无障碍：焦点陷阱与 Esc 关闭由上层组件负责。

## 官方

- https://floating-ui.com/
