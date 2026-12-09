# Animate.css · CSS 预设动画类

> 标签：`animation` · `css` · `utility` · `keyframes`  
> Vue3/TS：优秀（纯 class，无运行时逻辑）

## 何时使用

- 快速进出场、强调、抖动等预设；营销页/空态点缀
- 不想写 keyframes，只要「加点动效」

## 何时不用

- 可编程时间轴 / 滚动驱动 → GSAP / Anime / Motion
- 列表 Diff 动画 → AutoAnimate
- 需要精确进度控制、seek → JS 引擎

## 安装

```bash
npm i animate.css
```

```ts
import 'animate.css'
```

## 示例

```vue
<template>
  <div class="animate__animated animate__fadeInUp">Hello</div>
</template>
```

配合 Vue：在 `enter-active-class` 上挂 `animate__animated animate__fadeIn`。

## Agent 要点

1. 按需引入单动画 CSS 可减小体积（官方文档有自定义构建说明）。
2. 前缀默认 `animate__`；勿与业务 class 冲突。
3. 减动效模式去掉 `animate__*` 或改静态态。
4. 时长/延迟可用 CSS 变量覆盖，尽量贴合 Token。

## 官方

- https://animate.style/  
- https://github.com/animate-css/animate.css
