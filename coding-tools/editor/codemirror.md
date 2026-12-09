# CodeMirror 6 · 代码编辑

> 标签：`code-editor` · `markdown` · `ide`  
> Vue3/TS：优秀

## 何时使用

- 内嵌代码/Markdown 源码编辑、轻量 IDE 体验

## 何时不用

- 完整 VS Code 体验 → Monaco
- 富文本所见即所得 → Tiptap

## 安装

```bash
npm i codemirror @codemirror/lang-markdown @codemirror/lang-javascript
```

## Agent 要点

1. CM6 是模块化扩展架构；按语言包导入。
2. Vue 封装时销毁 `EditorView`。
3. 大文档注意延迟解析与行数性能。

## 官方

- https://codemirror.net/
