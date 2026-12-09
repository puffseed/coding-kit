---
description: 森罗开源 · Vue 3 + TypeScript + SCSS 编码规范
globs:
  - "**/*.vue"
  - "**/*.ts"
alwaysApply: false
---

<!-- !!!Vue3 编码规范 · 森罗开源 -->

# Vue 3 · TypeScript · SCSS 编码规范（森罗开源）

> **何时加载**：仓库含 `*.vue` / `<script setup>`（非 Nuxt）时加载。Nuxt 项目加载 `Nuxt.md`（覆盖本文件的通用约定仍适用）。  
> **配套**：`QualityBaseline.md` · `Design.md` · `../ui-variables/` · `Components.md`（coding-ui 接入标准）。  
> **冲突**：以目标业务仓库已定稿实现为准。语言：简体中文。品牌：senro。

---

## 1. SFC 与组件结构

- **SFC**：`<script setup lang="ts">`；组件文件名 PascalCase（`HomePanel.vue`）。
- **区块顺序**：`<script>` → `<template>` → `<style lang="scss" scoped>`；仅复杂业务文件在文件头留一句业务说明注释（遵循 `CodeConduct.md` §5 注释策略，默认不写）。
- **Props / Emits**：`defineProps` / `defineEmits` 字面类型或 interface；`defineModel` 用于 v-model。
- **对外事件**：模板内 kebab-case（`@row-drop`）；业务处理函数 `handle` 前缀。

```ts
// 标准：字面类型 props + 明确 emits 契约
const props = defineProps<{ title: string; disabled?: boolean }>()
const emit = defineEmits<{ change: [value: string] }>()
```

---

## 2. 响应式与逻辑复用

- 基础类型 `ref`；对象场景 `reactive` / `ref` 按仓库习惯，同一仓内保持一致。
- **复用**：跨组件逻辑抽 Composables（`useXxx.ts`）；过大则拆子组件，勿堆「万能 use」。
- **副作用清理**：`onBeforeUnmount` 中清理定时器 / 监听 / 观察器 / 请求取消；watch 依据数组显式声明。
- **生态**：`vue-router@4`、Pinia、Vite 以仓库为准。

---

## 3. 样式

- **组件样式**：`<style lang="scss" scoped>`；1:1 作用域——组件样式仅在组件内，页面样式仅在页面内。
- **Token 强制**：一律引用 `var(--*)`（见 `../ui-variables/`）；禁止硬编码色值 / 间距；`--fs-*` 配对 `--lh-*`。
- **`:deep`**：须注释原因；禁止用全局样式覆盖子组件内部结构。
- **动效**：优先复用 `Animation.css` 工具类；新增 keyframes 先登记再引用。

---

## 4. 与 coding-ui 协作

- 业务需要 UI 能力时先查 `Components.md` 接入标准与 `coding-ui/README.md` 速查表，已有组件直接复用。
- 组件不写死业务路由 / 品牌文案；品牌、文案、图源经 props / 插槽注入。
- 悬停提示统一 Tooltip，禁用原生 `title`（详见 `Components.md` 第二节）。

---

## 5. 自检清单

- [ ] `<script setup lang="ts">`；props / emits 有字面类型
- [ ] 副作用已清理；watch 依据显式
- [ ] scoped 样式 + Token 合法；`--fs-*` / `--lh-*` 成对
- [ ] 列表稳定 key；条件渲染得当
- [ ] 使用 coding-ui 时符合 `Components.md`

---

*森罗开源 · code-rules 插槽 · 2026-11-29*
