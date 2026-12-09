# Yjs · CRDT 协作

> 标签：`crdt` · `collaboration` · `realtime`  
> Vue3/TS：可用

## 何时使用

- 多人同时编辑文档/画布，需要无冲突合并

## 何时不用

- 单机本地草稿（本仓默认）不必引入
- CloudBase 实时订阅有资源点成本时先读 `ResourceSaving.md`

## 安装

```bash
npm i yjs
# 再选 provider：y-websocket / y-webrtc 等
```

## Agent 要点

1. 选对 Provider 与鉴权；密钥不进仓库。
2. 与 Tiptap/CodeMirror 绑定用官方 binding。
3. 离线同步与权限模型需产品设计，不单是库调用。

## 官方

- https://docs.yjs.dev/
