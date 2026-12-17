# Motion Canvas · 代码动画（程序化视频）

> 标签：`motion-graphics` · `code-to-video` · `scene` · `generator`  
> Vue3/TS：独立工具链（**不是** Vue 组件库；用 TS 写场景，导出视频/预览）

## 何时使用

- 用代码制作讲解动画、技术可视化、开源宣传片、可版本管理的动态图形
- 需要精确时间轴、生成器协程式场景、可编程镜头

## 何时不用

- Vue 页面内微交互 → GSAP / Motion / CSS Transition
- 用户上传素材做剪辑产品 → `ffmpeg.wasm` + 时间线 UI
- 只要 Lottie 播放 → `vue3-lottie`

## 安装（独立项目）

```bash
npm create @motion-canvas@latest
```

典型结构：`src/scenes/*.tsx`（或项目模板约定）+ Vite 预览 + 渲染导出。

## 概念速记（Agent）

```ts
// 伪示意：以官方模板 API 为准
yield* circle().size(200, 0.6)
yield* all(
  circle().position.x(200, 0.8),
  title().opacity(1, 0.4),
)
```

- 场景是 generator：`yield*` 推进时间
- 节点属性可 tween；组合用 `all` / `any` / `sequence`
- 最终渲染为视频帧序列或经 ffmpeg 合成

## Agent 要点

1. **与 Vue 业务仓解耦**：Motion Canvas 通常是单独 repo/package，不要硬塞进 LocalOrator 渲染进程当依赖跑全量编辑器。
2. 文档/营销动画资产：源码进 Git，导出 mp4/webm 再被 Vue 站引用。
3. 复杂音画同步可导出后再用 ffmpeg；实时互动声优先 Tone.js。
4. 编码前先读当前模板的官方快速入门（API 随大版本变化）。

## 官方

- https://motioncanvas.io/  
- https://github.com/motion-canvas/motion-canvas
