# Tiptap · 富文本编辑器

> 标签：`wysiwyg` · `prosemirror` · `editor` · `vue3`  
> Vue3/TS：优秀

## 何时使用

- 笔记、图文编辑、可扩展编辑器（协作可再叠 Yjs）

## 何时不用

- 纯 Markdown 源码编辑 → CodeMirror / Monaco
- 演讲台词结构化编辑 → 优先本仓 ScriptLines 领域组件

## 安装

```bash
npm i @tiptap/vue-3 @tiptap/starter-kit
```

## Agent 要点

1. 扩展按需注册；输出 HTML 要做消毒（XSS）。
2. `v-model` 与 JSON/HTML 存储格式先定稿。
3. 协作编辑评估 Tiptap Collaboration + Yjs。

## 官方

- https://tiptap.dev/
