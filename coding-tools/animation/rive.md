# Rive · 交互式矢量动画

> 标签：`animation` · `interactive` · `runtime` · `design-tool`  
> Vue3/TS：可用（官方 Web runtime + Vue 包装）

## 何时使用

- 设计师用 Rive 导出的状态机动画：按钮、吉祥物、复杂交互动效
- 需要比 Lottie 更强的交互状态机

## 何时不用

- 仅播放一次 AE 导出 → Lottie（`vue3-lottie`）
- 纯代码补间 → Anime / GSAP / Motion

## 安装

```bash
npm i @rive-app/canvas
# 或 @rive-app/webgl2 ；社区/官方 Vue 封装按需
```

## Agent 要点

1. `.riv` 资源放 `public` 或 CDN；注意包体与缓存。
2. 组件卸载调用 runtime `cleanup`/`stop`，释放 canvas。
3. 状态机输入（boolean/trigger）与 Vue 事件桥接清晰。
4. 减动效：停在静止 artboard 或换静态 SVG。

## 官方

- https://rive.app/  
- https://github.com/rive-app/rive-wasm
