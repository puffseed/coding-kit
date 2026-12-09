# MediaPipe · 视觉感知

> 标签：`vision` · `pose` · `hands` · `face` · `camera`  
> Vue3/TS：可用

## 何时使用

- 手势控制、姿态、脸部网格等实时视觉交互

## 何时不用

- 纯文件 OCR → Tesseract
- 无摄像头权限场景

## 安装

以 Google MediaPipe 当前 npm 任务包为准（Tasks Vision 等），例如：

```bash
npm i @mediapipe/tasks-vision
```

## Agent 要点

1. 摄像头权限与 HTTPS 要求。
2. 模型 wasm/asset 路径正确；移动端降分辨率。
3. 页面隐藏时停止相机轨道，避免红灯常亮。

## 官方

- https://ai.google.dev/edge/mediapipe
