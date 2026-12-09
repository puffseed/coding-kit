# Vue `<Transition>` / `<TransitionGroup>` · 内置过渡

> 标签：`animation` · `vue3` · `builtin` · `router`  
> Vue3/TS：一等公民（**零依赖，优先考虑**）

## 何时使用

- 路由视图进出、对话框/抽屉挂载卸载、列表项过渡
- 能用 CSS class 或少量 JS hook 完成的场景

## 何时不用

- 多元素时间轴编排 → GSAP / Anime
- 列表自动布局动画且懒得写 class → AutoAnimate
- 弹簧手势 → Motion

## 用法要点

```vue
<RouterView v-slot="{ Component }">
  <Transition name="fade" mode="out-in">
    <component :is="Component" />
  </Transition>
</RouterView>
```

```css
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
```

`TransitionGroup` 需稳定 `:key`；可与 Animate.css class 组合。

## Agent 要点

1. **先内置，后第三方**——能 Transition 解决的不要上 GSAP。
2. `mode="out-in"` 避免路由残影叠层。
3. 时长用 Token（`--duration-*`）；减动效把 duration 置 0。
4. 与 AutoAnimate 勿叠在同一列表上双重驱动。

## 官方

- https://vuejs.org/guide/built-ins/transition.html
