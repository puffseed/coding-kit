# Swup · 页面过渡（PJAX）

> 标签：`animation` · `page-transition` · `spa-like`  
> Vue3/TS：慎用（Vue Router 项目通常用路由 Transition）

## 何时使用

- **多页/静态站点**需要 AJAX 换页 + 共享布局过渡
- 无 Vue Router 的文档站、营销多页

## 何时不用

- **Vue SPA**：优先 `vue-router` + `<RouterView>` + `<Transition>` / Motion
- Electron 单页工作台一般不需要 Swup

## 安装

```bash
npm i swup
```

## Agent 要点

1. Vue3 + Router 场景默认**不要**引入 Swup，易与客户端路由双轨。
2. 若必须用：明确容器选择器、缓存与脚本重执行策略。
3. 无障碍：焦点管理与标题更新要接 hook。

## 官方

- https://swup.js.org/
