# marked + Shiki · Markdown 与高亮

> 标签：`markdown` · `syntax-highlight` · `docs`  
> Vue3/TS：常用（本仓已有 markdown 工具时可复用优先）

## 何时使用

- 渲染帮助文档、README、代码块高亮

## 安装

```bash
npm i marked shiki
```

## Agent 要点

1. **XSS**：Markdown HTML 必须消毒或禁用裸 HTML。
2. Shiki 可走异步 highlighter；注意主题与暗色模式。
3. 与现有 `src/utils/markdown.ts` 冲突时扩展而非并行两套。

## 官方

- https://marked.js.org/  
- https://shiki.style/
