# animation · 前端动画效果库

> 本目录收录 **UI / 滚动 / 粒子 / 交互矢量 / 数字与文字** 等动画向开源工具。  
> **按需只打开一个工具 md**；总索引见 [`../README.md`](../README.md)。

## 本目录文件

| 工具 | 文件 | 一句话 |
|------|------|--------|
| Vue Transition | [`vue-transition.md`](./vue-transition.md) | 内置优先，路由/显隐过渡 |
| Anime.js | [`animejs.md`](./animejs.md) | 轻量可编程补间 |
| Animate.css | [`animate-css.md`](./animate-css.md) | CSS 预设类 |
| Lenis | [`lenis.md`](./lenis.md) | 丝滑滚动 |
| AOS | [`aos.md`](./aos.md) | 滚入视口 reveal |
| Rive | [`rive.md`](./rive.md) | 交互状态机矢量动画 |
| tsParticles | [`tsparticles.md`](./tsparticles.md) | 粒子特效 |
| CountUp.js | [`countup.md`](./countup.md) | 数字滚动 |
| Typed.js | [`typed-js.md`](./typed-js.md) | 打字机 |
| Theatre.js | [`theatrejs.md`](./theatrejs.md) | 可视化时间轴（常配 3D） |
| Swup | [`swup.md`](./swup.md) | 多页 PJAX 过渡（SPA 慎用） |
| Rough Notation | [`rough-notation.md`](./rough-notation.md) | 手绘标注 |
| canvas-confetti | [`canvas-confetti.md`](./canvas-confetti.md) | 庆祝彩带 |
| Popmotion | [`popmotion.md`](./popmotion.md) | 底层 spring 原语 |

## 已在其它目录、动画强相关

| 工具 | 路径 |
|------|------|
| GSAP | [`../creative/gsap.md`](../creative/gsap.md) |
| Motion for Vue | [`../ui-interaction/motion-v.md`](../ui-interaction/motion-v.md) |
| AutoAnimate | [`../ui-interaction/auto-animate.md`](../ui-interaction/auto-animate.md) |
| Motion Canvas | [`../creative/motion-canvas.md`](../creative/motion-canvas.md) |
| vue3-lottie | [`../media/vue3-lottie.md`](../media/vue3-lottie.md) |

## 选型口头禅

1. **能 Vue Transition 就不要上库。**  
2. 列表 Diff → AutoAnimate；声明式手势 → Motion；时间轴/滚动大片 → GSAP。  
3. 轻量补间 → Anime；预设 CSS → Animate.css。  
4. 设计师交互动效 → Rive；AE 一次性 → Lottie。  
5. 一律处理 `prefers-reduced-motion`。
