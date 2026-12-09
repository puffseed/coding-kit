# Transformers.js · 浏览器端 ML

> 标签：`ml` · `nlp` · `wasm` · `onnx` · `local-ai`  
> Vue3/TS：可用

## 何时使用

- 端侧分类、嵌入、ASR/TTS 小模型、隐私友好本地推理

## 何时不用

- 长文本大模型生成 → 仍走云端 API（本仓 `aiClient`）
- 低端机重模型会卡顿/下载巨大

## 安装

```bash
npm i @huggingface/transformers
```

## Agent 要点

1. 模型首次下载与缓存策略要给进度与失败回退。
2. 放 Web Worker，避免阻塞 UI。
3. 许可与模型来源写进文档；勿默认拉超大权重。

## 官方

- https://huggingface.co/docs/transformers.js
