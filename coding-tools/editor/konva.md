# Konva / vue-konva · 2D 画布编辑

> 标签：`canvas` · `design` · `stage` · `vue3`  
> Vue3/TS：常用

## 何时使用

- 海报编辑、贴纸、图形变换、简单设计器

## 何时不用

- WebGL 大量精灵 → Pixi
- DOM 拖拽列表 → Sortable

## 安装

```bash
npm i konva vue-konva
```

## Agent 要点

1. Stage/Layer/Shape 层次清晰；导出用 `stage.toDataURL()`。
2. 选中框与吸附可自研或插件；注意 DPR。
3. 历史栈（undo）自行做命令模式。

## 官方

- https://konvajs.org/
