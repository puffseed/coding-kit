# ExcelJS · Excel 读写

> 标签：`xlsx` · `excel` · `export`  
> Vue3/TS：常用

## 何时使用

- 生成带样式的 xlsx、读取工作簿

## 何时不用

- 只要简单 CSV → Papa Parse
- 极端瘦身可评估 SheetJS 社区版许可

## 安装

```bash
npm i exceljs
```

## Agent 要点

1. 浏览器端注意包体；可放 Worker。
2. 样式/合并单元格按需；导出文件名消毒。
3. 与业务表头 schema 对齐，避免魔法列号散落。

## 官方

- https://github.com/exceljs/exceljs
