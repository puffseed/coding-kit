# Comlink · Worker RPC

> 标签：`web-worker` · `rpc` · `performance`  
> Vue3/TS：优秀

## 何时使用

- 重计算（解析、导出、噪声、转码前置）移出主线程
- 想用类 Promise API 调 Worker 方法

## 安装

```bash
npm i comlink
```

## Agent 要点

1. Vite Worker：`new Worker(new URL('./x.ts', import.meta.url), { type: 'module' })`。
2. 可结构化克隆的数据才能传；注意 Transferable。
3. 页面卸载终止 Worker。

## 官方

- https://github.com/GoogleChromeLabs/comlink
