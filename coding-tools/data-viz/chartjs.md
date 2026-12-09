# Chart.js + vue-chartjs · 轻量图表

> 标签：`charts` · `canvas` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 中小体量图表、简单配置、与 Chart.js 插件生态

## 何时不用

- 超复杂联动大屏 → ECharts
- 自定义布局算法 → D3

## 安装

```bash
npm i chart.js vue-chartjs
```

## Agent 要点

1. `Chart.register(...)` 按需注册控制器与元素。
2. 更新数据优先改响应式 `chartData`，理解组件何时 `update()`。
3. 与打印/导出配合可取 canvas → png。

## 官方

- https://www.chartjs.org/  
- https://vue-chartjs.org/
