# Tesseract.js · OCR

> 标签：`ocr` · `image-to-text` · `wasm`  
> Vue3/TS：可用

## 何时使用

- 图片/扫描件识别文字、导入台词辅助

## 安装

```bash
npm i tesseract.js
```

## Agent 要点

1. 语言包体积；中文需 `chi_sim` 等。
2. Worker 路径与 CDN/本地资源配置。
3. 识别率依赖图像质量；可先做二值化预处理。

## 官方

- https://tesseract.projectnaptha.com/
