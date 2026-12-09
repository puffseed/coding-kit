# Papa Parse · CSV

> 标签：`csv` · `import` · `export` · `parse`  
> Vue3/TS：常用

## 何时使用

- 导入导出 CSV、大文件流式解析

## 安装

```bash
npm i papaparse
npm i -D @types/papaparse
```

## Agent 要点

1. 明确分隔符与编码（UTF-8 BOM）。
2. 大文件用 `worker: true` / step 流式。
3. 表格校验可叠 Zod。

## 官方

- https://www.papaparse.com/
