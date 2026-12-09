# idb-keyval · IndexedDB 键值

> 标签：`storage` · `indexeddb` · `persistence`  
> Vue3/TS：优秀

## 何时使用

- 比 localStorage 更大的本地草稿、二进制、配额友好持久化

## 何时不用

- 小配置/密钥短字符串 → localStorage（并遵守 API-Key 规范）
- 需要完整 DB 查询 → Dexie

## 安装

```bash
npm i idb-keyval
```

```ts
import { get, set } from 'idb-keyval'
await set('draft:1', payload)
const v = await get('draft:1')
```

## Agent 要点

1. 键名加产品前缀；迁移策略写明。
2. 隐私数据清理入口要能 `del`/`clear`。
3. Electron/Web 行为基本一致，注意用户清站点数据。

## 官方

- https://github.com/jakearchibald/idb-keyval
