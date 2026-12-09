# Howler.js · 音频播放

> 标签：`audio` · `sound-effects` · `sprite`  
> Vue3/TS：优秀（比 Tone 轻）

## 何时使用

- 音效、BGM、多格式回退、音频精灵

## 何时不用

- 合成器/效果器链 → Tone.js
- 视频处理 → ffmpeg.wasm

## 安装

```bash
npm i howler
npm i -D @types/howler
```

## Agent 要点

1. 移动端需用户手势后播放。
2. 组件卸载 `unload()`。
3. 同时播放数量与解码格式要做降级。

## 官方

- https://howlerjs.com/
