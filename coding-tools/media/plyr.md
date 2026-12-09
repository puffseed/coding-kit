# Plyr · 音视频播放器 UI

> 标签：`video` · `audio` · `player`  
> Vue3/TS：可用

## 何时使用

- 自定义美观的 HTML5 音视频控件、Vimeo/YouTube 嵌入统一体验

## 何时不用

- 剪辑转码 → ffmpeg.wasm
- 直播专业播放 → video.js / hls.js 专项

## 安装

```bash
npm i plyr
```

## Agent 要点

1. 引入样式；卸载 `player.destroy()`。
2. 字幕轨/封面与无障碍标签补全。
3. 自动播放策略同样受限。

## 官方

- https://plyr.io/
