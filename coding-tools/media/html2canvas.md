# modern-screenshot / html2canvas · DOM 截图

> 标签：`export` · `png` · `snapshot`  
> Vue3/TS：常用（优先评估 `modern-screenshot`）

## 何时使用

- 将预览区导出 PNG、分享图、海报

## 何时不用

- 高质量印刷 PDF → 专用 PDF 管道（本仓已有导出工具时优先复用）
- 跨域图片未 CORS 会污染 canvas

## 安装

```bash
npm i modern-screenshot
# 或 npm i html2canvas
```

## Agent 要点

1. 跨域资源需 `crossOrigin` + 服务器 CORS。
2. 导出前等待字体/图片加载；大节点注意内存。
3. 优先复用项目已有 `fileExport`/`HTMLRender` 能力，避免重复造轮子。

## 官方

- https://github.com/qq15725/modern-screenshot  
- https://github.com/niklasvh/html2canvas
