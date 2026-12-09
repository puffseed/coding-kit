# Monaco Editor · VS Code 级编辑器

> 标签：`code-editor` · `diff` · `ide`  
> Vue3/TS：可用（包体大）

## 何时使用

- 需要智能提示、Diff、多语言语法的重型编辑场景

## 何时不用

- 轻量 Markdown → CodeMirror
- 移动端低端机优先轻方案

## 安装

```bash
npm i monaco-editor
# Vite 常用 vite-plugin-monaco-editor 或 worker 配置
```

## Agent 要点

1. Worker 路径必须正确配置，否则语言服务失败。
2. 按需语言贡献；控制包体。
3. 卸载 `editor.dispose()`。

## 官方

- https://microsoft.github.io/monaco-editor/
