# Fuse.js · 模糊搜索

> 标签：`search` · `fuzzy` · `offline`  
> Vue3/TS：优秀

## 何时使用

- 前端本地列表检索、命令面板、文档标题模糊匹配

## 安装

```bash
npm i fuse.js
```

```ts
import Fuse from 'fuse.js'
const fuse = new Fuse(docs, { keys: ['title', 'tags'], threshold: 0.35 })
const hits = fuse.search(query)
```

## Agent 要点

1. 大数据先建索引并复用实例。
2. `threshold`/`distance` 需按中文短标题调参。
3. 服务端全文检索场景不要硬撑前端 Fuse。

## 官方

- https://www.fusejs.io/
