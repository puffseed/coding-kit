# Cytoscape.js · 关系图谱

> 标签：`graph` · `network` · `topology`  
> Vue3/TS：可用

## 何时使用

- 知识图谱、依赖关系、组织拓扑、节点边交互

## 何时不用

- 普通树形菜单 → 递归组件即可
- 流程图编辑重度需求 → 评估 xyflow 类方案

## 安装

```bash
npm i cytoscape
npm i -D @types/cytoscape
```

## Agent 要点

1. 布局算法（cose/dagre 等）按数据量选型；大数据先聚合。
2. 卸载 `cy.destroy()`。
3. 样式与 senro 主题分离，用 stylesheet JSON。

## 官方

- https://js.cytoscape.org/
