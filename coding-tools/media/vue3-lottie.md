# vue3-lottie · Lottie 动画

> 标签：`lottie` · `ae` · `illustration` · `vue3`  
> Vue3/TS：常用

## 何时使用

- 设计师导出的 AE/Lottie JSON：空态、加载、微插画

## 何时不用

- 代码驱动精确时间轴 → GSAP / Motion Canvas
- 超大 JSON 需压缩/精简后再上

## 安装

```bash
npm i vue3-lottie
```

## Agent 要点

1. 控制循环与 `autoplay`；减动效模式停播或换静态图。
2. 资源可放 CDN/`public`；注意包体。
3. 与 UI Token 色不一致时，优先让设计导出多主题或运行时换色方案。

## 官方

- https://github.com/unovue/vue3-lottie
